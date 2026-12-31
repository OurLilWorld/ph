import { useState } from 'react';
import './CreateWorldPage.css';

export default function InvitationCodePage({
  worldName,
  inviteCode,
  onBack,
  onContinue,
}) {
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
    } catch {
      setCopied(false);
      setError('Could not copy the code. Please copy it manually.');
    }
  };

  const handleCheckStatus = async () => {
    setChecking(true);
    setError('');

    try {
      const { data, error: sessionError } = await (
        await import('./auth')
      ).auth.getSession();

      if (sessionError) throw sessionError;

      const token = data?.session?.token;

      if (!token) {
        throw new Error('Your session expired. Please log in again.');
      }

      const response = await fetch('/api/world', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not check world status.');
      }

      if (Number(result.world?.caretaker_count) >= 2) {
        onContinue();
      } else {
        setError('Your second caretaker has not joined yet.');
      }
    } catch (err) {
      setError(err.message || 'Could not check invitation status.');
    } finally {
      setChecking(false);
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

        <h1>Your world is ready.</h1>

        <p className="create-world-description">
          <strong>{worldName || 'Your little world'}</strong>
          {' '}is waiting for its second caretaker.
          Share this invitation code with them.
        </p>

        <div className="create-world-code">
          <span>{inviteCode || 'Loading code...'}</span>
        </div>

        <button
          type="button"
          className="create-world-submit"
          onClick={handleCopy}
          disabled={!inviteCode}
        >
          {copied ? 'Copied!' : 'Copy Invitation Code'}
          <span>✦</span>
        </button>

        <p className="create-world-description">
          Your second caretaker can enter this code
          on the Join a World page.
        </p>

        <p className="create-world-description">
          Waiting for your second caretaker to join...
        </p>

        {error && (
          <p className="create-world-error" role="status">
            {error}
          </p>
        )}

        <button
          type="button"
          className="create-world-submit"
          onClick={handleCheckStatus}
          disabled={checking}
        >
          {checking ? 'Checking...' : 'Check Invitation Status'}
          <span>✦</span>
        </button>

        <button
          type="button"
          className="create-world-back"
          onClick={onBack}
        >
          Back to World Name
        </button>
      </section>
    </main>
  );
}
