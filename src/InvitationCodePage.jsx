
import { useState } from 'react';
import './CreateWorldPage.css';

export default function InvitationCodePage({
  worldName,
  onBack,
  onContinue,
}) {
const [copied, setCopied] = useState(false);

  const [invitationCode] = useState(() => {
    const savedCode = localStorage.getItem('olw-demo-invitation-code');

    if (savedCode) return savedCode;

    const newCode = 'OLW-' + Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();

    localStorage.setItem('olw-demo-invitation-code', newCode);
    return newCode;
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invitationCode);
      setCopied(true);
    } catch {
      setCopied(false);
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

        <p className="create-world-eyebrow">
          OUR LITTLE WORLD
        </p>

        <h1>Your world is ready.</h1>

        <p className="create-world-description">
          <strong>{worldName || 'Your little world'}</strong>
          {' '}is waiting for its second caretaker.
          Share this invitation code with them.
        </p>

        <div className="create-world-code">
          <span>{invitationCode}</span>
        </div>

        <button
  type="button"
  className="create-world-submit"
  onClick={handleCopy}
>
  {copied ? 'Copied!' : 'Copy Invitation Code'}
  <span>✦</span>
</button>

<p className="create-world-description">
  Your second caretaker can use this code
  on the Join a World page.
</p>

<button
  type="button"
  className="create-world-submit"
  onClick={onContinue}
>
  Continue to Species Selection
  <span>✦</span>
</button>

<button
  type="button"
  className="create-world-back"
  onClick={onBack}
>
  Back to World Name
</button>

        <p className="create-world-description">
          Demo invitation code — real invitations
          will be connected to the backend later.
        </p>

      </section>
    </main>
  );
}
