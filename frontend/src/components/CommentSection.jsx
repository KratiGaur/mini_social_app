import { useState } from 'react';

const CommentSection = ({ comments = [], onAddComment, submitting = false }) => {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setError('Write a comment before submitting.');
      return;
    }

    try {
      await onAddComment(trimmedComment);
      setComment('');
      setError('');
    } catch {
      setError('Unable to add your comment right now.');
    }
  };

  return (
    <section className="comment-section">
      <h4 className="comment-section__title">Comments</h4>

      {comments.length > 0 ? (
        <ul className="comment-section__list">
          {comments.map((commentItem) => {
            const author = commentItem.username || 'User';
            const avatarLetter = author.trim().charAt(0).toUpperCase() || 'U';

            return (
              <li key={commentItem._id} className="comment-section__item">
                <span className="comment-section__avatar" aria-hidden="true">
                  {avatarLetter}
                </span>
                <div className="comment-section__bubble">
                  <p className="comment-section__name">{author}</p>
                  <p className="comment-section__text">{commentItem.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted">No comments yet. Start the conversation.</p>
      )}

      <form className="comment-section__form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="comment-input">
          Add a comment
        </label>
        <input
          id="comment-input"
          className="input comment-section__input"
          type="text"
          placeholder="Write a comment..."
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            setError('');
          }}
        />
        <button type="submit" className="button button-secondary comment-section__button" disabled={submitting}>
          {submitting ? '...' : 'Send'}
        </button>
      </form>

      {error ? (
        <p className="inline-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
};

export default CommentSection;

