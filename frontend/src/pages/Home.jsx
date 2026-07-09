import { useEffect, useState } from "react";
import api from "../services/api";
import TabelaGrupo from "../components/TabelaGrupo";
import ListaPartidas from "../components/ListaPartidas";
import ListaArtilharia from "../components/ListaArtilharia";

export default function Home() {
    const [classificacao, setClassificacao] = useState(null);
    const [partidas, setPartidas] = useState([]);
    const [grupoSelecionado, setGrupoSelecionado] = useState("A");
    const [rodada, setRodada] = useState(1);
    const grupos = ["A", "B", "G", "H"];
    const [GrupoSelecionadoFiltro, setGrupoSelecionadoFiltro] = useState("");

    // TODO: usar useEffect para buscar a classificação do grupo selecionado
    // A busca deve disparar sempre que grupoSelecionado mudar
    // Endpoint: GET /selecoes/classificacao/:grupo
    // Salvar o resultado em setClassificacao
    useEffect(() => {
        async function fetchClassificao() {
            try {
                setClassificacao([])
                const response = await api.get(`/selecoes/classificacao/${grupoSelecionado}`)

                setClassificacao(response.data)
            } catch (error) {
                alert("Erro ao buscar classificao:" + error)
                setClassificacao([])
            }
        }
        fetchClassificao()
    }, [grupoSelecionado])

    // TODO: usar useEffect para buscar as partidas da rodada selecionada
    // A busca deve disparar sempre que rodada mudar
    // Endpoint: GET /partidas/rodada/:numero
    // Salvar o resultado em setPartidas
    useEffect(() => {
        async function fetchPartidas() {
            try {
                setPartidas([])
                setGrupoSelecionadoFiltro("")
                const response = await api.get(`/partidas/rodada/${rodada}`)

                setPartidas(response.data)
            } catch (error) {
                alert("Erro ao buscar classificao:" + error)
                setPartidas([])
            }
        }
        fetchPartidas()
    }, [rodada])

    useEffect(() => {
        async function fetchPartidasGrupo() {
            try {
                setPartidas([])
                
                const response = await api.get(`/partidas/rodada/${rodada}/${GrupoSelecionadoFiltro}`)

                setPartidas(response.data)
            } catch (error) {
                alert("Erro ao buscar classificao:" + error)
                setPartidas([])
            }
        }
        fetchPartidasGrupo()
    }, [GrupoSelecionadoFiltro])
    return (
        <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
            <h1>Central de Resultados — Copa 2026</h1>

            {/* Seletor de grupo — já implementado */}
            <div style={{ marginBottom: 24 }}>
                <strong>Grupo: </strong>
                {grupos.map((g) => (
                    <button
                        key={g}
                        onClick={() => setGrupoSelecionado(g)}
                        style={{ marginRight: 8, fontWeight: grupoSelecionado === g ? "bold" : "normal" }}
                    >
                        {g}
                    </button>
                ))}
            </div>

            {/* TODO: renderizar TabelaGrupo passando as props corretas */}
            <div style={{ marginTop: '24px' }}>
                <TabelaGrupo
                    grupo={classificacao?.grupo ?? ''}
                    tabela={classificacao?.tabela ?? []}
                />
            </div>

            <div style={{ margin: "32px 0 16px" }}>
                <strong>Rodada: </strong>
                {[1, 2, 3].map((r) => (
                    <button
                        key={r}
                        onClick={() => setRodada(r)}
                        style={{ marginRight: 8, fontWeight: rodada === r ? "bold" : "normal" }}
                    >
                        {r}
                    </button>
                ))}

                <select
                    value={GrupoSelecionadoFiltro}
                    onChange={(e) => setGrupoSelecionadoFiltro(e.target.value)}
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    style={{ padding: "4px", margin: "32px 0 16px", borderRadius: "8px" }}
                >
                    <option value="">Filtrar por grupo...</option>
                    {grupos.map((g) => (
                        <option key={g} value={g.toUpperCase()}>{g}</option>
                    ))}
                </select>
            </div>

            {/* TODO: renderizar ListaPartidas passando as props corretas */}
            <div style={{ marginTop: '24px' }}>
                <ListaPartidas
                    partidas={partidas ?? []}
                />
            </div>

            
            {/* TODO: renderizar ListaPartidas passando as props corretas */}
            <div style={{ marginTop: '24px' }}>
                <ListaArtilharia/>
            </div>
        </main>
    );
}