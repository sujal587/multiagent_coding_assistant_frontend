import React, { useState, useEffect, useRef } from 'react';
import { LogOut, CheckCircle2 } from 'lucide-react';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function GoogleAuth({ user, setUser }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [imgError, setImgError] = useState(false);
  const googleButtonRef = useRef(null);

  // Parse JWT token from Google Identity OAuth credential
  const parseJwt = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error('Failed to parse Google OAuth JWT:', e);
      return null;
    }
  };

  const handleCredentialResponse = (response) => {
    if (response && response.credential) {
      const decodedUser = parseJwt(response.credential);
      if (decodedUser) {
        const googleUser = {
          name: decodedUser.name,
          email: decodedUser.email,
          picture: decodedUser.picture,
          sub: decodedUser.sub
        };
        setUser(googleUser);
        localStorage.setItem('google_user', JSON.stringify(googleUser));
        setShowDropdown(false);
      }
    }
  };

  // Google Identity Services SDK rendering
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || user) return;

    let intervalId = null;

    const renderGoogleButton = () => {
      if (window.google?.accounts?.id && googleButtonRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
          });

          googleButtonRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: 'filled_dark',
            size: 'medium',
            text: 'signin_with',
            shape: 'rectangular',
            width: 218
          });

          if (intervalId) clearInterval(intervalId);
        } catch (err) {
          console.error('Google Identity init error:', err);
        }
      }
    };

    renderGoogleButton();

    if (!window.google?.accounts?.id) {
      intervalId = setInterval(renderGoogleButton, 300);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user]);

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem('google_user');
    setShowDropdown(false);
    setImgError(false);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Google Sign-In SDK Container (ONLY visible when user is NOT logged in) */}
      <div
        ref={googleButtonRef}
        id="googleSignInDiv"
        style={{
          display: user ? 'none' : 'flex',
          justifyContent: 'center',
          width: '100%'
        }}
      />

      {/* User Profile Card (ONLY visible when user IS logged in) */}
      {user && (
        <div style={{ position: 'relative', width: '100%' }}>
          <div
            onClick={() => setShowDropdown(!showDropdown)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              padding: '8px 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              width: '100%'
            }}
          >
            {user.picture && !imgError ? (
              <img
                src={user.picture}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)', objectFit: 'cover' }}
              />
            ) : (
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#F97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                color: '#ffffff',
                fontSize: '0.88rem'
              }}>
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}

            <div style={{ textAlign: 'left', overflow: 'hidden', flex: 1 }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.email}
              </div>
            </div>
          </div>

          {showDropdown && (
            <div style={{
              position: 'absolute',
              left: 0,
              bottom: '50px',
              width: '100%',
              backgroundColor: '#1A1F2B',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              boxShadow: '0 -10px 25px rgba(0,0,0,0.6)',
              zIndex: 100
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} style={{ color: 'var(--color-success)' }} />
                Signed in with Google
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
                {user.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '14px', wordBreak: 'break-all' }}>
                {user.email}
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <button
                  className="btn-outline"
                  onClick={handleSignOut}
                  style={{ width: '100%', justifyContent: 'center', color: 'var(--color-error)', backgroundColor: 'transparent' }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
