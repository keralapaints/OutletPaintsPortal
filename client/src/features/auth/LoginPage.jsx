import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { errorMessage } from '../../api/http.js';
import BrandMark from '../../components/layout/BrandMark.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import { useAuth } from '../../context/AuthContext.jsx';


export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login({ email, password });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <div className="login__card">
        <div className="login__head">
          <BrandMark height={104} />
        </div>

        <div className="login__body">
          <div className="login__brand">
            <h1 className="login__title">Outlet points</h1>
            <p className="login__sub">Sign in to enter the day's points and see the reports.</p>
          </div>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <Field label="Email">
              {(id) => (
                <input
                  id={id}
                  className="input"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
            </Field>
            <Field label="Password">
              {(id) => (
                <input
                  id={id}
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              )}
            </Field>

            {error && (
              <p className="notice notice--error" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" busy={busy} disabled={!email || !password}>
              {busy ? 'Signing in' : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
