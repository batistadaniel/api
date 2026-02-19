import { performance } from "perf_hooks";
import proj4 from "proj4";

const UTM_23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";

const getMetroStations = async (req, res) => {
  const startTime = performance.now();
  const url = "https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AEsta%C3%A7%C3%B5es%20de%20%20Metr%C3%B4&outputFormat=application%2Fjson";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Falha ao comunicar com o servidor da SEMOB");
    }

    const data = await response.json();
    const features = data.features;

    if (!features || features.length === 0) {
      return res.status(404).json({ erro: "Nenhuma estação de metrô encontrada." });
    }

    const processedStations = features.map((item) => {
      const [utmX, utmY] = item.geometry.coordinates;
      const [lon, lat] = proj4(UTM_23S, WGS84, [utmX, utmY]);

      const stationName = item.properties.nom_estacao;

      return {
        nome: stationName === "105 Sul" ? "106 Sul" : stationName,
        situacao: item.properties.bln_ativo,
        coordenadas: [lat, lon]
      };
    });

    const endTime = performance.now();
    const totalDuration = (endTime - startTime).toFixed(2);

    return res.status(200).json({
      tempo_execucao: `${totalDuration}ms`,
      total_estacoes: processedStations.length,
      estacoes: processedStations
    });
  } catch (error) {
    console.error(`[Metro Error]: ${error.message}`);
    return res.status(500).json({ erro: "Erro interno ao processar estações de metrô." });
  }
};

export default getMetroStations;