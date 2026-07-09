import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// GET /selecoes
// Retorna todas as seleções ordenadas por grupo e nome
router.get("/", async (req, res) => {
    // TODO: buscar todas as seleções com orderBy grupo asc, nome asc
    try {
        const selecoes = await prisma.selecao.findMany({
            orderBy: [
                { grupo: "asc" },
                { nome: "asc" }
            ]
        });

        return res.json(selecoes)
    } catch (error) {
        // Em caso de erro, retorna status 500 com a mensagem
        return res.status(500).json({ erro: 'Erro ao buscar seleções', detalhe: error.message })
    }
});

// GET /selecoes/artilharia
// Retorna todas as seleções ordenadas gols marcados
router.get("/artilharia", async (req, res) => {
    try {
        const selecoes = await prisma.selecao.findMany()

        // Se não encontrou, retorna 404
        if (!selecoes || selecoes.length === 0) {
            return res.status(404).json({ erro: 'Nenhuma seleção encontrada' })
        }
        
        // Pegar os IDs das seleções do grupo
        const idsSelecoes = selecoes.map(s => s.id)

        const partidas = await prisma.partida.findMany({
            where: {
                AND: [
                    { realizada: true },
                    {
                        OR: [
                            { mandanteId: { in: idsSelecoes } },
                            { visitanteId: { in: idsSelecoes } }
                        ]
                    }
                ]
            },
            include: {
                mandante: true,
                visitante: true
            }
        })


        const classificacao = selecoes.map(selecao => {
            let golsPro = 0


            for (const partida of partidas) {
                let golsSelecao = 0
                let isMandante = false

                if (partida.mandanteId === selecao.id) {
                    // Seleção é mandante
                    golsSelecao = partida.golsMandante
                    isMandante = true
                } else if (partida.visitanteId === selecao.id) {
                    // Seleção é visitante
                    golsSelecao = partida.golsVisitante
                    isMandante = false
                } else {
                    // Seleção não participa desta partida
                    continue
                }

                golsPro += golsSelecao
            }

            return {
                id: selecao.id,
                nome: selecao.nome,
                sigla: selecao.sigla,
                bandeira: selecao.bandeira,
                golsPro
            }
        })

        classificacao.sort((a, b) => {
            // gols
            if (b.golsPro !== a.golsPro) {
                return b.golsPro - a.golsPro
            }

            // nome
            if (b.nome !== a.nome) {
                return b.nome - a.nome
            }
        });

        return res.json(classificacao)
    } catch (error) {
        // Em caso de erro, retorna status 500 com a mensagem
        return res.status(500).json({ erro: 'Erro ao buscar seleções', detalhe: error.message })
    }
});

// GET /selecoes/grupo/:letra
// Retorna as seleções de um grupo específico
router.get("/grupo/:letra", async (req, res) => {
    // TODO: buscar seleções filtrando pelo grupo (req.params.letra)
    // Dica: use toUpperCase() para garantir que "a" e "A" funcionem igual
    // Se o grupo não existir, retorne status 404
    try {
        const letra = req.params.letra.toUpperCase()

        const selecoes = await prisma.selecao.findMany({
            where: { grupo: letra }
        })

        // Se não encontrou, retorna 404
        if (!selecoes || selecoes.length === 0) {
            return res.status(404).json({ erro: 'Nenhuma seleção encontrada no grupo' })
        }

        return res.json(selecoes)
    } catch (error) {
        return res.status(500).json({ erro: 'Erro ao buscar seleção', detalhe: error.message })
    }
});

// GET /selecoes/classificacao/:grupo
// Calcula e retorna a tabela de classificação do grupo
// DESAFIO: toda a lógica de pontuação fica aqui — o frontend só exibe
router.get("/classificacao/:grupo", async (req, res) => {
    // Passo 1: buscar as seleções do grupo
    // Passo 2: buscar as partidas realizadas que envolvem essas seleções
    // Passo 3: para cada seleção, calcular:
    //   - jogos disputados
    //   - vitórias (3 pontos), empates (1 ponto), derrotas (0 pontos)
    //   - gols pró, gols contra, saldo de gols
    // Passo 4: ordenar por pontos → saldo de gols → gols pró
    // Passo 5: retornar { grupo, tabela }
    //
    // Dica: uma seleção pode ser mandante OU visitante numa partida.
    // Como você descobre quantos gols ela fez em cada caso?

    try {
        const grupo = req.params.grupo.toUpperCase()

        const selecoes = await prisma.selecao.findMany({
            where: { grupo: grupo }
        })

        // Se não encontrou, retorna 404
        if (!selecoes || selecoes.length === 0) {
            return res.status(404).json({ erro: 'Nenhuma seleção encontrada no grupo' })
        }
        
        // Pegar os IDs das seleções do grupo
        const idsSelecoes = selecoes.map(s => s.id)

        const partidas = await prisma.partida.findMany({
            where: {
                AND: [
                    { realizada: true },
                    {
                        OR: [
                            { mandanteId: { in: idsSelecoes } },
                            { visitanteId: { in: idsSelecoes } }
                        ]
                    }
                ]
            },
            include: {
                mandante: true,
                visitante: true
            }
        })

        const classificacao = selecoes.map(selecao => {
            let jogos = 0
            let vitorias = 0
            let empates = 0
            let derrotas = 0
            let golsPro = 0
            let golsContra = 0
            let pontos = 0


            for (const partida of partidas) {
                let golsSelecao = 0
                let golsAdversario = 0
                let isMandante = false

                if (partida.mandanteId === selecao.id) {
                    // Seleção é mandante
                    golsSelecao = partida.golsMandante
                    golsAdversario = partida.golsVisitante
                    isMandante = true
                } else if (partida.visitanteId === selecao.id) {
                    // Seleção é visitante
                    golsSelecao = partida.golsVisitante
                    golsAdversario = partida.golsMandante
                    isMandante = false
                } else {
                    // Seleção não participa desta partida
                    continue
                }

                jogos++
                golsPro += golsSelecao
                golsContra += golsAdversario

                // Determinar resultado
                if (golsSelecao > golsAdversario) {
                    vitorias++
                    pontos += 3
                } else if (golsSelecao === golsAdversario) {
                    empates++
                    pontos += 1
                } else {
                    derrotas++
                }
            }

            // Calcular saldo de gols
            const saldoGols = golsPro - golsContra

            return {
                id: selecao.id,
                nome: selecao.nome,
                sigla: selecao.sigla,
                bandeira: selecao.bandeira,
                jogos,
                vitorias,
                empates,
                derrotas,
                golsPro,
                golsContra,
                saldoGols,
                pontos
            }
        })

        classificacao.sort((a, b) => {
            // pontos
            if (b.pontos !== a.pontos) {
                return b.pontos - a.pontos
            }

            // saldo
            if (b.saldoGols !== a.saldoGols) {
                return b.saldoGols - a.saldoGols
            }

            // gols
            if (b.golsPro !== a.golsPro) {
                return b.golsPro - a.golsPro
            }
        });

        return res.json({
            grupo: grupo,
            tabela: classificacao
        })
    } catch (error) {
        return res.status(500).json({ erro: 'Erro ao buscar seleção', detalhe: error.message })
    }
});

export default router;