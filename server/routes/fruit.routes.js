import { Router } from "express";
import { processFrame, getJob } from "../controllers/fruit.controller";

const fruitRouter = Router();

fruitRouter.get("/process", processFrame)
fruitRouter.get("/status/:jobId", getJob)

export default fruitRouter;