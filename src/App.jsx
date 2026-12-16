
import './App.css';

function App() {
  return (
    <main className="landing-page">

      {/* Navigation */}
      <header className="top-nav glass">
        <a href="#" className="brand">
          <span className="brand-icon">✿</span>
          Our Little World
        </a>

        <nav className="nav-links">
          <a href="#about">Our World</a>
          <a href="#features">Features</a>
        </nav>

        <a href="#begin" className="nav-button">
          Get Started ✨
        </a>
      </header>

      {/* Hero */}
      <section className="hero-section">

        <div className="hero-decoration flower-one">✿</div>
        <div className="hero-decoration sparkle-one">✧</div>
        <div className="hero-decoration sparkle-two">✦</div>
        <div className="hero-decoration butterfly">🦋</div>

        <div className="hero-content">
          <span className="eyebrow">
            ✨ A little world made for two ✨
          </span>

          <h1>
            Your own little
            <span> world of wonder.</span>
          </h1>

          <p>
            Create a magical world, raise a special companion
            together, and fill your days with little adventures,
            laughter, and beautiful memories.
          </p>

          <a href="#features" className="hero-button">
            Discover Our World
            <span>→</span>
          </a>

          <div className="hero-note">
            Made for two caretakers and one little companion ♡
          </div>
        </div>

        {/* Fantasy illustration placeholder */}
        <div className="fantasy-scene">
          <div className="scene-cloud cloud-left">☁</div>
          <div className="scene-cloud cloud-right">☁</div>

          <div className="scene-sun">☀</div>

          <div className="scene-hill hill-back"></div>
          <div className="scene-hill hill-front"></div>

          <div className="scene-flower flower-left">🌷</div>
          <div className="scene-flower flower-right">🌼</div>
          <div className="scene-butterfly">🦋</div>

          <div className="scene-caption glass">
            <span>♡</span>
            A world full of little wonders
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span>THE MAGIC BEGINS HERE</span>
          <h2>Little moments, big memories.</h2>
          <p>
            Every little adventure becomes part of your story.
          </p>
        </div>

        <div className="feature-grid">

          <article className="feature-card glass">
            <div className="feature-icon pink">💗</div>
            <h3>One Shared World</h3>
            <p>
              Build a world together with someone special
              and share the journey.
            </p>
          </article>

          <article className="feature-card glass">
            <div className="feature-icon lavender">🐰</div>
            <h3>Your Little Companion</h3>
            <p>
              Meet a unique companion with its own
              personality, dreams, and memories.
            </p>
          </article>

          <article className="feature-card glass">
            <div className="feature-icon blue">🎮</div>
            <h3>Play Together</h3>
            <p>
              Enjoy mini-games, creative activities,
              and little daily adventures.
            </p>
          </article>

          <article className="feature-card glass">
            <div className="feature-icon green">📖</div>
            <h3>Keep Your Memories</h3>
            <p>
              Save milestones and special moments
              from your shared world.
            </p>
          </article>

        </div>
      </section>

      {/* Closing section */}
      <section className="closing-section glass" id="begin">
        <span className="closing-star">✧</span>
        <h2>Every little world has a story.</h2>
        <p>
          Yours is waiting to begin.
        </p>
        <span className="closing-heart">♡</span>
      </section>

      <footer className="site-footer">
        Made with love in Our Little World 🌷
      </footer>

    </main>
  );
}

export default App;
