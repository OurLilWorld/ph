import './DailyCheckInPage.css';

export default function DailyCheckInPage({ onBack }) {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const caretakers = [
    { name: 'Caretaker One', role: 'World creator' },
    { name: 'Caretaker Two', role: 'World caretaker' },
  ];

  return (
    <main className="checkin-page">
      <button className="checkin-back" onClick={onBack}>
        ← Back to Hatching Journey
      </button>

      <section className="checkin-heading">
        <span>✦ A MOMENT TOGETHER ✦</span>
        <h2>A Little Hello</h2>
        <p>Every little day begins with showing up for each other.</p>
        <strong>{today}</strong>
      </section>

      <section className="checkin-cards">
        {caretakers.map((caretaker) => (
          <article className="checkin-card" key={caretaker.name}>
            <div className="checkin-avatar">♡</div>
            <div className="checkin-info">
              <strong>{caretaker.name}</strong>
              <small>{caretaker.role}</small>
            </div>
            <span className="checkin-status">Pending</span>
          </article>
        ))}
      </section>

      <p className="checkin-note">
        Both caretakers need to check in today.
      </p>
    </main>
  );
}
