import { useEffect, useState } from "react";
import api from "../services/api";

// Recebe a prop: partidas (array de objetos)
// Cada partida tem: id, mandante (objeto), visitante (objeto),
// golsMandante, golsVisitante, realizada

export default function ListaPartidas({ partidas }) {
    // TODO: se não houver partidas, exibir mensagem adequada
    if (partidas == [] || partidas.length == 0) {
        return <div className="loading">Carregando partidas...</div>;
    }

    // TODO: para cada partida, exibir:
    // Nome do mandante | Placar (ou "vs" se ainda não realizada) | Nome do visitante
    // Dica: use uma expressão ternária para decidir o que exibir no placar
    return (
        <div className="lista-partidas" style={{ marginTop: '10px' }}>
            <h3 style={{ marginBottom: '15px' }}>Partidas da Rodada</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {partidas.map((partida) => (
                    <div 
                        key={partida.id} 
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            backgroundColor: '#f9f9f9'
                        }}
                    >
                        <div style={{ fontWeight: '500', width: '30%', textAlign: 'right' }}>
                            {/* Acessando o nome dentro do objeto mandante */}
                            {partida.mandante.nome || 'Mandante'}
                        </div>

                        <div style={{ 
                            width: '40%', 
                            textAlign: 'center', 
                            fontWeight: 'bold', 
                            fontSize: '1.1rem' 
                        }}>
                            {/* Expressão ternária para decidir o que exibir */}
                            {partida.realizada ? (
                                // Se realizada, exibe o placar (Gols Mandante x Gols Visitante)
                                `${partida.golsMandante} x ${partida.golsVisitante}`
                            ) : (
                                // Se não realizada, exibe "vs"
                                <span style={{ color: '#888' }}>vs</span>
                            )}
                        </div>

                        <div style={{ fontWeight: '500', width: '30%', textAlign: 'left' }}>
                            {/* Acessando o nome dentro do objeto visitante */}
                            {partida.visitante.nome}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}