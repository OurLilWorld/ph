import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';

import LoginPage from './LoginPage';
import LoadingScreen from './LoadingScreen';
import CreateWorldPage from './CreateWorldPage';
import JoinWorldPage from './JoinWorldPage';
import InvitationCodePage from './InvitationCodePage';
import SpeciesSelectionPage from './SpeciesSelectionPage';
import EggSelectionPage from './EggSelectionPage';
import HatchingJourneyPage from './HatchingJourneyPage';
import DailyCheckInPage from './DailyCheckInPage';
import DemoExplorer from './DemoExplorer';

const navigation = [
  { label: 'Home', icon: 'home.png' },
  { label: 'Chat', icon: 'chat.png' },
  { label: 'Play', icon: 'play.png' },
  { label: 'Memories', icon: 'memories.png' },
  { divider: true },
  { label: 'Growth', icon: 'growth.png' },
  { label: 'Achievements', icon: 'achievements.png' },
  { label: 'Settings', icon: 'settings.png' },
];

const dailyTasks = [
  {
    title: 'Say hello to your little world',
    detail: 'Send a message together',
    icon: '♡',
  },
  {
    title: 'Play a little game',
    detail: 'Enjoy an activity together',
    icon: '✧',
  },
  {
    title: 'Create a memory',
    detail: 'Save a special moment',
    icon: '▧',
  },
];

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);

  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showWorldSetup, setShowWorldSetup] = useState(false);
  const [worldChoice, setWorldChoice] = useState('');

  const [activeOnboardingPage, setActiveOnboardingPage] = useState(() => {
    return localStorage.getItem('olw-active-onboarding-page') || '';
  });

  const [worldName, setWorldName] = useState('');

  const [selectedSpecies, setSelectedSpecies] = useState(() => {
    return localStorage.getItem('olw-demo-selected-species') || '';
  });

  const [selectedEgg, setSelectedEgg] = useState(() => {
    return localStorage.getItem('olw-demo-selected-egg') || '';
  });

  const [showLogin, setShowLogin] = useState(() => {
    return localStorage.getItem('olw-demo-session') !== 'active';
  });

  const [activePage, setActivePage] = useState('Home');
  const [showDailyCheckIn, setShowDailyCheckIn] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.35);

  const [caretakersOpen, setCaretakersOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [hatched, setHatched] = useState(false);
  const [completedTasks, setCompletedTasks] = useState([]);

  const audioRef = useRef(null);

  // Existing login loading flow
  const handleLoadingComplete = () => {
    setIsLoading(false);
    setShowTerms(true);
  };

  const handleLoginContinue = () => {
    localStorage.setItem('olw-demo-session', 'active');
    setShowLogin(false);
    setIsLoading(true);
  };

  // Separate loading completion for page navigation
  const handlePageLoadingComplete = useCallback(() => {
    setIsPageLoading(false);
  }, []);

  // Navigation helpers
  const navigateOnboarding = (page) => {
    setActiveOnboardingPage(page);
    setIsPageLoading(true);
  };

  const navigateMainPage = (page) => {
    setActivePage(page);
    setIsPageLoading(true);
  };

  const openDailyCheckIn = () => {
    setShowDailyCheckIn(true);
    setIsPageLoading(true);
  };

  const closeDailyCheckIn = () => {
    setShowDailyCheckIn(false);
    setIsPageLoading(true);
  };

  // Reusable page-loading overlay
  const pageLoader = isPageLoading ? (
    <LoadingScreen onComplete={handlePageLoadingComplete} />
  ) : null;

  const playSfx = (file) => {
    const sound = new Audio(`/assets/audio/${file}.mp3`);
    sound.volume = 0.5;
    sound.play().catch(() => {});
  };

  // Background music
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = musicVolume;

    audio.play()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false));
  }, []);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setMusicPlaying(true);
      } catch {
        setMusicPlaying(false);
      }
    } else {
      audio.pause();
      setMusicPlaying(false);
    }
  };

  // Save onboarding progress
  useEffect(() => {
    if (activeOnboardingPage) {
      localStorage.setItem(
        'olw-active-onboarding-page',
        activeOnboardingPage
      );
    } else {
      localStorage.removeItem('olw-active-onboarding-page');
    }
  }, [activeOnboardingPage]);

  const toggleTask = (index) => {
    setCompletedTasks((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  // Species preview route
  if (window.location.pathname === '/species-preview') {
    if (!selectedSpecies) {
      return (
        <>
          <SpeciesSelectionPage
            onContinue={(species) => {
              setSelectedSpecies(species);
              setIsPageLoading(true);
            }}
          />
          {pageLoader}
        </>
      );
    }

    return (
      <>
        <EggSelectionPage
          onContinue={(egg) => {
            setSelectedEgg(egg);
            setIsPageLoading(true);
            console.log('Selected species:', selectedSpecies);
            console.log('Selected egg:', egg);
          }}
        />
        {pageLoader}
      </>
    );
  }

  // Login screen keeps its original loading behavior
  if (showLogin) {
    return <LoginPage onContinue={handleLoginContinue} />;
  }

  // Create World
  if (activeOnboardingPage === 'create') {
    return (
      <>
        <CreateWorldPage
          onBack={() => {
            setShowWorldSetup(true);
            navigateOnboarding('');
          }}
          onCreate={(name) => {
            setWorldName(name);
            setSelectedSpecies('');
            setSelectedEgg('');

            localStorage.removeItem('olw-demo-selected-species');
            localStorage.removeItem('olw-demo-selected-egg');

            navigateOnboarding('invite');
          }}
        />
        {pageLoader}
      </>
    );
  }

  // Invitation Code
  if (activeOnboardingPage === 'invite') {
    return (
      <>
        <InvitationCodePage
          worldName={
            worldName ||
            localStorage.getItem('olw-draft-world-name') ||
            ''
          }
          onBack={() => navigateOnboarding('create')}
          onContinue={() => navigateOnboarding('species')}
        />
        {pageLoader}
      </>
    );
  }

  // Species Selection
  if (activeOnboardingPage === 'species') {
    return (
      <>
        <SpeciesSelectionPage
          onContinue={(species) => {
            setSelectedSpecies(species);

            localStorage.setItem(
              'olw-demo-selected-species',
              species
            );

            navigateOnboarding('egg');
          }}
        />
        {pageLoader}
      </>
    );
  }

  // Egg Selection
  if (activeOnboardingPage === 'egg') {
    return (
      <>
        <EggSelectionPage
          onContinue={(egg) => {
            setSelectedEgg(egg);

            localStorage.setItem(
              'olw-demo-selected-egg',
              egg
            );

            navigateOnboarding('hatching');
          }}
        />
        {pageLoader}
      </>
    );
  }

  // Join World
  if (activeOnboardingPage === 'join') {
    return (
      <>
        <JoinWorldPage
          onBack={() => {
            setShowWorldSetup(true);
            navigateOnboarding('');
          }}
          onJoin={(code) => {
            console.log('Invitation code entered:', code);
          }}
        />
        {pageLoader}
      </>
    );
  }

  return (
    <main className="world-home">
      {pageLoader}

      {/* Terms */}
      {showTerms && (
        <div className="terms-overlay">
          <section className="terms-modal">
            <div className="terms-heading">
              <img
                className="terms-symbol"
                src="/assets/icons/floating-island.png"
                alt="Our Little World floating island"
              />

              <p className="terms-eyebrow">OUR LITTLE WORLD</p>
              <h2>Before Your Little World Begins</h2>
              <p>Please read how your shared world works.</p>
            </div>

            <div className="terms-content">
              <h3>1. Creating a World</h3>
              <p>
                The creator becomes Caretaker 1 and receives an
                invitation code for the second caretaker.
              </p>

              <h3>2. Joining a World</h3>
              <p>
                The second caretaker joins using the invitation code.
                Each world supports two caretakers.
              </p>

              <h3>3. Choosing a Species and Egg</h3>
              <p>
                Either caretaker can independently choose and finalize
                the world's species and egg. The other caretaker does
                not need to approve the selection.
              </p>

              <h3>4. The Hatching Journey</h3>
              <p>
                After the egg is confirmed, both caretakers must
                complete three shared streak days to hatch it.
              </p>

              <h3>5. Shared Responsibilities</h3>
              <p>
                Both caretakers share the world's progress. Deleting
                a world requires approval from both caretakers.
              </p>
            </div>

            <label className="terms-agreement">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              <span>
                I have read and agree to the World Setup Terms.
              </span>
            </label>

            <button
              className="terms-continue"
              disabled={!termsAccepted}
              onClick={() => {
                setShowTerms(false);
                setShowWorldSetup(true);
              }}
            >
              Continue
            </button>
          </section>
        </div>
      )}

      {/* Login loading screen */}
      {isLoading && (
        <LoadingScreen onComplete={handleLoadingComplete} />
      )}

      {/* World Setup */}
      {showWorldSetup && (
        <div className="world-setup-overlay">
          <section className="world-setup-modal">
            <img
              className="world-setup-emblem"
              src="/assets/icons/floating-island.png"
              alt="Floating island"
            />

            <p className="world-setup-eyebrow">
              OUR LITTLE WORLD
            </p>

            <h2>Your little world awaits.</h2>

            <p className="world-setup-description">
              A little world made for two, where shared moments
              become lasting memories.
            </p>

            <div className="world-choice-list">
              <button
                className={`world-choice-card ${
                  worldChoice === 'create' ? 'selected' : ''
                }`}
                onClick={() => {
                  setWorldChoice('create');
                  setShowWorldSetup(false);
                  navigateOnboarding('create');
                }}
              >
                <img
                  className="world-choice-icon"
                  src="/assets/icons/create-world.png"
                  alt="Create a World"
                />

                <span className="world-choice-copy">
                  <strong>Create a World</strong>
                  <small>
                    Start a new world and invite your second caretaker.
                  </small>
                </span>

                <span className="world-choice-arrow">➜</span>
              </button>

              <button
                className={`world-choice-card ${
                  worldChoice === 'join' ? 'selected' : ''
                }`}
                onClick={() => {
                  setWorldChoice('join');
                  setShowWorldSetup(false);
                  navigateOnboarding('join');
                }}
              >
                <img
                  className="world-choice-icon"
                  src="/assets/icons/join-world.png"
                  alt="Join a World"
                />

                <span className="world-choice-copy">
                  <strong>Join a World</strong>
                  <small>
                    Enter an invitation code from an existing caretaker.
                  </small>
                </span>

                <span className="world-choice-arrow">➜</span>
              </button>

              <DemoExplorer
                onExplore={() => {
                  setShowWorldSetup(false);
                  navigateOnboarding('');
                  navigateMainPage('Home');
                  setWorldChoice('');
                }}
              />
            </div>
          </section>
        </div>
      )}

      {/* Background music */}
      <audio
        ref={audioRef}
        src="/assets/audio/homepage-bgm.mp3"
        autoPlay
        loop
        preload="auto"
      />

      {/* Mobile navigation overlay */}
      {menuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`world-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <img
            className="world-emblem"
            src="/assets/icons/world.png"
            alt="Our Little World"
          />

          <span>Our Little World</span>

          <button
            className="sidebar-close"
            onClick={() => {
              playSfx('ui-whoosh');
              setMenuOpen(false);
            }}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="sidebar-label">YOUR WORLD</div>

        <nav className="sidebar-navigation">
          {navigation.map((item, index) =>
            item.divider ? (
              <div
                className="nav-divider"
                key={`divider-${index}`}
              />
            ) : (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={() => {
                  playSfx('ui-click');
                  navigateMainPage(item.label);
                  setMenuOpen(false);
                }}
              >
                <img
                  className="nav-icon"
                  src={`/assets/icons/${item.icon}`}
                  alt=""
                />

                <span>{item.label}</span>

                {activePage === item.label && (
                  <span className="active-dot" />
                )}
              </button>
            )
          )}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sign-out-button"
            onClick={() => {
              localStorage.removeItem('olw-demo-session');
              localStorage.removeItem('olw-active-onboarding-page');

              setShowLogin(true);
              setIsLoading(false);
              setIsPageLoading(false);
              setMenuOpen(false);
              setActivePage('Home');
            }}
          >
            <span>↪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <section className="world-main">
        <header className="world-header">
          <div className="header-left">
            <button
              className="icon-button menu-trigger"
              onClick={() => {
                playSfx('ui-whoosh');
                setMenuOpen(true);
              }}
              aria-label="Open menu"
            >
              <img src="/assets/icons/menu.png" alt="" />
            </button>

            <div>
              <p className="header-greeting">
                YOUR SHARED LITTLE WORLD
              </p>
              <h1>Our Little World</h1>
            </div>
          </div>

          <div className="header-actions">
            <button
              className="caretaker-button glass"
              onClick={() => {
                playSfx('ui-pop');
                setCaretakersOpen(!caretakersOpen);
              }}
            >
              <span className="avatar-pair">
                <span className="avatar avatar-one">♡</span>
                <span className="avatar avatar-two">✿</span>
              </span>

              <span className="caretaker-label">Caretakers</span>
              <span className="small-chevron">⌄</span>
            </button>

            <button
              className="icon-button notification-button glass"
              onClick={() => {
                playSfx('ui-pop');
                setNotificationsOpen(!notificationsOpen);
              }}
              aria-label="Notifications"
            >
              <img src="/assets/icons/notification.png" alt="" />
              <span className="notification-dot" />
            </button>
          </div>
        </header>

        {/* Caretaker panel */}
        {caretakersOpen && (
          <section className="floating-panel caretaker-panel glass">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">YOUR LITTLE TEAM</span>
                <h3>Two caretakers ♡</h3>
              </div>

              <button onClick={() => setCaretakersOpen(false)}>
                ×
              </button>
            </div>

            <div className="caretaker-profile">
              <span className="avatar avatar-one">♡</span>
              <div>
                <strong>Caretaker One</strong>
                <small>World creator</small>
              </div>
            </div>

            <div className="caretaker-profile">
              <span className="avatar avatar-two">✿</span>
              <div>
                <strong>Caretaker Two</strong>
                <small>World caretaker</small>
              </div>
            </div>

            <p className="panel-note">
              Your world is shared between both caretakers.
            </p>
          </section>
        )}

        {/* Notifications panel */}
        {notificationsOpen && (
          <section className="floating-panel notification-panel glass">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">LITTLE UPDATES</span>
                <h3>Notifications</h3>
              </div>

              <button onClick={() => setNotificationsOpen(false)}>
                ×
              </button>
            </div>

            <div className="empty-notifications">
              <span>✧</span>
              <strong>Nothing new for now</strong>
              <p>Your little world is peaceful.</p>
            </div>
          </section>
        )}

        <div
          className={`world-content ${
            activeOnboardingPage === 'hatching'
              ? 'hatching-content'
              : ''
          }`}
        >
          {activeOnboardingPage === 'hatching' ? (
            showDailyCheckIn ? (
              <DailyCheckInPage
                onBack={closeDailyCheckIn}
              />
            ) : (
              <HatchingJourneyPage
              
