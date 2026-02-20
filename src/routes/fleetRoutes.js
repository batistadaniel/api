import express from "express";
import getFleetInfo from "../controllers/fleetController.js";

const router = express.Router();

// Listar frota completa (CUIDADO: pode ser um JSON bem grande)
router.get("/frota", getFleetInfo);

// Buscar detalhes de um ônibus específico pelo prefixo (Ex: /frota/veiculo/114561)
router.get("/frota/veiculo/:prefixo", getFleetInfo);

// Listar frota de uma operadora específica (Ex: /frota/operadora/PIRACICABANA)
router.get("/frota/operadora/:operadora", getFleetInfo);

export default router;