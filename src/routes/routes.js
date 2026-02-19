import { Router } from "express";

import busRoutes from "./busRoutes.js";
import metroRoutes from "./metroRoutes.js";

const router = Router();

router.use("/", busRoutes);
router.use("/", metroRoutes);

export default router;  