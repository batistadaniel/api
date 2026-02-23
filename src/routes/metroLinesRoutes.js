import express from "express";
import getMetroLines from "../controllers/metroLinesController.js";

const router = express.Router();

router.get("/linha-metro", getMetroLines);

export default router;