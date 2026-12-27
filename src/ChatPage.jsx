
import { useState, useRef, useEffect } from 'react';
import './ChatPage.css';

export default function ChatPage({
  isHatched = false,
  selectedEgg = '',
  onBack,
}) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'Caretaker 1',
      type: 'caretaker',
      text: 'Good morning, little world! ♡',
      time: '9:30 AM',
    },
    {
      id: 2,
      sender: 'Caretaker 2',
      type: 'caretaker',
      text: 'I wonder what our little one is dreaming about.',
      time: '9:31 AM',
    },
  ]);

  const messagesEndRef = useRef(null);

  const eggImages = {
    Sweetheart: '/assets/egg/sweetheart-egg.webp',
    Dreamy: '/assets/egg/dreamy-egg.webp',
    'Royal Blossom': '/assets/egg/royal-blossom-egg.webp',
  };

  const selectedEggImage = eggImages[selectedEgg];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages]);

  const sendMessage = (event) => {
    event.preventDefault();

    const trimmed = message.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        sender: 'You',
        type: 'you',
        text: trimmed,
        time: new Date().toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        }),
      },
    ]);

    setMessage('');
  };

  return (
    <main className="chat-page">
            <header className="chat-header">
        <button
          className="chat-back-button"
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
        >
          ←
        </button>

        <div>
      <button
          className="chat-info-button"
          type="button"
          aria-label="World information"
        >
          <span>ⓘ</span>
        </button>
      </header>

      <section className="chat-world-info">
        <div className="chat-info-item">
          <span>✦</span>
          <div>
            <small>WORLD DAY</small>
            <strong>Day 1</strong>
          </div>
        </div>

        <div className="chat-info-divider" />

        <div className="chat-info-item">
          <span>♡</span>
          <div>
            <small>SHARED STREAK</small>
            <strong>0 days</strong>
          </div>
        </div>

        <div className="chat-info-divider" />

        <div className="chat-info-item">
          <span>☁</span>
          <div>
            <small>CARETAKERS</small>
            <strong>2 members</strong>
          </div>
        </div>
      </section>

      <section className="chat-pet-scene">
        <div className="chat-scene-sparkle sparkle-one">✧</div>
        <div className="chat-scene-sparkle sparkle-two">✦</div>
        <div className="chat-scene-sparkle sparkle-three">✧</div>

        <div className="chat-pet-caption">
          <span>✦ A LITTLE LIFE TOGETHER ✦</span>
        </div>

        <div className={`chat-pet-display ${isHatched ? 'hatched' : 'unhatched'}`}>
          {isHatched ? (
            <div
              className="chat-pet-placeholder"
              role="img"
              aria-label="Bunbun"
            >
              🐰
            </div>
          ) : selectedEggImage ? (
            <img
              className="chat-egg-image"
              src={selectedEggImage}
              alt={`${selectedEgg} egg`}
              draggable="false"
            />
          ) : (
            <span className="chat-egg-empty">
              No egg selected
            </span>
          )}
        </div>

        <div className="chat-pet-status">
          {isHatched
            ? 'Bunbun is here with you ♡'
            : 'Something little is waiting to hatch...'}
        </div>
      </section>

      <section className="chat-conversation">
        <div className="chat-date-divider">
          <span>Today</span>
        </div>

        {messages.map((item) => (
          <article
            key={item.id}
            className={`chat-message ${item.type}`}
          >
            <div className="chat-message-avatar">
              {item.type === 'you' ? '♡' : '☁'}
            </div>

            <div className="chat-message-content">
              <div className="chat-message-meta">
                <strong>{item.sender}</strong>
                <time>{item.time}</time>
              </div>

              <div className="chat-message-bubble">
                {item.text}
              </div>
            </div>
          </article>
        ))}

        <div ref={messagesEndRef} />
      </section>

      <form className="chat-composer" onSubmit={sendMessage}>
        <button
          type="button"
          className="chat-composer-icon"
          aria-label="Add heart"
          onClick={() => setMessage((current) => current + ' ♡')}
        >
          ♡
        </button>

        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Write something sweet..."
          aria-label="Write a message"
        />

        <button
          type="submit"
          className="chat-send-button"
          disabled={!message.trim()}
          aria-label="Send message"
        >
          ➤
        </button>
      </form>

      <p className="chat-prototype-note">
        Your shared conversation starts here ♡
      </p>
    </main>
  );
}
