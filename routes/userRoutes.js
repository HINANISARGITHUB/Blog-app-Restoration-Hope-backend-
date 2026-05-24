const express = require('express');
const router = express.Router();
const { getUserProfile, getUserBlogs } = require('../controllers/userController');

router.get('/:id', getUserProfile);
router.get('/:id/blogs', getUserBlogs);

module.exports = router;
