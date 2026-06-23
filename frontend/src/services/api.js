import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK_FALLBACK = import.meta.env.DEV;

export const AUTH_STORAGE_KEYS = {
  token: 'mini-social-token',
  user: 'mini-social-user',
  mockPosts: 'mini-social-mock-posts',
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(AUTH_STORAGE_KEYS.token);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

const seedMockPosts = [
  {
    _id: 'mock-post-1',
    username: 'Ava',
    text: 'Just wrapped a tiny product launch and the feedback loop already feels energizing.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    likes: 14,
    dislikes: 2,
    comments: [
      {
        _id: 'mock-comment-1',
        username: 'Noah',
        text: 'That is a big win. Love seeing the momentum.',
        createdAt: '2026-06-20T08:15:00.000Z',
      },
    ],
  },
  {
    _id: 'mock-post-2',
    username: 'Maya',
    text: 'Building a social feed in React feels way cleaner when the data flow stays intentional.',
    imageUrl: '',
    likes: 8,
    dislikes: 1,
    comments: [
      {
        _id: 'mock-comment-2',
        username: 'Liam',
        text: 'Strong structure makes the whole app easier to grow.',
        createdAt: '2026-06-21T10:42:00.000Z',
      },
      {
        _id: 'mock-comment-3',
        username: 'Sophia',
        text: 'The UI is already giving polished app energy.',
        createdAt: '2026-06-21T11:05:00.000Z',
      },
    ],
  },
];

const isBrowser = () => typeof window !== 'undefined' && Boolean(window.localStorage);

const safeJsonParse = (value, fallback = null) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const safeRead = (key, fallback = null) => {
  if (!isBrowser()) {
    return fallback;
  }

  return safeJsonParse(window.localStorage.getItem(key), fallback);
};

const safeWrite = (key, value) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
};

const safeRemove = (key) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(key);
};

const generateId = (prefix) => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const getStoredUser = () => safeRead(AUTH_STORAGE_KEYS.user, null);

const normalizeStringArray = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
};

const normalizeComment = (comment = {}) => ({
  _id: comment._id || comment.id || generateId('comment'),
  username: comment.username || comment.author || 'Guest',
  text: comment.text || comment.body || '',
  createdAt: comment.createdAt || comment.created_at || new Date().toISOString(),
});

const normalizePost = (post = {}) => {
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const normalizedComments = comments.map((comment) => normalizeComment(comment));
  const likedBy = normalizeStringArray(post.likedBy);
  const dislikedBy = normalizeStringArray(post.dislikedBy);
  const likesValue = Array.isArray(post.likedBy)
    ? post.likedBy.length
    : Number(post.likes ?? post.likeCount ?? 0);
  const dislikesValue = Array.isArray(post.dislikedBy)
    ? post.dislikedBy.length
    : Number(post.dislikes ?? post.dislikeCount ?? 0);

  return {
    _id: post._id || post.id || generateId('post'),
    username: post.username || post.author?.username || 'Unknown',
    text: post.text || '',
    imageUrl: post.imageUrl || post.image || '',
    likes: Number.isFinite(likesValue) ? likesValue : 0,
    dislikes: Number.isFinite(dislikesValue) ? dislikesValue : 0,
    likedBy,
    dislikedBy,
    comments: normalizedComments,
  };
};

const normalizePosts = (posts = []) => posts.map((post) => normalizePost(post));

const getMockPosts = () => {
  const storedPosts = safeRead(AUTH_STORAGE_KEYS.mockPosts, null);
  if (Array.isArray(storedPosts) && storedPosts.length > 0) {
    return normalizePosts(storedPosts);
  }

  safeWrite(AUTH_STORAGE_KEYS.mockPosts, seedMockPosts);
  return normalizePosts(seedMockPosts);
};

const saveMockPosts = (posts) => {
  safeWrite(AUTH_STORAGE_KEYS.mockPosts, posts);
  return posts;
};

const getFriendlyErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

const resolvePostPayload = (data) => {
  const candidate = data?.post || data?.updatedPost || data?.data?.post || data?.data?.updatedPost || data?.data;

  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return null;
  }

  if (
    candidate._id ||
    candidate.id ||
    candidate.username ||
    candidate.text ||
    candidate.imageUrl ||
    candidate.image ||
    candidate.comments ||
    candidate.likes !== undefined ||
    candidate.dislikes !== undefined
  ) {
    return normalizePost(candidate);
  }

  return null;
};

const extractPosts = (data) => {
  if (Array.isArray(data)) {
    return normalizePosts(data);
  }

  if (Array.isArray(data?.posts)) {
    return normalizePosts(data.posts);
  }

  if (Array.isArray(data?.items)) {
    return normalizePosts(data.items);
  }

  if (Array.isArray(data?.data)) {
    return normalizePosts(data.data);
  }

  return [];
};

