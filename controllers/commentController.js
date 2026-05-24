const Comment = require('../models/Comment');
const Blog = require('../models/Blog');

// @desc    Get all comments for a blog
// @route   GET /api/comments/:blogId
// @access  Public
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ blog: req.params.blogId })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Add comment to blog
// @route   POST /api/comments/:blogId
// @access  Private
const addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content is required.' });
    }

    const blog = await Blog.findById(req.params.blogId);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    const comment = await Comment.create({
      blog: req.params.blogId,
      author: req.user._id,
      content: content.trim(),
    });

    await comment.populate('author', 'username avatar');

    // Get updated comment count
    const commentCount = await Comment.countDocuments({ blog: req.params.blogId });

    res.status(201).json({ comment, commentCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:commentId
// @access  Private (author or admin)
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment.' });
    }

    await comment.deleteOne();

    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:commentId
// @access  Private (author only)
const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this comment.' });
    }

    comment.content = req.body.content;
    await comment.save();
    await comment.populate('author', 'username avatar');

    res.json({ comment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getComments, addComment, deleteComment, updateComment };
