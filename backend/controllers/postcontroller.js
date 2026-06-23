const Post = require('../models/post');

const toStringValue = (value) => {
  if (value === null || value === undefined) {
    return '';
  }

  return typeof value === 'string' ? value : value.toString();
};

const formatComment = (comment) => ({
  _id: comment._id,
  username: comment.username,
  text: comment.text,
  createdAt: comment.createdAt,
});

const formatPost = (post) => {
  const likedBy = Array.isArray(post.likedBy) ? post.likedBy : [];
  const dislikedBy = Array.isArray(post.dislikedBy) ? post.dislikedBy : [];

  return {
    _id: post._id,
    username: post.username,
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likes: likedBy.length,
    dislikes: dislikedBy.length,
    likedBy: likedBy.map(toStringValue),
    dislikedBy: dislikedBy.map(toStringValue),
    comments: Array.isArray(post.comments) ? post.comments.map(formatComment) : [],
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

const findUserIndex = (list, userId) => list.findIndex((entry) => toStringValue(entry) === toStringValue(userId));

const applyReaction = (post, user, reactionType) => {
  const userId = user._id;
  const likedBy = Array.isArray(post.likedBy) ? [...post.likedBy] : [];
  const dislikedBy = Array.isArray(post.dislikedBy) ? [...post.dislikedBy] : [];

  const likedIndex = findUserIndex(likedBy, userId);
  const dislikedIndex = findUserIndex(dislikedBy, userId);

  if (reactionType === 'like') {
    if (likedIndex > -1) {
      likedBy.splice(likedIndex, 1);
    } else {
      if (dislikedIndex > -1) {
        dislikedBy.splice(dislikedIndex, 1);
      }
      likedBy.push(userId);
    }
  } else {
    if (dislikedIndex > -1) {
      dislikedBy.splice(dislikedIndex, 1);
    } else {
      if (likedIndex > -1) {
        likedBy.splice(likedIndex, 1);
      }
      dislikedBy.push(userId);
    }
  }

  post.likedBy = likedBy;
  post.dislikedBy = dislikedBy;

  return true;
};

const getPosts = async (_req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    return res.status(200).json(posts.map(formatPost));
  } catch (error) {
    console.error('Get posts error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const createPost = async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    const imageUrl = (req.body.imageUrl || '').trim();

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Post text or image URL is required' });
    }

    const post = await Post.create({
      user: req.user._id,
      username: req.user.username,
      text,
      imageUrl,
    });

    return res.status(201).json({ post: formatPost(post) });
  } catch (error) {
    console.error('Create post error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    const user = req.user;

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    applyReaction(post, user, 'like');
    await post.save();

    return res.status(200).json({ post: formatPost(post) });
  } catch (error) {
    console.error('Like post error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const dislikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    const user = req.user;

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    applyReaction(post, user, 'dislike');
    await post.save();

    return res.status(200).json({ post: formatPost(post) });
  } catch (error) {
    console.error('Dislike post error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

const commentPost = async (req, res) => {
  try {
    const text = (req.body.text || '').trim();

    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      username: req.user.username,
      text,
    });

    await post.save();

    return res.status(200).json({ post: formatPost(post) });
  } catch (error) {
    console.error('Comment post error:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getPosts,
  createPost,
  likePost,
  dislikePost,
  commentPost,
};
