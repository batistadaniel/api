import express from "express";
import getRouteGeometry from "../controllers/routeController.js";

const router = express.Router();

router.get("/tracado", getRouteGeometry);

router.get("/tracado/:linha", getRouteGeometry);

export default router;