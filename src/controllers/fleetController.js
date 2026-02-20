import { performance } from "perf_hooks";

const getFleetInfo = async (req, res) => {
  const startTime = performance.now();
  const { prefixo, operadora } = req.params;
  const url = "https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AFrota%20por%20Operadora&outputFormat=application%2Fjson";

  try {
    const response = await fetch(url);

    // BLINDAGEM 1: Verifica se a resposta não é um XML de erro antes de dar o .json()
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      throw new Error("O servidor da SEMOB retornou um erro (XML). Tente novamente em instantes.");
    }

    const data = await response.json();
    
    // BLINDAGEM 2: Verifica se o JSON veio com a estrutura de features
    if (!data || !data.features) {
      throw new Error("Estrutura de dados inválida retornada pela SEMOB.");
    }

    const features = data.features;

    // Extrai nomes das operadoras para exibir no topo (Desejo do usuário)
    const listaOperadoras = [...new Set(features.map(f => f.properties.operadora))].sort();

    let filteredFeatures = features;

    // Lógica de Filtro via JS (Evita erro de URL no GeoServer)
    if (prefixo) {
      filteredFeatures = features.filter(f => String(f.properties.numero_veiculo) === String(prefixo));
    } else if (operadora) {
      const opBusca = operadora.replace(/'/g, "").trim().toUpperCase();
      filteredFeatures = features.filter(f => 
        f.properties.operadora && f.properties.operadora.toUpperCase() === opBusca
      );
    }

    const processedFleet = filteredFeatures.map((item) => ({
      id_frota: item.properties.id_frota,
      data_referencia: item.properties.data_referencia,
      servico: item.properties.servico,
      operadora: item.properties.operadora,
      placa: item.properties.placa_veiculo,
      prefixo: item.properties.numero_veiculo,
      tipo_onibus: item.properties.tipo_onibus,
      assentos: item.properties.qt_passageiros_sentados,
      area_util: item.properties.area_util,
      ano_fabricacao: item.properties.ano_fabrica
    }));

    const totalDuration = (performance.now() - startTime).toFixed(2);

    return res.status(200).json({
      orientacao: "Para filtrar, use na url /operadora/'Nome da Operadora' (aspas simples) ou /prefixo/numero.",
      operadoras_no_sistema: listaOperadoras,
      tempo_execucao: `${totalDuration}ms`,
      quantidade_veiculos: processedFleet.length,
      frota_operadora: processedFleet
    });

  } catch (error) {
    const errorTime = (performance.now() - startTime).toFixed(2);
    console.error(`[Erro Frota] ${errorTime}ms:`, error.message);
    
    return res.status(502).json({ 
      erro: "Erro na comunicação com a SEMOB (GeoServer).",
      detalhes: error.message,
      tempo_total: `${errorTime}ms`
    });
  }
};

export default getFleetInfo;