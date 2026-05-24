const express = require('express');
const router = express.Router();
const { getComments, addComment, deleteComment, updateComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:blogId', getComments);
router.post('/:blogId', protect, addComment);
router.put('/:commentId', protect, updateComment);
router.delete('/:commentId', protect, deleteComment);

module.exports = router;
