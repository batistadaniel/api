import { performance } from "perf_hooks";

const OPERATOR_MAP = {
  "1": "PIRACICABANA",
  "2": "PIONEIRA",
  "3": "URBI",
  "4": "MARECHAL",
  "5": "BSBUS MOBILIDADE",
  "7": "BSBUS MOBILIDADE"
};

const getOperatorName = (prefix) => {
  const prefixString = String(prefix);
  const firstDigit = prefixString.charAt(0);

  if (
    prefixString.includes("00000") ||
    prefixString.startsWith("-") ||
    Number(prefixString) < 6
  ) {
    return "OUTRA / DESCONHECIDA";
  }

  return OPERATOR_MAP[firstDigit] || "OUTRA / DESCONHECIDA";
};

const getLatestPositions = async (req, res) => {
  const startTime = performance.now();
  let emptyLinesCount = 0;
  const { linha, prefixo } = req.params;
  const baseUrl = "https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3A%C3%9Altima%20posi%C3%A7%C3%A3o%20da%20frota&outputFormat=application%2Fjson";

  try {
    let currentUrl = baseUrl;

    if (linha) currentUrl += `&CQL_FILTER=cd_linha='${linha}'`;
    if (prefixo) currentUrl += `&CQL_FILTER=prefixo='${prefixo}'`;

    let response = await fetch(currentUrl);
    let data = await response.json();

    if (linha && data.features.length === 0) {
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
        return res.status(404).json({ erro: "Linha não encontrada no sistema." });
      }

      const linhaOficial = match.properties.cd_linha;

      if (linha !== linhaOficial) {
        return res.redirect(`/ultima-posicao/linha/${linhaOficial}`);
      }

      data.features = allFeatures.filter((f) => f.properties.cd_linha === linhaOficial);
    }

    const simplifiedBuses = data.features.map((item) => {
      const lineCode = item.properties.cd_linha;

      if (!lineCode || lineCode === "") {
        emptyLinesCount++;
      }

      return {
        prefixo: item.properties.prefixo,
        empresa: getOperatorName(item.properties.prefixo),
        data_local: item.properties.datalocal,
        velocidade: item.properties.velocidade,
        linha: item.properties.cd_linha || "",
        direcao: item.properties.direcao,
        latitude: item.properties.latitude,
        longitude: item.properties.longitude,
        sentido: item.properties.sentido
      }
      
    });

    const totalDuration = (performance.now() - startTime).toFixed(2);

    return res.status(200).json({
      tempo_execucao: `${totalDuration}ms`,
      total: simplifiedBuses.length,
      total_linhas_operacao: simplifiedBuses.length - emptyLinesCount,
      total_linhas_vazias: emptyLinesCount,
      posicoes: simplifiedBuses
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro interno no servidor." });
  }
};

export default getLatestPositions;