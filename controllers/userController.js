const User = require('../models/User');
const Blog = require('../models/Blog');

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const blogCount = await Blog.countDocuments({ author: req.params.id, published: true });
    res.json({ user, blogCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get blogs by a specific user
// @route   GET /api/users/:id/blogs
// @access  Public
const getUserBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 9 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const total = await Blog.countDocuments({ author: req.params.id, published: true });
    const blogs = await Blog.find({ author: req.params.id, published: true })
      .populate('author', 'username avatar')
      .populate('commentCount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ blogs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUserProfile, getUserBlogs };
