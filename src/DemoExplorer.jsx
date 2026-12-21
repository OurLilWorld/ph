
import './DemoExplorer.css';

export default function DemoExplorer({ onExplore }) {
  return (
    <div className="demo-explorer-wrapper">
      <div className="demo-explorer-divider">
        <span>OR</span>
      </div>

      <button
        type="button"
        className="demo-explorer-button"
        onClick={onExplore}
      >
        <span className="demo-explorer-icon">✦</span>

        <span className="demo-explorer-text">
          <strong>Explore Demo</strong>
          <small>Take a look around Our Little World</small>
        </span>

        <span className="demo-explorer-arrow">↗</span>
      </button>
    </div>
  );
}

/* =================================
   DEMO EXPLORER STYLES
================================= */

const demoExplorerStyles = `
.demo-explorer-wrapper {
  width: 100%;
  margin-top: 22px;
}

.demo-explorer-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 10px;
  letter-spacing: 2px;
}

.demo-explorer-divider::before,
.demo-explorer-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.2);
}

.demo-explorer-button {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 15px 17px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.13);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #fff;
  text-align: left;
  cursor: pointer;
  transition: background 0.25s ease, transform 0.25s ease;
}

.demo-explorer-button:hover {
  background: rgba(255, 255, 255, 0.22);
  transform: translateY(-2px);
}

.demo-explorer-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
  color: #f5d99b;
  font-size: 19px;
}

.demo-explorer-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.demo-explorer-text strong {
  font-size: 13px;
  font-weight: 600;
}

.demo-explorer-text small {
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
}

.demo-explorer-arrow {
  font-size: 18px;
  color: #f5d99b;
}
`;

if (typeof document !== 'undefined' &&
    !document.getElementById('demo-explorer-styles')) {
  const style = document.createElement('style');
  style.id = 'demo-explorer-styles';
  style.textContent = demoExplorerStyles;
  document.head.appendChild(style);
}
