
import { useState } from 'react';
import './CreateWorldPage.css';

export default function CreateWorldPage({ onBack, onCreate }) {
  const [worldName, setWorldName] = useState(() => {
  return localStorage.getItem('olw-draft-world-name') || '';
});
  const [error, setError] = useState('');

  const handleCreateWorld = (event) => {
    event.preventDefault();

    const trimmedName = worldName.trim();

    if (!trimmedName) {
      setError('Please enter a name for your world.');
      return;
    }

    setError('');

    localStorage.setItem('olw-draft-world-name', trimmedName);

if (onCreate) {
  onCreate(trimmedName);
}
  };

  return (
    <main className="create-world-page">

      <section className="create-world-panel">

  <img
    className="create-world-portal"
    src="/assets/icons/create-world-portal.png"
    alt="Magical portal to Our Little World"
  />

  <p className="create-world-eyebrow">OUR LITTLE WORLD</p>

        <h1>Create your little world.</h1>

        <p className="create-world-description">
          Every little world begins with a name.
          What would you like to call yours?
        </p>

        <form onSubmit={handleCreateWorld}>
          <label className="create-world-field">
            <span>World Name</span>
            <input
              type="text"
              value={worldName}
              onChange={(event) => {
  setWorldName(event.target.value);
  localStorage.setItem('olw-draft-world-name', event.target.value);
  setError('');
}}
              placeholder="Give your world a name"
              maxLength={40}
              required
            />
          </label>

          {error && (
            <p className="create-world-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="create-world-submit"
            disabled={!worldName.trim()}
          >
            Continue
            <span>✦</span>
          </button>

          <button
            type="button"
            className="create-world-back"
            onClick={onBack}
          >
            Back
          </button>
        </form>
      </section>
    </main>
  );
}
