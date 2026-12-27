
import { useState } from 'react';
import './LoginPage.css';

export default function LoginPage({ onContinue }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const isLogin = mode === 'login';

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage('');

    if (!isLogin && password !== confirmPassword) {
      setMessage('Passwords do not match. Please try again.');
      return;
    }

    onContinue?.({
      isRegister: !isLogin,
      displayName: displayName.trim(),
      email: email.trim(),
    });
  };

  const handleModeSwitch = () => {
    setMode(isLogin ? 'register' : 'login');
    setMessage('');
    setDisplayName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="login-field">
              <span>Display Name</span>
              <input
                type="text"
                placeholder="Enter your display name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                required
              />
            </label>
          )}

          <label className="login-field">
            <span>Email Address</span>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="login-field">
            <span>Password</span>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {!isLogin && (
            <label className="login-field">
              <span>Confirm Password</span>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
          )}

          {isLogin && (
            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="text-action"
                onClick={() =>
                  setMessage('Password recovery will be added later.')
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          <button type="submit" className="login-submit">
            {isLogin ? 'Log In' : 'Create Account'}
            <span>✦</span>
          </button>

          {message && (
            <p className="login-message" role="status">
              {message}
            </p>
          )}
        </form>

        <div className="login-switch">
          <span>
            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}
          </span>
          <button type="button" onClick={handleModeSwitch}>
            {isLogin ? 'Create an Account' : 'Log In'}
          </button>
        </div>

        <p className="login-footer">
          Made of little moments and shared memories ♡
        </p>
      </section>
    </main>
  );
}
