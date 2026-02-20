import { performance } from "perf_hooks";
import proj4 from "proj4";

const UTM_23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";

const getRouteGeometry = async (req, res) => {
  const startTime = performance.now();
  const { linha } = req.params;
  const baseUrl = "https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AItiner%C3%A1rio%20Espacial%20das%20Linhas&outputFormat=application%2Fjson";

  try {

    let currentUrl = baseUrl;

    if (linha) currentUrl += `&CQL_FILTER=cd_linha='${linha}'`;
    // if (prefixo) currentUrl += `&CQL_FILTER=prefixo='${prefixo}'`;

    // let currentUrl = `${baseUrl}&CQL_FILTER=cd_linha='${linha}'`;
    let response = await fetch(currentUrl);
    let data = await response.json();

    if (!data.features || data.features.length === 0) {
      const fullResponse = await fetch(baseUrl);
      const fullData = await fullResponse.json();
      const allFeatures = fullData.features;

      let match = null;

      if (linha.includes(".")) {
        const [parte1, parte2] = linha.split(".");
        const parte1Padded = parte1.padStart(4 - parte2.length, "0");
        const tentativaComPonto = `${parte1Padded}.${parte2}`;
        match = allFeatures.find((f) => f.properties.cd_linha === tentativaComPonto);
      }

      if (!match) {
        const buscaLimpa = linha.replace(/\./g, "").padStart(4, "0");
        match = allFeatures.find(
          (f) => (f.properties.cd_linha || "").replace(/\./g, "").padStart(4, "0") === buscaLimpa
        );
      }

      if (!match) {
        return res.status(404).json({ erro: "Traçado não encontrado no sistema." });
      }

      const linhaOficial = match.properties.cd_linha;

      if (linha !== linhaOficial) {
        return res.redirect(`/tracado/${linhaOficial}`);
      }

      data.features = allFeatures.filter((f) => f.properties.cd_linha === linhaOficial);
    }

    const processedRoutes = data.features.map((item) => {
      let sentidoPadrao = item.properties.lin_sentido;
      if (sentidoPadrao === "IDA") sentidoPadrao = "I";
      else if (sentidoPadrao === "VOLTA") sentidoPadrao = "V";

      const coordinates = item.geometry.coordinates.map((point) => {
        const [lon, lat] = proj4(UTM_23S, WGS84, [point[0], point[1]]);
        return [lat, lon];
      });

      return {
        linha: item.properties.cd_linha,
        nome: item.properties.tx_linha,
        sentido: sentidoPadrao,
        faixa_tarifaria: item.properties.fx_tarifaria,
        tarifa: item.properties.vl_tarifa,
        extensao: item.properties.lin_extensao,
        coordenadas: coordinates
      };
    });

    const totalDuration = (performance.now() - startTime).toFixed(2);

    return res.status(200).json({
      tempo_execucao: `${totalDuration}ms`,
      total: processedRoutes.length,
      rotas: processedRoutes
    });
  } catch (error) {
    console.error(`[Route Error]: ${error.message}`);
    return res.status(500).json({ erro: "Erro ao processar traçados." });
  }
};

export default getRouteGeometry;