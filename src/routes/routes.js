import { Router } from "express";

import busRoutes from "./busRoutes.js";
import metroRoutes from "./metroRoutes.js";
import routeRoutes from "./routeRoutes.js";
import fleetRoutes from "./fleetRoutes.js";
import metroLinesRoutes from "./metroLinesRoutes.js";
import horarioLinhas from "../routes/horario-linhas.js";
// import linhaMetro from "../routes/linha-metro.js";


const router = Router();

router.use("/", busRoutes);
router.use("/", metroRoutes);
router.use("/", routeRoutes);
router.use("/", fleetRoutes);
router.use("/", metroLinesRoutes);

// router.use("/", linhaMetro);
// router.use("/", horarioLinhas);

export default router;  