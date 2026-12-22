
import { useState } from 'react';
import './EggSelectionPage.css';

const eggList = [
  {
    name: 'Sweetheart',
    image: 'sweetheart-egg.webp',
    color: '#f49ab8',
    glow: 'rgba(244, 154, 184, 0.65)',
  },
  {
    name: 'Dreamy',
    image: 'dreamy-egg.webp',
    color: '#a99be8',
    glow: 'rgba(169, 155, 232, 0.65)',
  },
  {
    name: 'Royal Blossom',
    image: 'royal-blossom-egg.webp',
    color: '#d9b66e',
    glow: 'rgba(217, 182, 110, 0.7)',
  },
];

export default function EggSelectionPage({ onContinue }) {
  const [selectedEgg, setSelectedEgg] = useState('');

  const selected = eggList.find(
    (egg) => egg.name === selectedEgg
  );

  const handleContinue = () => {
    if (!selectedEgg) return;
    if (onContinue) onContinue(selectedEgg);
  };

  return (
    <main className="egg-selection-page">
      <header className="egg-header">
        <h1>Our Little World</h1>

        <div className="egg-selection-progress">
          <div className="egg-progress-step completed">
            <span>01</span>
            <p>Species</p>
          </div>

          <div className="egg-progress-line active" />

          <div className="egg-progress-step active">
            <span>02</span>
            <p>Egg</p>
          </div>
        </div>
      </header>

      <section className="egg-content">
        <div className="egg-heading">
          <span className="egg-eyebrow">
            SOMETHING MAGICAL AWAITS
          </span>

          <h2>Choose Your Egg</h2>

          <p>A little beginning, waiting to be discovered.</p>
        </div>

        <div className="egg-showcase">
          {selected ? (
            <div
              className="egg-sunburst"
              style={{
                '--egg-color': selected.color,
                '--egg-glow': selected.glow,
              }}
            >
              <div className="egg-aura" />

              <div className="egg-rays" />

              <div className="egg-sparkle sparkle-one">✦</div>
              <div className="egg-sparkle sparkle-two">✧</div>
              <div className="egg-sparkle sparkle-three">✦</div>
              <div className="egg-sparkle sparkle-four">✧</div>

              <img
                className="egg-showcase-image"
                src={`/assets/egg/${selected.image}`}
                alt={`${selected.name} egg`}
                draggable="false"
              />
            </div>
          ) : (
            <div className="egg-showcase-placeholder">
              <span>✧</span>
              <p>Select an egg to reveal its magic</p>
            </div>
          )}
        </div>

        <div className="egg-grid">
          {eggList.map((egg) => {
            const isSelected = selectedEgg === egg.name;

            return (
              <button
                key={egg.name}
                type="button"
                className={`egg-card ${
                  isSelected ? 'selected' : ''
                }`}
                onClick={() => setSelectedEgg(egg.name)}
                aria-pressed={isSelected}
              >
                <span className="egg-check">
                  {isSelected ? '✓' : ''}
                </span>

                <img
                  src={`/assets/egg/${egg.image}`}
                  alt=""
                  draggable="false"
                />

                <span className="egg-name">{egg.name}</span>
              </button>
            );
          })}
        </div>

        <p className="egg-helper">
          Your chosen egg will begin its hatching journey.
        </p>

        <button
          type="button"
          className="egg-continue"
          onClick={handleContinue}
          disabled={!selectedEgg}
        >
          Continue <span>→</span>
        </button>
      </section>
    </main>
  );
}
