import './HatchingJourneyPage.css';

const activities = [
  {
    icon: 'calendar',
    title: 'Daily Check-in',
    detail: 'Both caretakers check in today',
  },
  {
    icon: 'wish',
    title: 'Choose a Wish',
    detail: "Answer today's two personality questions",
  },
  {
    icon: 'chat',
    title: 'Chat Together',
    detail: 'Each caretaker sends at least two messages',
  },
];

const eggImages = {
  Sweetheart: 'sweetheart-egg.webp',
  Dreamy: 'dreamy-egg.webp',
  'Royal Blossom': 'royal-blossom-egg.webp',
};

function getTodayKey() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function getJourneyDay() {
  const today = getTodayKey();

  const startDate =
    localStorage.getItem('olw-demo-hatching-start-date') ||
    today;

  const start = new Date(`${startDate}T00:00:00`);
  const current = new Date(`${today}T00:00:00`);

  const difference = Math.floor(
    (current - start) / (1000 * 60 * 60 * 24)
  );

  return Math.min(Math.max(difference + 1, 1), 3);
}

function getDailyCheckInStatus() {
  try {
    const key = `olw-demo-checkin-${getTodayKey()}`;
    const checkedIn =
      JSON.parse(localStorage.getItem(key)) || [];

    return (
      checkedIn.includes('one') &&
      checkedIn.includes('two')
    );
  } catch {
    return false;
  }
}

function getWishStatus() {
  try {
    const day = getJourneyDay();
    const key = `olw-demo-wish-day-${day}`;

    const answers =
      JSON.parse(localStorage.getItem(key)) || {};

    return ['one', 'two'].every((caretaker) =>
      [0, 1].every(
        (index) =>
          answers[caretaker]?.[(day - 1) * 2 + index]
      )
    );
  } catch {
    return false;
  }
}

function getChatTogetherStatus() {
  try {
    const key = `olw-demo-chat-together-${getTodayKey()}`;

    const messages =
      JSON.parse(localStorage.getItem(key)) || [];

    const caretakerOneCount = messages.filter(
      (item) => item.caretaker === 'one'
    ).length;

    const caretakerTwoCount = messages.filter(
      (item) => item.caretaker === 'two'
    ).length;

    return (
      caretakerOneCount >= 2 &&
      caretakerTwoCount >= 2
    );
  } catch {
    return false;
  }
}

export default function HatchingJourneyPage({
  selectedEgg,
  onNavigate,
  onOpenCheckIn,
  onOpenChooseWish,
}) {
  const eggImage =
    eggImages[selectedEgg] || eggImages['Royal Blossom'];

  const dailyCheckInComplete =
    getDailyCheckInStatus();

  const wishComplete =
    getWishStatus();

  const chatTogetherComplete =
    getChatTogetherStatus();

  const completedCount =
    Number(dailyCheckInComplete) +
    Number(wishComplete) +
    Number(chatTogetherComplete);

  const startJourney = () => {
    if (!localStorage.getItem('olw-demo-hatching-start-date')) {
      localStorage.setItem(
        'olw-demo-hatching-start-date',
        getTodayKey()
      );
    }
  };

  return (
    <main className="hatching-journey-page">
      <div className="hatching-progress">
        {['World', 'Invite', 'Species', 'Egg', 'Hatching'].map(
          (step, index) => (
            <div
              key={step}
              className={`hatching-step ${
                index === 4 ? 'current' : 'complete'
              }`}
            >
              <span>{index === 4 ? '★' : '✓'}</span>
              <strong>{step}</strong>
            </div>
          )
        )}
      </div>

      <section className="hatching-hero">
        <h2>Your little adventure begins ✨</h2>

        <p>
          Three days together until your egg is ready to hatch.
        </p>

        <div className="hatching-egg">
          <div className="hatching-rays" />

          <img
            src={`/assets/egg/${eggImage}`}
            alt="Your selected egg"
          />
        </div>
      </section>

      <section className="hatching-activities">
        <header className="hatching-activities-header">
          <h3>✦ Today's shared activities</h3>

          <span>{completedCount} of 3 completed</span>
        </header>

        <div className="hatching-activity-list">
          {activities.map((activity) => {
            const completed =
              activity.title === 'Daily Check-in'
                ? dailyCheckInComplete
                : activity.title === 'Choose a Wish'
                  ? wishComplete
                  : chatTogetherComplete;

            const handleActivityClick =
              activity.title === 'Daily Check-in'
                ? onOpenCheckIn
                : activity.title === 'Choose a Wish'
                  ? onOpenChooseWish
                  : () => onNavigate('Chat');

            return (
              <button
                className={`hatching-activity ${
                  completed ? 'completed' : ''
                }`}
                key={activity.title}
                type="button"
                onClick={handleActivityClick}
              >
                <span className="hatching-activity-icon">
                  {activity.icon === 'calendar'
                    ? '▦'
                    : activity.icon === 'wish'
                      ? '☆'
                      : '♡'}
                </span>

                <span className="hatching-activity-copy">
                  <strong>{activity.title}</strong>
                  <small>{activity.detail}</small>
                </span>

                <span className="hatching-arrow">
                  {completed ? '✓' : '›'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <button
        className="hatching-begin"
        onClick={startJourney}
      >
        Start Our Journey <span>➜</span>
      </button>

      <section className="hatching-quick-links">
        <button onClick={() => onNavigate('Chat')}>
          <img src="/assets/icons/chat.png" alt="" />
          <strong>Chat</strong>
        </button>

        <button onClick={() => onNavigate('Play')}>
          <img src="/assets/icons/play.png" alt="" />
          <strong>Play</strong>
        </button>

        <button onClick={() => onNavigate('Memories')}>
          <img src="/assets/icons/memories.png" alt="" />
          <strong>Memories</strong>
        </button>
      </section>
    </main>
  );
}
