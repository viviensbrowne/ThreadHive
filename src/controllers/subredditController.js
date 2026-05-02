import {
  fetchAllSubreddits,
  createNewSubreddit,
  fetchSubredditWithThreads,
} from "../services/subredditService.js";

const HTTP_STATUS = {
  SUCCESS_FETCHED: 200,
  RESOURCE_CREATED: 201,
  MISSING_REQUIRED_FIELDS: 400,
  RESOURCE_NOT_FOUND: 404,
  DUPLICATE_CONFLICT: 409,
  UNEXPECTED_SERVER_ERROR: 500,
};

export const getAllSubreddits = async (req, res) => {
  try {
    const subreddits = await fetchAllSubreddits();

    return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
      success: true,
      message: "Subreddits fetched successfully",
      data: subreddits,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch subreddits",
    });
  }
};

export const createSubreddit = async (req, res) => {
  try {
    
    const { name, description, author } = req.body;

    if (!name || !author) {
      return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
        success: false,
        message: "name and author are required",
      });
    }

    const subreddit = await createNewSubreddit(name, description, author);
    return res.status(HTTP_STATUS.RESOURCE_CREATED).json({
      success: true,
      message: "Subreddit created successfully",
      data: subreddit,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(HTTP_STATUS.DUPLICATE_CONFLICT).json({
        success: false,
        message: "A subreddit with this name already exists",
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
        success: false,
        message: "Invalid subreddit payload",
      });
    }

    return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
      success: false,
      message: "Failed to create subreddit",
    });
  }
};

export const getSubredditWithThreads = async (req, res) => {
  try {
    const { id } = req.params;
    const subreddit = await fetchSubredditWithThreads(id);

    if (!subreddit) {
      return res.status(HTTP_STATUS.RESOURCE_NOT_FOUND).json({
        success: false,
        message: "Subreddit not found",
      });
    }

    return res.status(HTTP_STATUS.SUCCESS_FETCHED).json({
      success: true,
      message: "Subreddit fetched successfully",
      data: subreddit,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(HTTP_STATUS.MISSING_REQUIRED_FIELDS).json({
        success: false,
        message: "Invalid subreddit id",
      });
    }

    return res.status(HTTP_STATUS.UNEXPECTED_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch subreddit",
    });
  }
};
