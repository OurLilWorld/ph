import { useEffect, useState } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 3000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const nextProgress = Math.min(
        Math.round((elapsed / duration) * 100),
        100
      );

      setProgress(nextProgress);

      if (nextProgress >= 100) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 30);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <main className="loading-screen">
      <div className="loading-progress-area">
        <div
          className="loading-progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="loading-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="loading-progress-text">
          Preparing your little world... {progress}%
        </p>
      </div>
    </main>
  );
}