const createMockPost = ({ text = '', imageUrl = '' }) => {
  const user = getStoredUser();

  return normalizePost({
    _id: generateId('post'),
    username: user?.username || 'You',
    text,
    imageUrl,
    likes: 0,
    dislikes: 0,
    likedBy: [],
    dislikedBy: [],
    comments: [],
  });
};

const createMockComment = (text) => {
  const user = getStoredUser();

  return normalizeComment({
    _id: generateId('comment'),
    username: user?.username || 'You',
    text,
    createdAt: new Date().toISOString(),
  });
};

const findUserIndex = (list, userId) => list.findIndex((entry) => String(entry) === String(userId));

const updateMockReaction = (postId, reactionType) => {
  const user = getStoredUser();
  const userId = user?._id || 'local-user';
  const username = user?.username || 'You';

  const updatedPosts = getMockPosts().map((post) => {
    if (post._id !== postId) {
      return post;
    }

    const likedBy = [...(post.likedBy || [])];
    const dislikedBy = [...(post.dislikedBy || [])];

    const likedIndex = findUserIndex(likedBy, userId);
    const dislikedIndex = findUserIndex(dislikedBy, userId);

    if (likedIndex > -1 || dislikedIndex > -1) {
      return post;
    }

    if (reactionType === 'like') {
      likedBy.push(userId);
    } else {
      dislikedBy.push(userId);
    }

    return {
      ...post,
      likedBy,
      dislikedBy,
    };
  });

  const nextPost = updatedPosts.find((post) => post._id === postId) || null;
  saveMockPosts(updatedPosts);
  return nextPost ? normalizePost(nextPost) : null;
};

export const signup = async (payload) => {
  const response = await apiClient.post('/auth/signup', payload);
  return response.data;
};

export const login = async (payload) => {
  const response = await apiClient.post('/auth/login', payload);
  return response.data;
};

export const getPosts = async () => {
  try {
    const response = await apiClient.get('/posts');
    return extractPosts(response.data);
  } catch (error) {
    if (USE_MOCK_FALLBACK) {
      return getMockPosts();
    }

    throw error;
  }
};

export const createPost = async (payload) => {
  try {
    const response = await apiClient.post('/posts', payload);
    const post = resolvePostPayload(response.data);
    if (post) {
      return post;
    }

    throw new Error('The server returned an unexpected response when creating the post.');
  } catch (error) {
    if (!USE_MOCK_FALLBACK) {
      throw error;
    }
  }

  const nextPost = createMockPost(payload);
  const updatedPosts = [nextPost, ...getMockPosts()];
  saveMockPosts(updatedPosts);
  return nextPost;
};

export const likePost = async (postId) => {
  try {
    const response = await apiClient.post(`/posts/${postId}/like`);
    const post = resolvePostPayload(response.data);
    if (post) {
      return post;
    }

    throw new Error('The server returned an unexpected response when liking the post.');
  } catch (error) {
    if (!USE_MOCK_FALLBACK) {
      throw error;
    }
  }

  return updateMockReaction(postId, 'like');
};

export const dislikePost = async (postId) => {
  try {
    const response = await apiClient.post(`/posts/${postId}/dislike`);
    const post = resolvePostPayload(response.data);
    if (post) {
      return post;
    }

    throw new Error('The server returned an unexpected response when disliking the post.');
  } catch (error) {
    if (!USE_MOCK_FALLBACK) {
      throw error;
    }
  }

  return updateMockReaction(postId, 'dislike');
};

export const commentPost = async (postId, payload) => {
  const commentText = typeof payload === 'string' ? payload : payload?.text || '';

  try {
    const response = await apiClient.post(`/posts/${postId}/comments`, { text: commentText });
    const post = resolvePostPayload(response.data);
    if (post) {
      return post;
    }

    throw new Error('The server returned an unexpected response when adding the comment.');
  } catch (error) {
    if (!USE_MOCK_FALLBACK) {
      throw error;
    }
  }

  const nextComment = createMockComment(commentText);
  const updatedPosts = getMockPosts().map((post) => {
    if (post._id !== postId) {
      return post;
    }

    return {
      ...post,
      comments: [...(post.comments || []), nextComment],
    };
  });

  const nextPost = updatedPosts.find((post) => post._id === postId) || null;
  saveMockPosts(updatedPosts);
  return nextPost || null;
};

export const clearMockPosts = () => {
  safeRemove(AUTH_STORAGE_KEYS.mockPosts);
};

export {
  apiClient,
  extractPosts,
  getFriendlyErrorMessage,
  getMockPosts,
  getStoredUser,
  normalizePost,
  normalizePosts,
};
