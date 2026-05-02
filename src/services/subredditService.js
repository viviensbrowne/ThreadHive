import Subreddit from "../models/Subreddit.js";
import Thread from "../models/Thread.js";

export const fetchAllSubreddits = async () => {
  return Subreddit.find().sort({ createdAt: -1 });
};

export const createNewSubreddit = async (name, description, author) => {
  const subreddit = new Subreddit({
    name: name?.trim(),
    description,
    author,
  });

  const savedSubreddit = await subreddit.save();
  await savedSubreddit.populate("author", "name email");
  return savedSubreddit;
};

export const fetchSubredditWithThreads = async (id) => {
  const subreddit = await Subreddit.findById(id).lean();

  if (!subreddit) {
    return null;
  }

  const threads = await Thread.find({ subreddit: id }).sort({ createdAt: -1 }).lean();

  return {
    ...subreddit,  // Take all key/value paris from the object and copy them into this new object    
    threads,
  };
};
