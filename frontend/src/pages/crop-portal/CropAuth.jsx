import { useState } from 'react';
import { cropSupabase as supabase } from '@/lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Sprout, Store, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignUp = async () => {
    setLoading(true);
    setError('');
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } }
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    await supabase.from('profiles').insert([{ id: data.user.id, role }]);
    setError('');
    setMode('login');
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password });

    if (loginError) {
      setError(loginError.message);
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    if (profile?.role === 'store_owner') navigate('/crop-portal/store');
    if (profile?.role === 'farmer') navigate('/crop-portal/farmer');
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'login') handleLogin();
    else handleSignUp();
  };

  return (
    <div className="auth-page">
      <div className="auth-container animate-fadeIn">
        {/* Left Hero Panel */}
        <div className="auth-hero">
          <div className="auth-hero-title">
            Connecting Farmers Directly to Buyers
          </div>
          <div className="auth-hero-subtitle">
            A transparent marketplace where farmers get fair prices and buyers source quality produce. Compare with government MSP in real-time.
          </div>
          <div className="auth-hero-stats">
            <div>
              <div className="auth-hero-stat-value">500+</div>
              <div className="auth-hero-stat-label">Active Farmers</div>
            </div>
            <div>
              <div className="auth-hero-stat-value">120+</div>
              <div className="auth-hero-stat-label">Wholesalers</div>
            </div>
            <div>
              <div className="auth-hero-stat-value">50+</div>
              <div className="auth-hero-stat-label">Crop Types</div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-form-section">
          <div className="auth-form-header">
            <div className="auth-form-title">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </div>
            <div className="auth-form-description">
              {mode === 'login'
                ? 'Sign in to access your dashboard'
                : 'Join the marketplace and start trading'}
            </div>
          </div>

          {/* Tabs */}
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => { setMode('signup'); setError(''); }}
            >
              Sign Up
            </button>
          </div>

          {/* Role Selection (Signup only) */}
          {mode === 'signup' && (
            <div className="auth-role-select">
              <button
                type="button"
                className={`auth-role-option ${role === 'farmer' ? 'selected' : ''}`}
                onClick={() => setRole('farmer')}
              >
                <div className="auth-role-icon">
                  <Sprout size={24} />
                </div>
                <div className="auth-role-name">Farmer</div>
                <div className="auth-role-desc">Sell your produce</div>
              </button>
              <button
                type="button"
                className={`auth-role-option ${role === 'store_owner' ? 'selected' : ''}`}
                onClick={() => setRole('store_owner')}
              >
                <div className="auth-role-icon">
                  <Store size={24} />
                </div>
                <div className="auth-role-name">Buyer / Wholesaler</div>
                <div className="auth-role-desc">Source from farmers</div>
              </button>
            </div>
          )}

          {/* Error */}
          {error && <div className="auth-error">{error}</div>}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-tertiary)'
                  }}
                />
                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-tertiary)'
                  }}
                />
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? (
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
