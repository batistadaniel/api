import express from "express";
import proj4 from "proj4";
import { performance } from 'perf_hooks';

const frotaOperadora = async (req, res) => {
    const inicio = performance.now();

    try {
        const url = `https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AFrota%20por%20Operadora&outputFormat=application%2Fjson`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Falha ao comunicar com o servidor da SEMOB");
        }
        const data = await response.json();
        const features = data.features;
        if (!features || features.length === 0) {
            return res.status(404).json({ error: "Nenhuma informação de frota operadora encontrada." });
        }
        const frotaProcessada = features.map(item => {
            return {
                id_frota: item.properties.id_frota,
                data_referencia: item.properties.data_referencia,
                servico: item.properties.servico,
                operadora: item.properties.operadora,
                placa_veiculo: item.properties.placa_veiculo,
                numero_veiculo: item.properties.numero_veiculo,
                tipo_onibus: item.properties.tipo_onibus,
                quantidade_passageiros_sentados: item.properties.qt_passageiros_sentados,
                area_util: item.properties.area_util,
                ano_fabrica: item.properties.ano_fabrica,
            };
        }
        );

        const fim = performance.now();
        const tempoTotal = (fim - inicio).toFixed(2);
        res.json({
            tempo_execucao: `${tempoTotal}ms`,
            quantidade_veiculos: frotaProcessada.length,
            frota_operadora: frotaProcessada
        });
    }
    catch (error) {
        console.error("Erro ao obter informações de frota operadora:", error);
        res.status(500).json({ error: "Erro interno ao processar a solicitação." });
    }
};

export default frotaOperadora;