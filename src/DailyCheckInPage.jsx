import { useState } from 'react';
import './DailyCheckInPage.css';

const caretakers = [
  { id: 'one', name: 'Caretaker One', role: 'World creator' },
  { id: 'two', name: 'Caretaker Two', role: 'World caretaker' },
];

function getTodayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function DailyCheckInPage({ onBack }) {
  const todayKey = getTodayKey();
  const storageKey = `olw-demo-checkin-${todayKey}`;

  const [checkedIn, setCheckedIn] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch {
      return [];
    }
  });

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleCheckIn = (caretakerId) => {
    if (checkedIn.includes(caretakerId)) return;

    const updated = [...checkedIn, caretakerId];

    setCheckedIn(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const bothCheckedIn = checkedIn.length === 2;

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
        {caretakers.map((caretaker) => {
          const completed = checkedIn.includes(caretaker.id);

          return (
            <article className="checkin-card" key={caretaker.id}>
              <div className="checkin-avatar">♡</div>

              <div className="checkin-info">
                <strong>{caretaker.name}</strong>
                <small>{caretaker.role}</small>
              </div>

              <button
                className="checkin-status"
                disabled={completed}
                onClick={() => handleCheckIn(caretaker.id)}
              >
                {completed ? '✓ Checked in' : 'Check in'}
              </button>
            </article>
          );
        })}
      </section>

      <p className="checkin-note">
        {bothCheckedIn
          ? "Both caretakers have checked in today. ♡"
          : 'Both caretakers need to check in today.'}
      </p>
    </main>
  );
}
