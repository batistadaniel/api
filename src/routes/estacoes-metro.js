import express from "express";
import proj4 from "proj4";
import { performance } from 'perf_hooks';

// Configuração das projeções (UTM para WGS84)
const utm23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
const wgs84 = "+proj=longlat +datum=WGS84 +no_defs";

const estacaoMetro = async (req, res) => {
    const inicio = performance.now();
    try {
        const url = `https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AEsta%C3%A7%C3%B5es%20de%20%20Metr%C3%B4&outputFormat=application%2Fjson`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error("Falha ao comunicar com o servidor da SEMOB");
        }
        const data = await response.json();
        const features = data.features;
        if (!features || features.length === 0) {
            return res.status(404).json({ error: "Nenhuma estação de metrô encontrada." });
        }
        const estacoesProcessadas = features.map(item => {
            // Conversão das coordenadas UTM para [lat, lon]
            const coordenadasConvertidas = proj4(utm23S, wgs84, [item.geometry.coordinates[0], item.geometry.coordinates[1]]);
            return {
                nome: item.properties.nom_estacao === "105 Sul" ? "106 Sul" : item.properties.nom_estacao, // Correção para 106 Sul
                situacao: item.properties.bln_ativo,
                coordenadas: [coordenadasConvertidas[1], coordenadasConvertidas[0]] // Retorna no formato Leaflet/Maps
            };
        });

        const fim = performance.now();
        const tempoTotal = (fim - inicio).toFixed(2);
        res.json({
            tempo_execucao: `${tempoTotal}ms`,
            total_estacoes: estacoesProcessadas.length,
            estacoes: estacoesProcessadas
        });
    } catch (error) {
        console.error("Erro ao obter estações de metrô:", error);
        res.status(500).json({ error: "Erro interno ao processar a solicitação." });
    }
};

export default estacaoMetro;