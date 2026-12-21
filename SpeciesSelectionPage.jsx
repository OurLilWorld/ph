
import { useState } from 'react';
import './SpeciesSelectionPage.css';

const speciesList = [
  { name: 'Bunbuns', image: 'bunbuns-boy.webp' },
  { name: 'Meowlets', image: 'meowlet-boy.webp' },
  { name: 'Draclings', image: 'dracling-boy.webp' },
  { name: 'Bearbles', image: 'bearbles-boy.webp' },
  { name: 'Foxies', image: 'foxies-boy.webp' },
  { name: 'Fluffkins', image: 'fluffkins-boy.webp' },
  { name: 'Waddles', image: 'waddles-boy.webp' },
  { name: 'Fawnies', image: 'fawnies-boy.webp' },
  { name: 'Humans', image: 'humans-boy.webp' },
];

export default function SpeciesSelectionPage({ onContinue }) {
  const [selectedSpecies, setSelectedSpecies] = useState('');

  const handleContinue = () => {
    if (!selectedSpecies) return;

    if (onContinue) {
      onContinue(selectedSpecies);
    }
  };

  return (
    <main className="species-selection-page">
      <header className="species-header">
        <h1>Our Little World</h1>

        <div className="species-progress">
          <div className="species-progress-step active">
            <span>01</span>
            <p>Species</p>
          </div>

          <div className="species-progress-line" />

          <div className="species-progress-step">
            <span>02</span>
            <p>Egg</p>
          </div>
        </div>
      </header>

      <section className="species-content">
        <div className="species-heading">
          <span className="species-eyebrow">A NEW LITTLE BEGINNING</span>
          <h2>Choose Your Species</h2>
          <p>Which little friend will join your world?</p>
        </div>

        <div className="species-grid">
          {speciesList.map((species) => {
            const isSelected = selectedSpecies === species.name;

            return (
              <button
                key={species.name}
                type="button"
                className={`species-card ${
                  isSelected ? 'selected' : ''
                }`}
                onClick={() => setSelectedSpecies(species.name)}
                aria-pressed={isSelected}
              >
                <span className="species-check">
                  {isSelected ? '✓' : ''}
                </span>

                <img
                  className="species-silhouette"
                  src={`/assets/pets/${species.image}`}
                  alt=""
                  draggable="false"
                />

                <span className="species-name">
                  {species.name}
                </span>
              </button>
            );
          })}
        </div>

        <p className="species-helper">
          Your selection will be saved to your shared world.
        </p>

        <button
          type="button"
          className="species-continue"
          onClick={handleContinue}
          disabled={!selectedSpecies}
        >
          Continue <span>→</span>
        </button>
      </section>
    </main>
  );
}
