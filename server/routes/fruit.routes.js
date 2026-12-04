import { Router } from "express";
import { processFrame, getJob } from "../controllers/fruit.controller";

const fruitRouter = Router();

fruitRouter.post("/process", processFrame)
fruitRouter.get("/status/:jobId", getJob)

export default fruitRouter;