import { useState } from 'react';
import './ChooseWishPage.css';

const questions = [
  {
    question: 'What would your little one enjoy discovering?',
    a: 'A magical garden full of flowers',
    b: 'A mysterious forest full of secrets',
  },
  {
    question: 'How might your little one spend a quiet afternoon?',
    a: 'Cuddling up with a favorite person',
    b: 'Exploring something new',
  },
  {
    question: 'What kind of little adventure sounds best?',
    a: 'A peaceful walk beneath the stars',
    b: 'A playful journey across the clouds',
  },
  {
    question: 'What would make your little one happiest?',
    a: 'Making something creative',
    b: 'Solving a curious little mystery',
  },
  {
    question: 'How might your little one greet a new friend?',
    a: 'With a warm and gentle hello',
    b: 'With an excited question',
  },
  {
    question: 'Which place might your little one dream about?',
    a: 'A cozy cottage beside a lake',
    b: 'A floating island in the sky',
  },
  {
    question: 'What would your little one treasure most?',
    a: 'A collection of meaningful memories',
    b: 'A collection of wonderful discoveries',
  },
  {
    question: 'When facing something unfamiliar, what might your little one do?',
    a: 'Take a little time to observe',
    b: 'Jump in and explore',
  },
  {
    question: 'Which little moment sounds more special?',
    a: 'Sharing a quiet moment together',
    b: 'Laughing through a silly adventure',
  },
  {
    question: 'What would your little one love to learn?',
    a: 'How to understand others better',
    b: 'How the world works',
  },
];

const caretakerList = [
  { id: 'one', name: 'Caretaker One' },
  { id: 'two', name: 'Caretaker Two' },
];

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
  let startDate = localStorage.getItem('olw-demo-hatching-start-date');

  if (!startDate) {
    startDate = today;
    localStorage.setItem('olw-demo-hatching-start-date', startDate);
  }

  const start = new Date(`${startDate}T00:00:00`);
  const current = new Date(`${today}T00:00:00`);
  const difference = Math.floor(
    (current - start) / (1000 * 60 * 60 * 24)
  );

  return Math.min(Math.max(difference + 1, 1), 3);
}

export default function ChooseWishPage({ onBack }) {
  const journeyDay = getJourneyDay();
  const firstQuestionIndex = (journeyDay - 1) * 2;
  const storageKey = `olw-demo-wish-day-${journeyDay}`;

  const [activeCaretaker, setActiveCaretaker] = useState('one');

  const [answers, setAnswers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {
        one: {},
        two: {},
      };
    } catch {
      return { one: {}, two: {} };
    }
  });

  const handleAnswer = (questionIndex, answer) => {
    const updated = {
      ...answers,
      [activeCaretaker]: {
        ...answers[activeCaretaker],
        [questionIndex]: answer,
      },
    };

    setAnswers(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const caretakerAnswers = answers[activeCaretaker] || {};
  const completedQuestions = [0, 1].filter(
    (index) => caretakerAnswers[firstQuestionIndex + index]
  ).length;

  const bothCompleted = caretakerList.every((caretaker) =>
    [0, 1].every(
      (index) =>
        answers[caretaker.id]?.[firstQuestionIndex + index]
    )
  );

  return (
    <main className="wish-page">
      <button className="wish-back" onClick={onBack}>
        ← Back to Hatching Journey
      </button>

      <header className="wish-heading">
        <span>✦ A LITTLE PIECE OF PERSONALITY ✦</span>
        <h2>Choose a Wish</h2>
        <p>
          Little choices help us discover the kind of companion
          who is waiting inside your egg.
        </p>
        <strong>Journey Day {journeyDay} of 3</strong>
      </header>

      <section className="wish-caretakers">
        {caretakerList.map((caretaker) => {
          const selected = activeCaretaker === caretaker.id;
          const answered = [0, 1].every(
            (index) =>
              answers[caretaker.id]?.[firstQuestionIndex + index]
          );

          return (
            <button
              key={caretaker.id}
              className={`wish-caretaker ${
                selected ? 'active' : ''
              }`}
              onClick={() => setActiveCaretaker(caretaker.id)}
            >
              <span>{caretaker.id === 'one' ? '♡' : '✿'}</span>
              <strong>{caretaker.name}</strong>
              <small>{answered ? '✓ Completed' : 'Not finished'}</small>
            </button>
          );
        })}
      </section>

      <section className="wish-question-list">
        {[0, 1].map((index) => {
          const questionIndex = firstQuestionIndex + index;
          const item = questions[questionIndex];
          const selectedAnswer = caretakerAnswers[questionIndex];

          return (
            <article className="wish-question-card" key={questionIndex}>
              <span className="wish-question-number">
                QUESTION {index + 1} OF 2
              </span>

              <h3>{item.question}</h3>

              <button
                className={`wish-answer ${
                  selectedAnswer === 'A' ? 'selected' : ''
                }`}
                onClick={() => handleAnswer(questionIndex, 'A')}
              >
                <span>A</span>
                {item.a}
                {selectedAnswer === 'A' && <strong>✓</strong>}
              </button>

              <button
                className={`wish-answer ${
                  selectedAnswer === 'B' ? 'selected' : ''
                }`}
                onClick={() => handleAnswer(questionIndex, 'B')}
              >
                <span>B</span>
                {item.b}
                {selectedAnswer === 'B' && <strong>✓</strong>}
              </button>
            </article>
          );
        })}
      </section>

      <p className="wish-progress">
        {completedQuestions} of 2 questions answered by{' '}
        {caretakerList.find((item) => item.id === activeCaretaker).name}.
      </p>

      <div className={`wish-completion ${bothCompleted ? 'complete' : ''}`}>
        {bothCompleted
          ? '♡ Both caretakers have shared their wishes today!'
          : 'Both caretakers must answer both questions to complete this activity.'}
      </div>
    </main>
  );
}
