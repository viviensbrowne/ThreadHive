import Thread from "../models/Thread.js";
import User from "../models/User.js";
import Subreddit from "../models/Subreddit.js";

export const fetchAllThreads = async () => {
	return Thread.find()
		.sort({ createdAt: -1 })
		.populate("author", "name email")
		.populate("subreddit", "name description")
		.lean();
};

export const fetchThreadById = async (id) => {
	return Thread.findById(id)
		.populate("author", "name email")
		.populate("subreddit", "name description")
		.lean();
};

export const createThread = async ({ title, content, author, subreddit }) => {
	const [authorExists, subredditExists] = await Promise.all([
		User.exists({ _id: author }),
		Subreddit.exists({ _id: subreddit }),
	]);

	if (!authorExists) {
		const error = new Error("Author not found");
		error.name = "NotFoundError";
		throw error;
	}

	if (!subredditExists) {
		const error = new Error("Subreddit not found");
		error.name = "NotFoundError";
		throw error;
	}

	const thread = new Thread({
		title: title?.trim(),
		content,
		author,
		subreddit,
	});

	const savedThread = await thread.save();
	await savedThread.populate("author", "name email");
	await savedThread.populate("subreddit", "name description");
	return savedThread;
};

export const updateThreadById = async (id, updates) => {
	const thread = await Thread.findById(id);

	if (!thread) {
		return null;
	}

	if (updates.author !== undefined) {
		const authorExists = await User.exists({ _id: updates.author });
		if (!authorExists) {
			const error = new Error("Author not found");
			error.name = "NotFoundError";
			throw error;
		}
	}

	if (updates.subreddit !== undefined) {
		const subredditExists = await Subreddit.exists({ _id: updates.subreddit });
		if (!subredditExists) {
			const error = new Error("Subreddit not found");
			error.name = "NotFoundError";
			throw error;
		}
	}

	if (updates.title !== undefined) {
		thread.title = updates.title?.trim();
	}

	if (updates.content !== undefined) {
		thread.content = updates.content;
	}

	if (updates.author !== undefined) {
		thread.author = updates.author;
	}

	if (updates.subreddit !== undefined) {
		thread.subreddit = updates.subreddit;
	}

	if (updates.upvotes !== undefined) {
		thread.upvotes = updates.upvotes;
	}

	if (updates.downvotes !== undefined) {
		thread.downvotes = updates.downvotes;
	}

	thread.voteCount = thread.upvotes - thread.downvotes;

	const updatedThread = await thread.save();
	await updatedThread.populate("author", "name email");
	await updatedThread.populate("subreddit", "name description");

	return updatedThread;
};

export const deleteThreadById = async (id) => {
	const deletedThread = await Thread.findByIdAndDelete(id)
		.populate("author", "name email")
		.populate("subreddit", "name description");

	return deletedThread;
};