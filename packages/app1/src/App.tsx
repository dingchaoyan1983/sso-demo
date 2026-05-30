import { useState, useEffect } from 'react';

interface UserData {
  userId: string;
  username: string;
}

const APP_NAME = 'App1';
const AUTH_SERVER = 'http://localhost:3000';
const PORT = 3001;

function App() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data: { authenticated: boolean; user?: UserData }) => {
        if (data.authenticated && data.user) {
          setUser(data.user);
          setLoading(false);
        } else {
          window.location.href =
            `${AUTH_SERVER}/login?redirect_uri=http://localhost:${PORT}/auth/callback`;
        }
      })
      .catch(() => {
        window.location.href =
          `${AUTH_SERVER}/login?redirect_uri=http://localhost:${PORT}/auth/callback`;
      });
  }, []);

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p>正在验证登录状态...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>{APP_NAME}</h1>
          <div style={styles.userInfo}>
            <span style={styles.username}>{user.username}</span>
            <a href="/logout" style={styles.logoutBtn}>退出登录</a>
          </div>
        </div>
      </header>
      <main style={styles.main}>
        <div style={styles.card}>
          <h2 style={styles.welcome}>欢迎回来，{user.username}！</h2>
          <p style={styles.desc}>您已通过 SSO 单点登录系统认证。</p>
          <div style={styles.meta}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>用户 ID</span>
              <span style={styles.metaValue}>{user.userId}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>用户名</span>
              <span style={styles.metaValue}>{user.username}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>系统</span>
              <span style={styles.metaValue}>{APP_NAME}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: '#f5f7fb',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  header: {
    background: '#fff',
    borderBottom: '1px solid #e8ecf1',
    padding: '0 24px',
  },
  headerContent: {
    maxWidth: 800,
    margin: '0 auto',
    height: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    color: '#333',
    margin: 0,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  username: {
    fontSize: 14,
    color: '#666',
  },
  logoutBtn: {
    padding: '8px 16px',
    borderRadius: 6,
    border: '1px solid #e74c3c',
    color: '#e74c3c',
    textDecoration: 'none',
    fontSize: 13,
    fontWeight: 500,
    transition: 'all 0.2s',
  },
  main: {
    maxWidth: 800,
    margin: '40px auto',
    padding: '0 24px',
  },
  card: {
    background: '#fff',
    borderRadius: 12,
    padding: 32,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
  },
  welcome: {
    fontSize: 22,
    color: '#333',
    margin: '0 0 8px 0',
  },
  desc: {
    fontSize: 14,
    color: '#999',
    margin: '0 0 24px 0',
  },
  meta: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    background: '#f8f9fa',
    borderRadius: 8,
  },
  metaLabel: {
    fontSize: 13,
    color: '#999',
    minWidth: 60,
  },
  metaValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: 500,
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    color: '#999',
    gap: 16,
  },
  spinner: {
    width: 40,
    height: 40,
    border: '3px solid #e8ecf1',
    borderTopColor: '#667eea',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
};

export default App;
