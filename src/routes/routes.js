import { Router } from "express";

import busRoutes from "./busRoutes.js";
import metroRoutes from "./metroRoutes.js";
import routeRoutes from "./routeRoutes.js";
import fleetRoutes from "./fleetRoutes.js";
// import frotaOperadora from "../routes/frota-operadora.js";
import horarioLinhas from "../routes/horario-linhas.js";
import linhaMetro from "../routes/linha-metro.js";
import linhasOnibus from "../routes/linhas-onibus.js";


const router = Router();

router.use("/", busRoutes);
router.use("/", metroRoutes);
router.use("/", routeRoutes);
router.use("/", fleetRoutes);
// router.use("/", frotaOperadora);
router.use("/", linhasOnibus);
router.use("/", linhaMetro);
router.use("/", horarioLinhas);

export default router;  