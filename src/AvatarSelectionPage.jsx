
import { useState } from 'react';
import './AvatarSelectionPage.css';

const avatars = Array.from({ length: 10 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');

  return {
    id: `avatar-${number}`,
    src: `/assets/avatar/avatar-${number}.webp`,
  };
});

export default function AvatarSelectionPage({ onContinue }) {
  const [selectedAvatar, setSelectedAvatar] = useState('');

  return (
    <main className="avatar-selection-page">
      <section className="avatar-selection-panel">
        <span className="avatar-selection-eyebrow">
          ONE LITTLE DETAIL
        </span>

        <h1>Choose your avatar</h1>

        <p>
          Pick the little picture that will represent you
          in Our Little World.
        </p>

        <div className="avatar-selection-grid">
          {avatars.map((avatar) => (
            <button
              key={avatar.id}
              type="button"
              className={`avatar-option ${
                selectedAvatar === avatar.id ? 'selected' : ''
              }`}
              onClick={() => setSelectedAvatar(avatar.id)}
              aria-label={`Select avatar ${avatar.id}`}
              aria-pressed={selectedAvatar === avatar.id}
            >
              <img src={avatar.src} alt="" />
              {selectedAvatar === avatar.id && (
                <span className="avatar-selected-check">✓</span>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="avatar-continue"
          disabled={!selectedAvatar}
          onClick={() => onContinue?.(selectedAvatar)}
        >
          Continue <span>✦</span>
        </button>

        <small className="avatar-selection-note">
          You can change your avatar later in Settings.
        </small>
      </section>
    </main>
  );
}
