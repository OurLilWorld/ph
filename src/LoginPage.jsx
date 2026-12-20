
import { useState } from 'react';
import './LoginPage.css';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  const isLogin = mode === 'login';

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage('Account authentication will be connected later.');
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <span className="login-brand-symbol">✦</span>
          <span>OUR LITTLE WORLD</span>
        </div>

        <div className="login-heading">
          <span className="login-eyebrow">
            YOUR LITTLE WORLD AWAITS
          </span>
          <h1>{isLogin ? 'Welcome Back!' : 'Begin Your Journey'}</h1>
          <p>
            {isLogin
              ? 'Continue your journey in Our Little World.'
              : 'Create your account and find your place in our world.'}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="login-field">
              <span>Your Name</span>
              <input
                type="text"
                placeholder="Enter your name"
                required
              />
            </label>
          )}

          <label className="login-field">
            <span>Email Address</span>
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
          </label>

          <label className="login-field">
            <span>Password</span>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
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
          <button
            type="button"
            onClick={() => {
              setMode(isLogin ? 'register' : 'login');
              setMessage('');
            }}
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
