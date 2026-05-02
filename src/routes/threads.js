import express from "express";
import {
	getAllThreads,
	getThreadById,
	createThreadHandler,
	updateThreadHandler,
	deleteThreadHandler,
} from "../controllers/threadController.js";

const router = express.Router();

router.get("/", getAllThreads);
router.get("/:id", getThreadById);
router.post("/", createThreadHandler);
router.put("/:id", updateThreadHandler);
router.delete("/:id", deleteThreadHandler);

export default router;