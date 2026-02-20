import express from "express";
import getLatestPositions from "../controllers/busController.js";
// import tracado from "./tracado.js";

const router = express.Router();

// Rota Geral (todos os ônibus)
router.get("/ultima-posicao", getLatestPositions);

// Rota por Linha (ex: /ultima-posicao/linha/0.110)
router.get("/ultima-posicao/linha/:linha", getLatestPositions);

// Rota por Prefixo (ex: /ultima-posicao/prefixo/114561)
router.get("/ultima-posicao/prefixo/:prefixo", getLatestPositions);

// Rota por Empresa (ex: /ultima-posicao/empresa/PIRACICABANA)
router.get("/ultima-posicao/empresa/:empresa", getLatestPositions);

// router.get("/tracado/:linha", tracado)

export default router;