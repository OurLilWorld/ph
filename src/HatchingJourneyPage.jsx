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
    icon: 'discovery',
    title: 'Egg Discovery',
    detail: 'Discover something about your little egg',
  },
];

const eggImages = {
  Sweetheart: 'sweetheart-egg.webp',
  Dreamy: 'dreamy-egg.webp',
  'Royal Blossom': 'royal-blossom-egg.webp',
};

function getTodayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getDailyCheckInStatus() {
  try {
    const key = `olw-demo-checkin-${getTodayKey()}`;
    const checkedIn = JSON.parse(localStorage.getItem(key)) || [];

    return checkedIn.includes('one') && checkedIn.includes('two');
  } catch {
    return false;
  }
}

export default function HatchingJourneyPage({
  selectedEgg,
  onNavigate,
  onOpenCheckIn,
}) {
  const eggImage =
    eggImages[selectedEgg] || eggImages['Royal Blossom'];

  const dailyCheckInComplete = getDailyCheckInStatus();
  const completedCount = dailyCheckInComplete ? 1 : 0;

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
          {activities.map((activity) => (
            <button
              className="hatching-activity"
              key={activity.title}
              type="button"
              onClick={
                activity.title === 'Daily Check-in'
                  ? onOpenCheckIn
                  : undefined
              }
            >
              <span className="hatching-activity-icon">
                {activity.icon === 'calendar'
                  ? '▦'
                  : activity.icon === 'wish'
                    ? '☆'
                    : '✧'}
              </span>

              <span className="hatching-activity-copy">
                <strong>{activity.title}</strong>
                <small>{activity.detail}</small>
              </span>

              <span className="hatching-arrow">
                {activity.title === 'Daily Check-in' &&
                dailyCheckInComplete
                  ? '✓'
                  : '›'}
              </span>
            </button>
          ))}
        </div>
      </section>

      <button className="hatching-begin">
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
