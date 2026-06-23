const router = require('express').Router();
const { protect } = require('../middleware/authmiddleware');
const {
  getPosts,
  createPost,
  likePost,
  dislikePost,
  commentPost,
} = require('../controllers/postcontroller');

// Public feed endpoint.
router.get('/', getPosts);

// Authenticated post actions.
router.post('/', protect, createPost);
router.post('/:postId/like', protect, likePost);
router.post('/:postId/dislike', protect, dislikePost);
router.post('/:postId/comments', protect, commentPost);

module.exports = router;
