import CommentSection from './CommentSection';
import '../styles/postcard.css';

const PostCard = ({ post, onLike, onDislike, onComment, currentUserId }) => {
  const author = post.username || 'User';
  const avatarLetter = author.trim().charAt(0).toUpperCase() || 'U';
  const commentCount = Array.isArray(post.comments) ? post.comments.length : 0;

  const userHasLiked = currentUserId && post.likedBy?.some((id) => String(id) === String(currentUserId));
  const userHasDisliked = currentUserId && post.dislikedBy?.some((id) => String(id) === String(currentUserId));

  return (
    <article className="card post-card">
      <header className="post-card__header">
        <span className="post-card__avatar" aria-hidden="true">
          {avatarLetter}
        </span>
        <div className="post-card__identity">
          <h3 className="post-card__username">{author}</h3>
          <p className="text-muted post-card__meta">Public post</p>
        </div>
      </header>

      {post.text ? <p className="post-card__text">{post.text}</p> : null}

      {post.imageUrl ? (
        <div className="post-card__media">
          <img className="post-card__image" src={post.imageUrl} alt={`${author}'s post`} loading="lazy" />
        </div>
      ) : null}

      <div className="post-card__actions">
        <div className="post-card__reaction-group">
          <button
            type="button"
            className={`button button-secondary post-card__reaction post-card__like ${userHasLiked ? 'post-card__reaction--active' : ''}`}
            onClick={() => onLike(post._id)}
            title={userHasLiked ? 'Remove like' : 'Like this post'}
            aria-pressed={Boolean(userHasLiked)}
          >
            Like <span className="post-card__count">{post.likes || 0}</span>
          </button>
          <button
            type="button"
            className={`button button-secondary post-card__reaction post-card__dislike ${userHasDisliked ? 'post-card__reaction--active' : ''}`}
            onClick={() => onDislike(post._id)}
            title={userHasDisliked ? 'Remove dislike' : 'Dislike this post'}
            aria-pressed={Boolean(userHasDisliked)}
          >
            Dislike <span className="post-card__count post-card__count--danger">{post.dislikes || 0}</span>
          </button>
        </div>
        <span className="post-card__stat">
          {commentCount} comment{commentCount === 1 ? '' : 's'}
        </span>
      </div>

      <CommentSection comments={post.comments || []} onAddComment={(commentText) => onComment(post._id, commentText)} />
    </article>
  );
};

export default PostCard;
