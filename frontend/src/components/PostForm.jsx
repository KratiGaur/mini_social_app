import { useRef, useState } from 'react';

const initialState = {
  text: '',
  imageUrl: '',
  imageName: '',
};

const PostForm = ({ onSubmit, submitting = false }) => {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const resetForm = () => {
    setFormData(initialState);
    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    setError('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setFormData((current) => ({
        ...current,
        imageUrl: '',
        imageName: '',
      }));
      setError('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((current) => ({
        ...current,
        imageUrl: typeof reader.result === 'string' ? reader.result : '',
        imageName: file.name,
      }));
      setError('');
    };

    reader.onerror = () => {
      setError('Could not read the selected image.');
      event.target.value = '';
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const text = formData.text.trim();
    const imageUrl = formData.imageUrl.trim();

    if (!text && !imageUrl) {
      setError('Add a message or choose an image before posting.');
      return;
    }

    try {
      await onSubmit({
        text,
        imageUrl,
      });

      resetForm();
    } catch {
      setError('Unable to publish your post right now.');
    }
  };

  return (
    <form className="card post-form" onSubmit={handleSubmit}>
      <div className="post-form__header">
        <div>
          <h2 className="section-heading">Create post</h2>
          <p className="text-muted post-form__hint">Share text, or pick an image from your device.</p>
        </div>
      </div>

      <label className="field" htmlFor="post-text">
        <span className="field__label">Text</span>
        <textarea
          id="post-text"
          className="textarea post-form__textarea"
          name="text"
          placeholder="What's happening?"
          value={formData.text}
          onChange={handleChange}
          rows="4"
        />
      </label>

      <label className="field" htmlFor="post-image">
        <span className="field__label">Image file</span>
        <input
          id="post-image"
          ref={fileInputRef}
          className="input post-form__file"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />
      </label>

      {formData.imageUrl ? (
        <div className="post-form__preview" aria-live="polite">
          <img className="post-form__preview-image" src={formData.imageUrl} alt="Selected upload preview" />
          <div className="post-form__preview-meta">
            <p className="post-form__preview-label">Selected file</p>
            <p className="text-muted post-form__preview-name">{formData.imageName || 'Image selected'}</p>
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="inline-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="post-form__actions">
        <p className="text-muted post-form__hint">
          Choose an image from your device. It will be sent as a preview-friendly data URL.
        </p>
        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
};

export default PostForm;
