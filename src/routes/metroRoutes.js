import express from "express";
import getMetroStations from "../controllers/metroController.js";

const router = express.Router();

// Estações de Metrô
router.get("/estacoes-metro", getMetroStations);

// Traçado das Linhas (Verde/Laranja)
// router.get("/linha-metro", getMetroLines);

export default router;