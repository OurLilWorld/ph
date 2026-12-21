import { useState } from 'react';
import './CreateWorldPage.css';

export default function JoinWorldPage({ onBack, onJoin }) {
  const [invitationCode, setInvitationCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleJoinWorld = (event) => {
    event.preventDefault();

    const enteredCode = invitationCode.trim().toUpperCase();

    if (!enteredCode) {
      setError('Please enter an invitation code.');
      return;
    }

    const savedCode = localStorage.getItem('olw-demo-invitation-code');

    if (!savedCode || enteredCode !== savedCode.toUpperCase()) {
      setError('This invitation code is invalid. Please check and try again.');
      setSuccess(false);
      return;
    }

    setError('');
    setSuccess(true);

    if (onJoin) {
      onJoin(enteredCode);
    }
  };

  return (
    <main className="create-world-page">
      <section className="create-world-panel">
        <img
          className="create-world-portal"
          src="/assets/icons/join-world-portal.png"
          alt="Magical portal to join Our Little World"
        />

        <p className="create-world-eyebrow">OUR LITTLE WORLD</p>

        <h1>Join a little world.</h1>

        <p className="create-world-description">
          Someone has saved you a place.
          Enter their invitation code to join their world.
        </p>

        <form onSubmit={handleJoinWorld}>
          <label className="create-world-field">
            <span>Invitation Code</span>
            <input
              type="text"
              value={invitationCode}
              onChange={(event) => {
                setInvitationCode(event.target.value);
                setError('');
                setSuccess(false);
              }}
              placeholder="Enter your invitation code"
              maxLength={40}
              autoComplete="off"
              required
            />
          </label>

          {error && (
            <p className="create-world-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="create-world-description" role="status">
              Invitation code recognized on this device.
              Account linking will be available once the backend is connected.
            </p>
          )}

          <button
            type="submit"
            className="create-world-submit"
            disabled={!invitationCode.trim()}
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
