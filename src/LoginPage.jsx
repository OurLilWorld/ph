import { useState } from 'react';
import { auth } from './auth';
import './LoginPage.css';

export default function LoginPage({ onContinue }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLogin = mode === 'login';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setMessage('');

    if (!isLogin && password !== confirmPassword) {
      setMessage('Passwords do not match. Please try again.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        await auth.signIn.email({
          email: email.trim(),
          password,
          rememberMe: true,
        });

        onContinue?.({ isRegister: false });
      } else {
        await auth.signUp.email({
          name: displayName.trim(),
          email: email.trim(),
          password,
        });

        onContinue?.({
          isRegister: true,
          displayName: displayName.trim(),
          email: email.trim(),
        });
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setMessage(
        error?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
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

          <button
            type="submit"
            className="login-submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Please wait...'
              : isLogin
                ? 'Log In'
                : 'Create Account'}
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
          <button
            type="button"
            onClick={handleModeSwitch}
            disabled={isSubmitting}
          >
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
