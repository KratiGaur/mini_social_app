import { useEffect, useState } from 'react';

import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import { useAuth } from '../context/AuthContext';
import { commentPost, createPost, dislikePost, getPosts, likePost } from '../services/api';
import '../styles/feed.css';

const FeedPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadPosts = async () => {
      setLoading(true);
      setPageError('');

      try {
        const nextPosts = await getPosts();
        if (mounted) {
          setPosts(nextPosts);
        }
      } catch {
        if (mounted) {
          setPageError('Unable to load the feed right now.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadPosts();

    return () => {
      mounted = false;
    };
  }, []);

  const updatePostInState = (updatedPost) => {
    if (!updatedPost) {
      return;
    }

    setPosts((currentPosts) =>
      currentPosts.map((post) => (post._id === updatedPost._id ? updatedPost : post)),
    );
  };

  const handleCreatePost = async (payload) => {
    setPosting(true);
    setPageError('');

    try {
      const nextPost = await createPost(payload);
      if (nextPost) {
        setPosts((currentPosts) => [nextPost, ...currentPosts]);
      }
    } catch {
      setPageError('Your post could not be published.');
    } finally {
      setPosting(false);
    }
  };

  const handleLikePost = async (postId) => {
    setPageError('');

    try {
      const updatedPost = await likePost(postId);
      updatePostInState(updatedPost);
    } catch {
      setPageError('Unable to update likes right now.');
    }
  };

  const handleDislikePost = async (postId) => {
    setPageError('');

    try {
      const updatedPost = await dislikePost(postId);
      updatePostInState(updatedPost);
    } catch {
      setPageError('Unable to update dislikes right now.');
    }
  };

  const handleCommentPost = async (postId, text) => {
    setPageError('');

    try {
      const updatedPost = await commentPost(postId, { text });
      updatePostInState(updatedPost);
    } catch {
      setPageError('Unable to add a comment right now.');
    }
  };

  return (
    <div className="feed-page">
      <Navbar />

      <main className="feed-page__shell">
        <section className="feed-page__hero">
          <p className="feed-page__eyebrow">Public feed</p>
          <h1 className="feed-page__title">Share updates with the community</h1>
          <p className="feed-page__subtitle">
            Welcome back{user?.username ? `, ${user.username}` : ''}. Create a post, like updates, and join the conversation.
          </p>
        </section>

        <PostForm onSubmit={handleCreatePost} submitting={posting} />

        {pageError ? (
          <div className="card feed-state feed-state--error" role="alert">
            {pageError}
          </div>
        ) : null}

        {loading ? (
          <div className="card feed-state">Loading feed...</div>
        ) : null}

        {!loading && posts.length === 0 ? (
          <div className="card feed-state">No posts yet. Be the first to share something.</div>
        ) : null}

        <section className="feed-list" aria-label="Posts">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onLike={handleLikePost}
              onDislike={handleDislikePost}
              onComment={handleCommentPost}
              currentUserId={user?._id}
            />
          ))}
        </section>
      </main>
    </div>
  );
};

export default FeedPage;
