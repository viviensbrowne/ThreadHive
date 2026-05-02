import {
	fetchAllThreads,
	fetchThreadById,
	createThread,
	updateThreadById,
	deleteThreadById,
} from "../services/threadService.js";

const HTTP_STATUS = {
	SUCCESS_FETCHED: 200,
	RESOURCE_CREATED: 201,
	MISSING_REQUIRED_FIELDS: 400,
	RESOURCE_NOT_FOUND: 404,
	UNEXPECTED_SERVER_ERROR: 500,
};

export const getAllThreads = async (req, res) => {
	try {
		const threads = await fetchAllThreads();

		return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
			success: true,
			message: "Threads fetched successfully",
			data: threads,
		});
	} catch (error) {
		return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
			success: false,
			message: "Failed to fetch threads",
		});
	}
};

export const createThreadHandler = async (req, res) => {
	try {
		const { title, content, author, subreddit } = req.body;

		if (!title || !content || !author || !subreddit) {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "title, content, author, and subreddit are required",
			});
		}

		const createdThread = await createThread({ title, content, author, subreddit });

		return res.status(HTTP_STATUS.RESOURCE_CREATED).json({
			success: true,
			message: "Thread created successfully",
			data: createdThread,
		});
	} catch (error) {
		if (error.name === "NotFoundError") {
			return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
				success: false,
				message: error.message,
			});
		}

		if (error.name === "ValidationError" || error.name === "CastError") {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "Invalid thread payload",
			});
		}

		return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
			success: false,
			message: "Failed to create thread",
		});
	}
};

export const updateThreadHandler = async (req, res) => {
	try {
		const { id } = req.params;
		const allowedFields = [
			"title",
			"content",
			"author",
			"subreddit",
			"upvotes",
			"downvotes",
		];

		const updates = Object.fromEntries(
			Object.entries(req.body).filter(
				([key, value]) => allowedFields.includes(key) && value !== undefined,
			),
		);

		if (Object.keys(updates).length === 0) {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "Provide at least one valid field to update",
			});
		}

		const updatedThread = await updateThreadById(id, updates);

		if (!updatedThread) {
			return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
				success: false,
				message: "Thread not found",
			});
		}

		return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
			success: true,
			message: "Thread updated successfully",
			data: updatedThread,
		});
	} catch (error) {
		if (error.name === "NotFoundError") {
			return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
				success: false,
				message: error.message,
			});
		}

		if (error.name === "ValidationError" || error.name === "CastError") {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "Invalid thread payload",
			});
		}

		return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
			success: false,
			message: "Failed to update thread",
		});
	}
};

export const getThreadById = async (req, res) => {
	try {
		const { id } = req.params;
		const thread = await fetchThreadById(id);

		if (!thread) {
			return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
				success: false,
				message: "Thread not found",
			});
		}

		return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
			success: true,
			message: "Thread fetched successfully",
			data: thread,
		});
	} catch (error) {
		if (error.name === "CastError") {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "Invalid thread id",
			});
		}

		return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
			success: false,
			message: "Failed to fetch thread",
		});
	}
};

export const deleteThreadHandler = async (req, res) => {
	try {
		const { id } = req.params;
		const deletedThread = await deleteThreadById(id);

		if (!deletedThread) {
			return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
				success: false,
				message: "Thread not found",
			});
		}

		return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
			success: true,
			message: "Thread deleted successfully",
			data: deletedThread,
		});
	} catch (error) {
		if (error.name === "CastError") {
			return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
				success: false,
				message: "Invalid thread id",
			});
		}

		return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
			success: false,
			message: "Failed to delete thread",
		});
	}
};