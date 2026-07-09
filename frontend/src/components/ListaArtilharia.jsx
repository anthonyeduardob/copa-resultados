import { useEffect, useState } from "react";
import api from "../services/api";

export default function TabelaArtilharia() {
    const [artilharia, setArtilharia] = useState([]);
    
    async function fetchArtilharia() {
        try {
            const response = await api.get(`/selecoes/artilharia`)

            setArtilharia(response.data)
        } catch (error) {
            alert("Erro ao buscar artilharia:" + error)
            setArtilharia([])
        }
    }
    fetchArtilharia()
    // TODO: se tabela estiver vazia ou undefined, exibir mensagem de carregando
    // Se estiver carregando ou não houver dados
    if (artilharia == [] || artilharia.length == 0) {
        return <div className="loading">Carregando tabela...</div>;
    }
    return (
        <div className="tabela-container">
            <h2>Artilharia</h2>
            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Seleção</th>
                        <th>Gols marcados</th>
                    </tr>
                </thead>
                <tbody style={{color: "white"}}>
                    {artilharia.map((selecao, index) => (
                        <tr key={selecao.id}>
                            <td>{index + 1}</td>
                            <td>
                                {/* Exemplo de como exibir bandeira + nome */}
                                {selecao.bandeira && <img src={selecao.bandeira} alt={selecao.nome} width="20" style={{marginRight: "5px"}} />} 
                                {selecao.nome} ({selecao.sigla})
                            </td>
                            <td>{selecao.golsPro}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}