import express from "express";
import tracado from "../routes/tracado.js";

const router = express.Router();

router.get("/tracado/:linha", tracado);


export default router;