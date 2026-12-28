import { useState, useRef, useEffect } from 'react';
import './ChatPage.css';

function getTodayKey() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function getMessagesForToday() {
  try {
    const saved = localStorage.getItem(
      `olw-demo-chat-together-${getTodayKey()}`
    );

    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ChatPage({
  isHatched = false,
  selectedEgg = '',
  onBack,
}) {
  const [message, setMessage] = useState('');
  const [activeCaretaker, setActiveCaretaker] = useState('one');
  const [messages, setMessages] = useState(getMessagesForToday);

  const messagesEndRef = useRef(null);

  const eggImages = {
    Sweetheart: '/assets/egg/sweetheart-egg.webp',
    Dreamy: '/assets/egg/dreamy-egg.webp',
    'Royal Blossom': '/assets/egg/royal-blossom-egg.webp',
  };

  const selectedEggImage = eggImages[selectedEgg];

  const todayMessages = messages.filter(
    (item) => !item.dateKey || item.dateKey === getTodayKey()
  );

  const caretakerCounts = {
    one: todayMessages.filter(
      (item) => item.caretaker === 'one'
    ).length,
    two: todayMessages.filter(
      (item) => item.caretaker === 'two'
    ).length,
  };

  const completed =
    caretakerCounts.one >= 2 &&
    caretakerCounts.two >= 2;

  const totalCount =
    Math.min(caretakerCounts.one, 2) +
    Math.min(caretakerCounts.two, 2);

  useEffect(() => {
    const conversation = messagesEndRef.current?.parentElement;

    conversation?.scrollTo({
      top: conversation.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  useEffect(() => {
    const today = getTodayKey();
    const todayOnly = messages.filter(
      (item) => !item.dateKey || item.dateKey === today
    );

    localStorage.setItem(
      `olw-demo-chat-together-${today}`,
      JSON.stringify(todayOnly)
    );
  }, [messages]);

  const sendMessage = (event) => {
    event.preventDefault();

    const trimmed = message.trim();
    if (!trimmed) return;

    const now = new Date();
    const today = getTodayKey();

    setMessages((current) => {
      const todayOnly = current.filter(
        (item) => !item.dateKey || item.dateKey === today
      );

      return [
        ...todayOnly,
        {
          id: `${now.getTime()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          caretaker: activeCaretaker,
          sender:
            activeCaretaker === 'one'
              ? 'Caretaker 1'
              : 'Caretaker 2',
          text: trimmed,
          dateKey: today,
          time: now.toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
          }),
        },
      ];
    });

    setMessage('');
  };

  return (
    <main className="chat-page">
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

        <div
          className={`chat-pet-display ${
            isHatched ? 'hatched' : 'unhatched'
          }`}
        >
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

      {/* CHAT TOGETHER */}
      <section
        className="chat-together-panel"
        aria-label="Chat Together progress"
      >
        <div className="chat-caretaker-switch">
          <button
            type="button"
            className={
              activeCaretaker === 'one' ? 'active' : ''
            }
            aria-pressed={activeCaretaker === 'one'}
            onClick={() => setActiveCaretaker('one')}
          >
            Caretaker 1
            <span>{caretakerCounts.one}/2</span>
          </button>

          <button
            type="button"
            className={
              activeCaretaker === 'two' ? 'active' : ''
            }
            aria-pressed={activeCaretaker === 'two'}
            onClick={() => setActiveCaretaker('two')}
          >
            Caretaker 2
            <span>{caretakerCounts.two}/2</span>
          </button>
        </div>

        <div className="chat-together-progress">
          <div className="chat-together-copy">
            <strong>Chat Together</strong>

            <span>
              {completed
                ? 'Completed for today ✓'
                : `${totalCount}/4 messages today`}
            </span>
          </div>

          <div className="chat-together-track">
            <span
              style={{
                width: `${(totalCount / 4) * 100}%`,
              }}
            />
          </div>

          <small>
            Each caretaker needs to send at least 2 messages.
          </small>
        </div>
      </section>

      {/* CONVERSATION */}
      <section className="chat-conversation">
        <div className="chat-date-divider">
          <span>Today</span>
        </div>

        {todayMessages.map((item) => (
          <article
            key={item.id}
            className={`chat-message caretaker-${item.caretaker}`}
          >
            <div className="chat-message-avatar">
              {item.caretaker === 'one' ? '♡' : '✿'}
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

      {/* MESSAGE COMPOSER */}
      <form
        className="chat-composer"
        onSubmit={sendMessage}
      >
        <button
          type="button"
          className="chat-composer-icon"
          aria-label="Add heart"
          onClick={() =>
            setMessage((current) => current + ' ♡')
          }
        >
          ♡
        </button>

        <input
          type="text"
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          placeholder={`Message as Caretaker ${
            activeCaretaker === 'one' ? '1' : '2'
          }...`}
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
