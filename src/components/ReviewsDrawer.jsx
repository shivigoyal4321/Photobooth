import React, { useEffect, useState } from 'react';

const LOCAL_FALLBACK_KEY = 'photobooth-reviews-fallback';

function formatReviewDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return '';
  }
}

export default function ReviewsDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load reviews');
        return res.json();
      })
      .then((data) => {
        if (active && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {
        if (!active) return;
        try {
          const cached = JSON.parse(localStorage.getItem(LOCAL_FALLBACK_KEY) || '[]');
          if (Array.isArray(cached)) setReviews(cached);
        } catch {
          // ignore
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanMessage) {
      setError('Please enter both your name and your review.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, message: cleanMessage })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not post review.');
        return;
      }
      if (Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      } else if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
      }
      setName('');
      setMessage('');
    } catch {
      // Graceful fallback if opened on a static-only host without Express backend
      const fallbackReview = {
        id: `${Date.now()}`,
        name: cleanName.slice(0, 40),
        message: cleanMessage.slice(0, 240),
        createdAt: new Date().toISOString()
      };
      const next = [fallbackReview, ...reviews];
      setReviews(next);
      try {
        localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      setName('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="review-side-btn"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
      >
        Write Review
      </button>

      {isOpen && (
        <div
          className="review-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <aside className="review-drawer" aria-label="Website reviews">
            <div className="review-drawer-header">
              <h2 className="review-drawer-title">reviews</h2>
              <button
                type="button"
                className="review-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close reviews"
              >
                ×
              </button>
            </div>

            <form className="review-form" onSubmit={handleSubmit}>
              <input
                type="text"
                className="review-input"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="your name"
                aria-label="Your name"
              />
              <textarea
                className="review-textarea"
                rows={3}
                maxLength={240}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="write a cute review about the photobooth..."
                aria-label="Your review"
              />
              {error && <p className="review-error">{error}</p>}
              <button type="submit" className="review-submit-btn" disabled={submitting}>
                {submitting ? 'Posting...' : 'Post Review'}
              </button>
            </form>

            <div className="review-list" aria-live="polite">
              {loading ? (
                <p className="review-empty">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <p className="review-empty">No reviews yet — be the first to leave one!</p>
              ) : (
                reviews.map((item) => (
                  <article className="review-card" key={item.id}>
                    <div className="review-card-top">
                      <span className="review-author">{item.name}</span>
                      <span className="review-date">{formatReviewDate(item.createdAt)}</span>
                    </div>
                    <p className="review-text">{item.message}</p>
                  </article>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
