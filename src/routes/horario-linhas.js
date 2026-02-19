import { performance } from 'perf_hooks';

const horarioLinhas = async (req, res) => {
    const inicio = performance.now();
    try {
        const url = `https://geoserver.semob.df.gov.br/geoserver/semob/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=semob%3AHor%C3%A1rios%20das%20Linhas&outputFormat=application%2Fjson`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Falha ao comunicar com o servidor da SEMOB");
        }
        const data = await response.json();
        const features = data.features;
        if (!features || features.length === 0) {
            return res.status(404).json({ error: "Nenhuma informação de horário de linhas encontrada." });
        }
        const horariosProcessados = features.map(item => {
            return {
                id_operadora: item.properties.id_operadora,
                nm_operadora: item.properties.nm_operadora,
                sentido: item.properties.sentido,
                hr_prevista: item.properties.hr_prevista,
                tempo_percurso: item.properties.tempo_percurso,
                dias_semana: item.properties.dias_semana,
                dia_label: item.properties.dia_label,
                dt_inicio_vigencia: item.properties.dt_inicio_vigencia,
                dt_final_vigencia: item.properties.dt_final_vigencia,
            };
        } 
        );

        const fim = performance.now();
        const tempoTotal = (fim - inicio).toFixed(2);
        res.json({
            tempo_execucao: `${tempoTotal}ms`,
            total_horarios: horariosProcessados.length,
            horarios_linhas: horariosProcessados
        });
    }
    catch (error) {
        console.error("Erro ao obter informações de horário de linhas:", error);
        res.status(500).json({ error: "Erro interno ao processar a solicitação." });
    }
};

export default horarioLinhas;