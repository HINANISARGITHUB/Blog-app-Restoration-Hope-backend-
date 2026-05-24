const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

// @desc    Get all blogs with filters, search, pagination
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 9, featured, author } = req.query;
    const query = { published: true };

    if (category && category !== 'All') query.category = category;
    if (featured === 'true') query.featured = true;
    if (author) query.author = author;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Blog.countDocuments(query);

    const blogs = await Blog.find(query)
      .populate('author', 'username email avatar')
      .populate('commentCount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      blogs,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get single blog by slug or id
// @route   GET /api/blogs/:identifier
// @access  Public
const getBlog = async (req, res) => {
  try {
    const { identifier } = req.params;
    let blog;

    // Try slug first, then _id
    blog = await Blog.findOne({ slug: identifier, published: true })
      .populate('author', 'username email avatar bio')
      .populate('commentCount');

    if (!blog && identifier.match(/^[0-9a-fA-F]{24}$/)) {
      blog = await Blog.findById(identifier)
        .populate('author', 'username email avatar bio')
        .populate('commentCount');
    }

    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    res.json({ blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private
const createBlog = async (req, res) => {
  try {
    const { title, category, shortDescription, content, imageUrl, featured, tags } = req.body;

    if (!title || !category || !shortDescription || !content) {
      return res.status(400).json({ message: 'Title, category, description and content are required.' });
    }

    let images = [];

    // Handle file uploads to Cloudinary
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'restoration-hope/blogs');
        images.push({ url: result.secure_url, publicId: result.public_id });
      }
    }

    const blog = await Blog.create({
      title,
      category,
      shortDescription,
      content,
      imageUrl: imageUrl || '',
      images,
      author: req.user._id,
      featured: featured === 'true' || featured === true,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
    });

    await blog.populate('author', 'username email avatar');

    res.status(201).json({ message: 'Blog created successfully!', blog });
  } catch (err) {
    console.error('Create blog error:', err);
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private (author only)
const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this blog.' });
    }

    const { title, category, shortDescription, content, imageUrl, featured, tags } = req.body;

    if (title) blog.title = title;
    if (category) blog.category = category;
    if (shortDescription) blog.shortDescription = shortDescription;
    if (content) blog.content = content;
    if (imageUrl !== undefined) blog.imageUrl = imageUrl;
    if (featured !== undefined) blog.featured = featured === 'true' || featured === true;
    if (tags) blog.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());

    // Handle new file uploads
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'restoration-hope/blogs');
        blog.images.push({ url: result.secure_url, publicId: result.public_id });
      }
    }

    await blog.save();
    await blog.populate('author', 'username email avatar');

    res.json({ message: 'Blog updated successfully!', blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private (author only)
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this blog.' });
    }

    // Delete images from Cloudinary
    for (const img of blog.images) {
      if (img.publicId) await deleteFromCloudinary(img.publicId);
    }

    // Delete associated comments
    await Comment.deleteMany({ blog: blog._id });

    await blog.deleteOne();

    res.json({ message: 'Blog deleted successfully!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Like a blog
// @route   POST /api/blogs/:id/like
// @access  Private
const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    const userId = req.user._id;
    const alreadyLiked = blog.likes.includes(userId);
    const alreadyDisliked = blog.dislikes.includes(userId);

    if (alreadyLiked) {
      // Toggle off like
      blog.likes.pull(userId);
    } else {
      blog.likes.push(userId);
      // Remove from dislikes if disliked
      if (alreadyDisliked) blog.dislikes.pull(userId);
    }

    await blog.save();
    res.json({ likes: blog.likes.length, dislikes: blog.dislikes.length, liked: !alreadyLiked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Dislike a blog
// @route   POST /api/blogs/:id/dislike
// @access  Private
const dislikeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    const userId = req.user._id;
    const alreadyDisliked = blog.dislikes.includes(userId);
    const alreadyLiked = blog.likes.includes(userId);

    if (alreadyDisliked) {
      blog.dislikes.pull(userId);
    } else {
      blog.dislikes.push(userId);
      if (alreadyLiked) blog.likes.pull(userId);
    }

    await blog.save();
    res.json({ likes: blog.likes.length, dislikes: blog.dislikes.length, disliked: !alreadyDisliked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Track blog view (unique per user)
// @route   POST /api/blogs/:id/view
// @access  Public (with optional auth)
const trackView = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    // Only count unique views per user
    if (req.user && !blog.viewedBy.includes(req.user._id)) {
      blog.viewedBy.push(req.user._id);
      blog.views += 1;
      await blog.save();
    } else if (!req.user) {
      // Anonymous view - just increment (no dedup for anonymous)
      blog.views += 1;
      await blog.save();
    }

    res.json({ views: blog.views });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get related blogs
// @route   GET /api/blogs/:id/related
// @access  Public
const getRelatedBlogs = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found.' });

    const related = await Blog.find({
      category: blog.category,
      _id: { $ne: blog._id },
      published: true,
    })
      .populate('author', 'username avatar')
      .limit(3)
      .sort({ createdAt: -1 });

    res.json({ blogs: related });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  dislikeBlog,
  trackView,
  getRelatedBlogs,
};
