import { performance } from "perf_hooks";
import proj4 from "proj4";

const UTM_23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";

// --- TRACADO DAS LINHAS ---
const getMetroLines = async (req, res) => {
  const startTime = performance.now();
  const url = "https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3Alinha_metro&outputFormat=application%2Fjson";

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Falha ao comunicar com o servidor da SEMOB");

    const data = await response.json();
    const features = data.features;

    if (!features || features.length === 0) {
      return res.status(404).json({ erro: "Nenhuma linha de metrô encontrada." });
    }

    const processedLines = features.map((item) => {
      const transformCoords = (coords) => {
        if (typeof coords[0] === "number") {
          const [lon, lat] = proj4(UTM_23S, WGS84, coords);
          return [lat, lon];
        }
        return coords.map(transformCoords);
      };

      return {
        id: item.id,
        propriedades: {
          linha_verde: item.properties.bln_verde,
          linha_laranja: item.properties.bln_laranja
        },
        geometria: {
          tipo: item.geometry.type,
          coordenadas: transformCoords(item.geometry.coordinates)
        }
      };
    });

    const totalDuration = (performance.now() - startTime).toFixed(2);
    return res.status(200).json({
      tempo_execucao: `${totalDuration}ms`,
      total_segmentos: processedLines.length,
      linhas_metro: processedLines
    });
  } catch (error) {
    console.error(`[Metro Lines Error]: ${error.message}`);
    return res.status(500).json({ erro: "Erro ao processar linhas do metrô." });
  }
};

export default getMetroLines;