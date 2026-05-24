const express = require('express');
const router = express.Router();
const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  dislikeBlog,
  trackView,
  getRelatedBlogs,
} = require('../controllers/blogController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', getBlogs);
router.get('/:identifier', getBlog);
router.get('/:id/related', getRelatedBlogs);

// View tracking (optional auth for unique view tracking)
router.post('/:id/view', optionalAuth, trackView);

// Protected routes
router.post('/', protect, upload.array('images', 10), createBlog);
router.put('/:id', protect, upload.array('images', 10), updateBlog);
router.delete('/:id', protect, deleteBlog);
router.post('/:id/like', protect, likeBlog);
router.post('/:id/dislike', protect, dislikeBlog);

module.exports = router;
