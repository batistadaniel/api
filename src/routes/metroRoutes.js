import express from "express";
import getMetroStations from "../controllers/metroController.js";

const router = express.Router();

router.get("/estacoes-metro", getMetroStations);

export default router;