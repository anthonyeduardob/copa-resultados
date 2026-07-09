import { useEffect, useState } from "react";
import api from "../services/api";

// Recebe as props: grupo (string) e tabela (array de objetos)
// Cada objeto da tabela tem: selecao, sigla, bandeira, jogos, pontos,
// vitorias, empates, derrotas, golsPro, golsContra, saldoGols

export default function TabelaGrupo({ grupo, tabela }) {
    // TODO: se tabela estiver vazia ou undefined, exibir mensagem de carregando
    // Se estiver carregando ou não houver dados
    if (tabela == [] || tabela.length == 0) {
        return <div className="loading">Carregando tabela...</div>;
    }

    // TODO: renderizar uma tabela HTML com as colunas:
    // Posição | Seleção (com bandeira) | J | P | V | E | D | GP | GC | SG
    // Dica: use tabela.map() para criar uma linha (<tr>) para cada seleção
    // Renderização da Tabela
    return (
        <div className="tabela-container">
            <h2>Grupo {grupo}</h2>
            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                    <tr>
                        <th>Pos</th>
                        <th>Seleção</th>
                        <th>J</th>
                        <th>V</th>
                        <th>E</th>
                        <th>D</th>
                        <th>GP</th>
                        <th>GC</th>
                        <th>SG</th>
                        <th>Pts</th>
                    </tr>
                </thead>
                <tbody style={{color: "white"}}>
                    {tabela.map((selecao, index) => (
                        <tr key={selecao.id} style={index <= 1 ? {background: "#00ff22ff"} : {background: "#ff0000"}}>
                            <td>{index + 1}</td>
                            <td>
                                {/* Exemplo de como exibir bandeira + nome */}
                                {selecao.bandeira && <img src={selecao.bandeira} alt={selecao.nome} width="20" style={{marginRight: "5px"}} />} 
                                {selecao.nome} ({selecao.sigla})
                            </td>
                            <td>{selecao.jogos}</td>
                            <td>{selecao.vitorias}</td>
                            <td>{selecao.empates}</td>
                            <td>{selecao.derrotas}</td>
                            <td>{selecao.golsPro}</td>
                            <td>{selecao.golsContra}</td>
                            <td>{selecao.saldoGols}</td>
                            <td><strong>{selecao.pontos}</strong></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}