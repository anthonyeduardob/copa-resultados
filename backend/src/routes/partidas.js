import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

// GET /partidas
// Retorna todas as partidas incluindo dados das seleções
router.get("/", async (req, res) => {
    // TODO: buscar todas as partidas com include de mandante e visitante
    // Ordenar por rodada crescente
    try {
        const partidas = await prisma.partida.findMany({
            orderBy: { rodada: "asc" },
        });

        return res.json(partidas)
    } catch (error) {
        // Em caso de erro, retorna status 500 com a mensagem
        return res.status(500).json({ erro: 'Erro ao buscar partidas', detalhe: error.message })
    }
});

// GET /partidas/rodada/:numero
// Retorna as partidas de uma rodada específica
router.get("/rodada/:numero", async (req, res) => {
    // TODO: buscar partidas filtrando por rodada (req.params.numero)
    // Dica: converta o parâmetro para número inteiro com parseInt()
    // Se não for um número válido, retorne status 400
    try {
        const numero = parseInt(req.params.numero)

        const partidas = await prisma.partida.findMany({
            where: { rodada: numero },
            include: {
                mandante: true,
                visitante: true
            },
        })

        // Se não encontrou, retorna 404
        if (!partidas || partidas.length === 0) {
            return res.status(404).json({ erro: 'Nenhuma partida encontrada' })
        }

        return res.json(partidas)
    } catch (error) {
        return res.status(500).json({ erro: 'Erro ao buscar partida', detalhe: error.message })
    }
});

// GET /partidas/rodada/:numero/:grupo
// Retorna as partidas de uma rodada e grupo específic
router.get("/rodada/:numero/:grupo", async (req, res) => {
    try {
        const numero = parseInt(req.params.numero)
        const grupo = req.params.grupo.toUpperCase();

        const partidas = await prisma.partida.findMany({
            where: { 
                AND: [
                    { rodada: numero },
                    {
                        OR: [
                            {
                                mandante: {
                                    grupo: grupo
                                }
                            },
                            {
                                visitante: {
                                    grupo: grupo
                                }
                            }
                        ]
                    }
                ]
            },
            include: {
                mandante: true,
                visitante: true
            },
        })

        // Se não encontrou, retorna 404
        if (!partidas || partidas.length === 0) {
            return res.status(404).json({ erro: 'Nenhuma partida encontrada' })
        }

        return res.json(partidas)
    } catch (error) {
        return res.status(500).json({ erro: 'Erro ao buscar partida', detalhe: error.message })
    }
});

// PATCH /partidas/:id/resultado
// Atualiza o placar de uma partida
router.patch("/:id/resultado", async (req, res) => {
    // TODO: receber golsMandante e golsVisitante do req.body
    // Atualizar a partida no banco e marcar realizada: true
    // Se a partida não existir, o Prisma lança erro com code "P2025" — trate isso
    try {
        const id = parseInt(req.params.id)

        const { golsMandante, golsVisitante } = req.body

        // Verifica se os dados foram enviados
        if (golsMandante === undefined || golsVisitante === undefined) {
            return res.status(400).json({ erro: 'Gols mandante e visitante são obrigatórios' })
        }

        await prisma.partida.update({
            where: { id: id },
            data: {
                golsMandante: parseInt(golsMandante),
                golsVisitante: parseInt(golsVisitante),
                realizada: true
            },
        })

        return res.json({ message: "Partida atualizada com sucesso" })
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(400).json({ erro: 'Não há nenhum partida com o ID informado' })
        }

        return res.status(500).json({ erro: 'Erro ao buscar partida', detalhe: error.message })
    }
});

export default router;