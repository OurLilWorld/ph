
import './ProfilePage.css';

const speciesImages = {
  Bunbuns: 'bunbuns-boy.webp',
  Meowlets: 'meowlet-boy.webp',
  Draclings: 'dracling-boy.webp',
  Bearbles: 'bearbles-boy.webp',
  Foxies: 'foxies-boy.webp',
  Fluffkins: 'fluffkins-boy.webp',
  Waddles: 'waddles-boy.webp',
  Fawnies: 'fawnies-boy.webp',
  Humans: 'humans-boy.webp',
};

const eggImages = {
  Sweetheart: 'sweetheart-egg.webp',
  Dreamy: 'dreamy-egg.webp',
  'Royal Blossom': 'royal-blossom-egg.webp',
};

export default function ProfilePage({
  caretaker,
  species,
  egg,
  growthStage = 'Newborn (Egg)',
}) {
  const copyUid = async () => {
    try {
      await navigator.clipboard.writeText(caretaker?.uid || '');
    } catch {
      alert('Could not copy UID. Please copy it manually.');
    }
  };

  return (
    <main className="profile-page">
      <header className="profile-heading">
        <span>YOUR LITTLE IDENTITY</span>
        <h2>My Profile ♡</h2>
        <p>Your details and your little companion's journey.</p>
      </header>

      <section className="profile-card glass">
        <div className="profile-avatar">
          {caretaker?.avatar_id ? (
            <img
              src={`/assets/avatar/${caretaker.avatar_id}.webp`}
              alt={caretaker.display_name}
            />
          ) : '♡'}
        </div>

        <h3>{caretaker?.display_name || 'Caretaker'}</h3>

        <div className="profile-uid">
          <span>{caretaker?.uid || 'UID unavailable'}</span>
          <button type="button" onClick={copyUid} aria-label="Copy UID">
            <img src="/assets/icons/copy.png" alt="" />
          </button>
        </div>
      </section>

      <section className="profile-section">
        <span className="profile-eyebrow">YOUR SHARED WORLD</span>
        <h3>Our Little Companion</h3>

        <div className="profile-companion-card glass">
          <div className="profile-companion-visual">
            {egg && eggImages[egg] ? (
              <img
                src={`/assets/egg/${eggImages[egg]}`}
                alt={`${egg} egg`}
              />
            ) : (
              <span>♡</span>
            )}
          </div>

          <div className="profile-companion-details">
            <div>
              <small>SELECTED SPECIES</small>
              <strong>{species || 'Not selected yet'}</strong>
            </div>

            <div>
              <small>SELECTED EGG</small>
              <strong>{egg || 'Not selected yet'}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <span className="profile-eyebrow">GROWING TOGETHER</span>
        <h3>Species Growth</h3>

        <div className="profile-growth-card glass">
          {species && speciesImages[species] && (
            <img
              className="profile-species-image"
              src={`/assets/pets/${speciesImages[species]}`}
              alt={species}
            />
          )}

          <div className="profile-growth-info">
            <small>CURRENT GROWTH STAGE</small>
            <strong>{growthStage}</strong>
            <p>Your companion's growth journey will appear here.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
