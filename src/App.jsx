import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { auth } from './auth';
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
import ChatPage from './ChatPage';
import AvatarSelectionPage from './AvatarSelectionPage';
import ChooseWishPage from './ChooseWishPage';
import ProfilePage from './ProfilePage';

const navigation = [
  { label: 'Home', icon: 'home.png' },
  { label: 'Chat', icon: 'chat.png' },
  { label: 'Play', icon: 'play.png' },
  { label: 'Memories', icon: 'memories.png' },
  { label: 'Profile', icon: 'world.png' },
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
  const [selectedProfileCaretaker, setSelectedProfileCaretaker] = useState(null);
  const [activeOnboardingPage, setActiveOnboardingPage] = useState(() => {
    return localStorage.getItem('olw-active-onboarding-page') || '';
  });

const [worldName, setWorldName] = useState('');
const [inviteCode, setInviteCode] = useState('');
const [worldStatus, setWorldStatus] = useState(null);
  
  const [selectedSpecies, setSelectedSpecies] = useState(() => {
    return localStorage.getItem('olw-demo-selected-species') || '';
  });

  const [selectedEgg, setSelectedEgg] = useState(() => {
    return localStorage.getItem('olw-demo-selected-egg') || '';
  });

  const [showLogin, setShowLogin] = useState(true);
const [isCheckingSession, setIsCheckingSession] = useState(true);
const [caretakerAvatar, setCaretakerAvatar] = useState('');
  const [activePage, setActivePage] = useState('Home');
  const [showDailyCheckIn, setShowDailyCheckIn] = useState(false);
const [showChooseWish, setShowChooseWish] = useState(false);
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.35);

  const [caretakersOpen, setCaretakersOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [hatched, setHatched] = useState(false);
  const [completedTasks, setCompletedTasks] = useState([]);

  const audioRef = useRef(null);

  // Check the real Neon authentication session.

useEffect(() => {
  let mounted = true;

  const checkSession = async () => {
    try {
      const { data } = await auth.getSession();

      if (!mounted) return;

      if (data?.session) {
        const token = data.session.token;

        const response = await fetch('/api/caretaker-profile', {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || 'Could not load caretaker profile.'
          );
        }

        const worldResponse = await fetch('/api/world', {
  method: 'GET',
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const worldResult = await worldResponse.json();

if (!worldResponse.ok) {
  throw new Error(
    worldResult.error || 'Could not load your world.'
  );
}

if (mounted) {
  setCaretakerAvatar(
    result.profile?.avatar_id || ''
  );

setWorldStatus(worldResult.world || null);

if (worldResult.world) {
  const sharedSpecies = worldResult.world.species_name || '';
  const sharedEgg = worldResult.world.egg_name || '';

  setSelectedSpecies(sharedSpecies);
  setSelectedEgg(sharedEgg);

  if (worldResult.world.selection_completed_at) {
    setActiveOnboardingPage('hatching');
  }
}

if (worldResult.world) {
  setWorldName(worldResult.world.world_name || '');
  setInviteCode(worldResult.world.invite_code || '');
  
    // Restore the invitation screen if the second caretaker
    // has not joined yet.
    if (
      worldResult.world.role === 'creator' &&
      Number(worldResult.world.caretaker_count) < 2
    ) {
      setActiveOnboardingPage('invite');
    }
  }

  setShowLogin(false);
}
        
      } else {
        setCaretakerAvatar('');
        setShowLogin(true);
      }
    } catch (error) {
      console.error('Session check failed:', error);

      if (mounted) {
        setShowLogin(true);
      }
    } finally {
      if (mounted) {
        setIsCheckingSession(false);
      }
    }
  };

  checkSession();

  return () => {
    mounted = false;
  };
}, []);

  
  // Existing login loading flow
  const handleLoadingComplete = () => {
    setIsLoading(false);
    setShowTerms(true);
  };

  const [showAvatarSelection, setShowAvatarSelection] = useState(false);
const [pendingProfile, setPendingProfile] = useState(null);

  const handleLoginContinue = (data = {}) => {
  if (data.isRegister) {
    setPendingProfile({
      displayName: data.displayName,
      email: data.email,
    });

    setShowAvatarSelection(true);
    return;
  }

  setShowLogin(false);
  setIsLoading(true);
};


const handleAvatarContinue = async (avatar) => {
  setCaretakerAvatar(avatar);
  if (!avatar) return;

  try {
    const { data, error } = await auth.getSession();

    if (error) throw error;

    const token = data?.session?.token;

    if (!token) {
      throw new Error('Your session expired. Please log in again.');
    }

    const response = await fetch('/api/caretaker-profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        avatarId: avatar,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || 'Could not save your avatar.'
      );
    }

    localStorage.setItem('olw-demo-avatar', avatar);

    localStorage.setItem(
      'olw-demo-profile',
      JSON.stringify(pendingProfile)
    );

    setShowAvatarSelection(false);
    setShowLogin(false);
    setIsLoading(true);
  } catch (error) {
    console.error('Avatar save failed:', error);

    alert(
      error.message || 'Could not save your avatar. Please try again.'
    );
  }
};

  const handleDeleteWorld = async () => {
  const confirmed = window.confirm(
    'Request to delete this world? Both caretakers must approve. Your accounts will remain.'
  );

  if (!confirmed) return;

  try {
    const { data, error } = await auth.getSession();
    if (error) throw error;

    const token = data?.session?.token;
    if (!token) throw new Error('Your session expired. Please log in again.');

    const response = await fetch('/api/world', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'request_delete' }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not process deletion.');
    }

    if (result.deleted) {
      alert('Your world has been deleted. Your accounts remain active.');
      window.location.reload();
      return;
    }

    alert(
      `Your approval has been recorded (${result.approvals}/2). Waiting for the other caretaker.`
    );
  } catch (error) {
    alert(error.message || 'Could not process the deletion request.');
  }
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

  const openChooseWish = () => {
  setShowChooseWish(true);
  setIsPageLoading(true);
};

const closeChooseWish = () => {
  setShowChooseWish(false);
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

 // Wait for Neon session verification.
if (isCheckingSession) {
  return <LoadingScreen />;
}
  
  // Required avatar selection after registration
if (showAvatarSelection) {
  return (
    <AvatarSelectionPage onContinue={handleAvatarContinue} />
  );
}

// Login screen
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
          onCreate={async (name) => {
  try {
    const { data, error } = await auth.getSession();

    if (error) throw error;

    const token = data?.session?.token;

    if (!token) {
      throw new Error('Your session expired. Please log in again.');
    }

    const response = await fetch('/api/world', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'create',
        name,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not create your world.');
    }

    setWorldName(result.world.world_name);
setInviteCode(result.world.invite_code);

setWorldStatus({
  ...result.world,
  role: 'creator',
  caretaker_count: 1,
});
    setSelectedSpecies('');
    setSelectedEgg('');

    localStorage.removeItem('olw-demo-selected-species');
    localStorage.removeItem('olw-demo-selected-egg');

    navigateOnboarding('invite');
  } catch (error) {
    alert(error.message || 'Could not create your world.');
  }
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
          inviteCode={inviteCode}
          onBack={() => navigateOnboarding('create')}
          onContinue={() => {
  setWorldStatus((previous) => ({
    ...previous,
    caretaker_count: 2,
  }));

  navigateOnboarding('species');
}}
          />
        {pageLoader}
      </>
    );
  }

  
          // Prevent selection until both caretakers have joined.
const hasTwoCaretakers =
  Number(worldStatus?.caretaker_count) >= 2;

if (
  (activeOnboardingPage === 'species' ||
    activeOnboardingPage === 'egg') &&
  !hasTwoCaretakers
) {
  if (worldStatus?.role === 'creator') {
    return (
      <InvitationCodePage
        worldName={worldName}
        inviteCode={inviteCode}
        onBack={() => navigateOnboarding('create')}
        onContinue={() => {
          setWorldStatus((previous) => ({
            ...previous,
            caretaker_count: 2,
          }));
          navigateOnboarding('species');
        }}
      />
    );
  }

  return <LoadingScreen />;
}

// Species Selection
if (activeOnboardingPage === 'species') {
  return (
    <>
      <SpeciesSelectionPage
        onContinue={(species) => {
  setSelectedSpecies(species);
  navigateOnboarding('egg');
}}
      />
      {pageLoader}
    </>
  );
}

  //Egg Selection
  if (activeOnboardingPage === 'egg') {
    return (
      <>
        <EggSelectionPage
          onContinue={async (egg) => {
  try {
    const { data, error } = await auth.getSession();

    if (error) throw error;

    const token = data?.session?.token;

    if (!token) {
      throw new Error('Your session expired. Please log in again.');
    }

    const response = await fetch('/api/world', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'save_selection',
        species: selectedSpecies,
        egg,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      if (response.status === 409) {
        const refresh = await fetch('/api/world', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const refreshed = await refresh.json();

        if (refresh.ok && refreshed.world?.selection_completed_at) {
          setWorldStatus(refreshed.world);
          setSelectedSpecies(refreshed.world.species_name || '');
          setSelectedEgg(refreshed.world.egg_name || '');
          navigateOnboarding('hatching');
          return;
        }
      }

      throw new Error(result.error || 'Could not save your selection.');
    }

    setSelectedEgg(egg);

    setWorldStatus((previous) => ({
      ...previous,
      species_name: result.selection.species_name,
      egg_name: result.selection.egg_name,
      selection_completed_by: result.selection.selection_completed_by,
      selection_completed_at: result.selection.selection_completed_at,
    }));

    navigateOnboarding('hatching');
  } catch (error) {
    alert(error.message || 'Could not finalize your selection.');
  }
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
          onJoin={async (code) => {
  try {
    const { data, error } = await auth.getSession();

    if (error) throw error;

    const token = data?.session?.token;

    if (!token) {
      throw new Error('Your session expired. Please log in again.');
    }

    const response = await fetch('/api/world', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'join',
        inviteCode: code,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not join this world.');
    }

    setWorldName(result.world.world_name);
setInviteCode(result.world.invite_code || '');

setWorldStatus({
  ...result.world,
  role: 'caretaker',
  caretaker_count: 2,
});

navigateOnboarding('species');
  } catch (error) {
    alert(error.message || 'Could not join this world.');
  }
}}
        />
        {pageLoader}
      </>
    );
  }
  
  return (
     <main className={`world-home ${activePage === 'Chat' ? 'chat-mode' : ''}`}>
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
            onClick={async () => {
  try {
    await auth.signOut();

    localStorage.removeItem('olw-active-onboarding-page');

    setShowLogin(true);
    setIsLoading(false);
    setIsPageLoading(false);
    setMenuOpen(false);
    setActivePage('Home');
  } catch (error) {
    console.error('Sign out failed:', error);
  }
}}
          >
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
  {(worldStatus?.caretakers || []).map((caretaker) => (
    <span className="avatar" key={caretaker.uid}>
      {caretaker.avatar_id ? (
        <img
          src={`/assets/avatar/${caretaker.avatar_id}.webp`}
          alt={caretaker.display_name}
        />
      ) : '♡'}
    </span>
  ))}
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

          {(worldStatus?.caretakers || []).map((caretaker) => (
  <div className="caretaker-profile" key={caretaker.uid}>
    <button
  type="button"
  className="avatar profile-avatar-link"
  aria-label={`Open ${caretaker.display_name}'s profile`}
  onClick={() => {
  setSelectedProfileCaretaker(caretaker);
  setCaretakersOpen(false);
  navigateMainPage('Profile');
}}
>
  {caretaker.avatar_id ? (
    <img
      src={`/assets/avatar/${caretaker.avatar_id}.webp`}
      alt={caretaker.display_name}
    />
  ) : '♡'}
</button>

    <div className="caretaker-profile-details">
      <strong>{caretaker.display_name}</strong>

      <div className="caretaker-uid">
        <small>{caretaker.uid}</small>

        <button
          type="button"
          className="copy-uid-button"
          aria-label={`Copy ${caretaker.display_name}'s UID`}
          title="Copy UID"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(caretaker.uid);
            } catch {
              alert('Could not copy UID. Please copy it manually.');
            }
          }}
        >
          <img src="/assets/icons/copy.png" alt="" />
        </button>
      </div>
    </div>
  </div>
          ))}

{Number(worldStatus?.deletion_approvals || 0) > 0 && (
  <p className="deletion-status">
    {worldStatus.deletion_requested_by_me
      ? 'You approved deletion.'
      : 'The other caretaker requested deletion.'}
    {' '}
    Waiting for both approvals (
    {Number(worldStatus.deletion_approvals)}/2).
  </p>
)}

<div className="caretaker-panel-footer">
  <button
    type="button"
    className="delete-world-button"
    onClick={handleDeleteWorld}
  >
    Delete World
  </button>
</div>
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
          {activePage === 'Profile' ? (
  <ProfilePage
  caretaker={
    selectedProfileCaretaker ||
    (worldStatus?.caretakers || []).find(
      (item) => item.role === worldStatus?.role
    )
  }
  species={worldStatus?.species_name || selectedSpecies}
  egg={worldStatus?.egg_name || selectedEgg}
  growthStage={hatched ? 'Baby' : 'Newborn (Egg)'}
/>
) : activePage === 'Chat' ? (
  <ChatPage
    isHatched={hatched}
    selectedEgg={selectedEgg}
  />
) : activeOnboardingPage === 'hatching' ? (
  showDailyCheckIn ? (
    <DailyCheckInPage
      onBack={closeDailyCheckIn}
    />
  ) : showChooseWish ? (
    <ChooseWishPage
      onBack={closeChooseWish}
    />
  ) : (
    <HatchingJourneyPage
      selectedEgg={selectedEgg}
      onNavigate={(page) => navigateMainPage(page)}
      onOpenCheckIn={openDailyCheckIn}
      onOpenChooseWish={openChooseWish}
    />
  )
) : (
  <>
    <section className="world-stats">
      <article className="stat-card glass">
                    <img
                      className="stat-image"
                      src="/assets/icons/world-day.png"
                      alt="World Day"
                    />
                    <div>
                      <span className="stat-label">WORLD DAY</span>
                      <strong>Day 1</strong>
                    </div>
                  </article>

                  <article className="stat-card glass">
                    <img
                      className="stat-image"
                      src="/assets/streaks/streak-locked.png"
                      alt="Shared Streak"
                    />
                    <div>
                      <span className="stat-label">SHARED STREAK</span>
                      <strong>0 days</strong>
                    </div>
                  </article>
                </section>

                <section className="pet-world">
                  <div className="pet-world-heading">
                    <span className="world-tag">✦ YOUR MAGICAL WORLD ✦</span>
                    <span className="world-day-label">A new story begins</span>
                  </div>

                  <div className="pet-scene">
                    <div className="scene-sparkle sparkle-a">✧</div>
                    <div className="scene-sparkle sparkle-b">✦</div>
                    <div className="scene-sparkle sparkle-c">✧</div>

                    <div className="pet-placeholder">
                      {hatched ? (
                        <div className="hatched-placeholder">
                          <span className="pet-symbol">🐰</span>
                          <span className="pet-caption">Your little companion</span>
                        </div>
                      ) : (
                        <div className="egg-placeholder">
                          <div className="egg-glow" />
                          <img
                            className="egg-image"
                            src="/assets/egg/mystery-egg.png"
                            alt="Mystery Egg"
                          />
                          <span className="egg-caption">
                            A little life is waiting...
                          </span>
                        </div>
                      )}
                    </div>

                    {!hatched && (
                      <div className="egg-progress">
                        <div className="progress-heading">
                          <span>Our hatching journey</span>
                          <strong>0/3 shared days</strong>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: '0%' }}
                          />
                        </div>
                        <p>
                          Complete three shared streak days to welcome your companion.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pet-world-footer">
                    <span>♡</span>
                    <p>
                      {hatched
                        ? 'A new adventure awaits the three of you.'
                        : 'Your little story is just beginning.'}
                    </p>
                  </div>
                </section>

                <section className="daily-section">
                  <div className="section-title-row">
                    <div>
                      <span className="section-eyebrow">GROW CLOSER EVERY DAY</span>
                      <h2>Today's little activities</h2>
                    </div>
                    <span className="task-count">
                      {completedTasks.length}/3
                    </span>
                  </div>

                  <div className="task-list">
                    {dailyTasks.map((task, index) => (
                      <button
                        key={task.title}
                        className={`task-card glass ${
                          completedTasks.includes(index) ? 'task-complete' : ''
                        }`}
                        onClick={() => {
                          playSfx('ui-card-tap');
                          toggleTask(index);
                        }}
                      >
                        <span className="task-icon">
                          <img
                            src={`/assets/icons/${
                              ['chat.png', 'play.png', 'memories.png'][index]
                            }`}
                            alt=""
                          />
                        </span>
                        <span className="task-copy">
                          <strong>{task.title}</strong>
                          <small>{task.detail}</small>
                        </span>
                        <span className="task-check">
                          {completedTasks.includes(index) ? '✓' : '○'}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="quick-section">
                  <div className="section-title-row">
                    <div>
                      <span className="section-eyebrow">
                        SPEND A LITTLE TIME TOGETHER
                      </span>
                      <h2>Explore your world</h2>
                    </div>
                  </div>

                  <div className="quick-grid">
                    <button
                      className="quick-card glass"
                      onClick={() => {
                        playSfx('ui-card-tap');
                        navigateMainPage('Chat');
                      }}
                    >
                      <span className="quick-icon quick-pink">
                        <img src="/assets/icons/chat.png" alt="" />
                      </span>
                      <strong>Chat</strong>
                      <small>Talk together</small>
                    </button>

                    <button
                      className="quick-card glass"
                      onClick={() => {
                        playSfx('ui-card-tap');
                        navigateMainPage('Play');
                      }}
                    >
                      <span className="quick-icon quick-lavender">
                        <img src="/assets/icons/play.png" alt="" />
                      </span>
                      <strong>Play</strong>
                      <small>Have fun together</small>
                    </button>

                    <button
                      className="quick-card glass"
                      onClick={() => {
                        playSfx('ui-card-tap');
                        navigateMainPage('Memories');
                      }}
                    >
                      <span className="quick-icon quick-blue">
                        <img src="/assets/icons/memories.png" alt="" />
                      </span>
                      <strong>Memories</strong>
                      <small>Keep little moments</small>
                    </button>
                  </div>
                </section>

                <footer className="world-footer">
                  Made of little moments and shared memories ♡
                </footer>
              </>
            )}
        </div>
      </section>

      {!musicPlaying && (
        <img
          className="music-hint"
          src="/assets/music-hint.png"
          alt="Tap to play music if it doesn't start automatically."
        />
      )}

      <button
        className="music-toggle"
        onClick={toggleMusic}
        aria-label={
          musicPlaying ? 'Pause background music' : 'Play background music'
        }
        title={musicPlaying ? 'Pause music' : 'Play music'}
      >
        <img
          src="/assets/icons/music-speaker.png"
          alt=""
          className="music-speaker-icon"
        />
      </button>
    </main>
  );
}

export default App;
