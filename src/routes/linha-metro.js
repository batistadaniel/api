import proj4 from "proj4";
import { performance } from 'perf_hooks';

// Definições conforme solicitado
const utm23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
const wgs84 = "+proj=longlat +datum=WGS84 +no_defs";

const linhaMetro = async (req, res) => {
    const inicio = performance.now();
    try {
        const url = `https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3ALinha%20Metr%C3%B4&outputFormat=application%2Fjson`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Falha ao comunicar com o servidor da SEMOB");
        }

        const data = await response.json();
        const features = data.features;

        if (!features || features.length === 0) {
            return res.status(404).json({ error: "Nenhuma linha de metrô encontrada." });
        }

        const linhasProcessadas = features.map(item => {
            // Função para percorrer os arrays de coordenadas e converter cada ponto
            const transformarCoordenadas = (coords) => {
                // Se o primeiro item for um número, é um ponto [X, Y]
                if (typeof coords[0] === 'number') {
                    return proj4(utm23S, wgs84, coords);
                }
                // Caso contrário, continua descendo no array (para MultiLineString)
                return coords.map(transformarCoordenadas);
            };

            return {
                id: item.id,
                propriedades: {
                    linha_verde: item.properties.bln_verde,
                    linha_laranja: item.properties.bln_laranja
                },
                geometria: {
                    tipo: item.geometry.type,
                    coordenadas: transformarCoordenadas(item.geometry.coordinates)
                }
            };
        });

        const fim = performance.now();
        const tempoTotal = (fim - inicio).toFixed(2);

        res.json({
            tempo_execucao: `${tempoTotal}ms`,
            total_segmentos: linhasProcessadas.length,
            linhas_metro: linhasProcessadas
        });

    } catch (error) {
        console.error("Erro ao obter informações de linhas de metrô:", error);
        res.status(500).json({ error: "Erro interno ao processar a solicitação." });
    }
};

export default linhaMetro;