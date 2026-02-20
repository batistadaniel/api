// import express from "express";
// import proj4 from "proj4";
// import { performance } from 'perf_hooks';

// // Configuração das projeções (UTM para WGS84)
// const utm23S = "+proj=utm +zone=23 +south +ellps=GRS80 +units=m +no_defs";
// const wgs84 = "+proj=longlat +datum=WGS84 +no_defs";

// const tracado = async (req, res) => {
//     const inicio = performance.now();

//     try {
//         const linha = req.params.linha;

//         // A URL agora já filtra diretamente no servidor da SEMOB via CQL_FILTER
//         const url = `https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AItiner%C3%A1rio%20Espacial%20das%20Linhas&outputFormat=application%2Fjson&CQL_FILTER=cd_linha='${linha}'`;

//         const response = await fetch(url);
        
//         if (!response.ok) {
//             throw new Error("Falha ao comunicar com o servidor da SEMOB");
//         }

//         const data = await response.json();
//         const features = data.features;
        
//         if (!features || features.length === 0) {
//             return res.status(404).json({ error: "Traçado não encontrado para esta linha." });
//         }

//         // Mapeia os resultados e faz a conversão de coordenadas
//         const tracadosProcessados = features.map(item => {
//             // Padronização do Sentido (I, V, Circular)
//             let sentidoPadrao = item.properties.lin_sentido;
//             if (sentidoPadrao === "IDA") sentidoPadrao = "I";
//             else if (sentidoPadrao === "VOLTA") sentidoPadrao = "V";

//             // Conversão das coordenadas UTM para [lat, lon]
//             // Note: GeoJSON geralmente vem como [longitude, latitude] em UTM
//             const coordenadasConvertidas = item.geometry.coordinates.map(ponto => {
//                 const [lon, lat] = proj4(utm23S, wgs84, [ponto[0], ponto[1]]);
//                 return [lat, lon]; // Retorna no formato Leaflet/Maps
//             });

//             return {
//                 linha: item.properties.cd_linha,
//                 nome: item.properties.tx_linha,
//                 sentido: sentidoPadrao,
//                 faixa_tarifaria: item.properties.fx_tarifaria,
//                 tarifa: item.properties.vl_tarifa,
//                 extensao: item.properties.lin_extensao,
//                 coordenadas: coordenadasConvertidas
//             };
//         });

//         const fim = performance.now();
//         const tempoTotal = (fim - inicio).toFixed(2);

//         res.json({
//             tempo_execucao: `${tempoTotal}ms`,
//             total: tracadosProcessados.length,
//             tracados: tracadosProcessados
//         });

//     } catch (e) {
//         const fimErro = performance.now();
//         console.error(`Erro após ${(fimErro - inicio).toFixed(2)}ms:`, e.message);
//         res.status(500).json({ erro: "Erro ao processar traçados." });
//     }
// };

// export default tracado;