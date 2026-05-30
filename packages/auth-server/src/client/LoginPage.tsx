import { useState } from 'react';

interface LoginPageProps {
  redirectUri: string;
}

function LoginPage({ redirectUri }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, redirect_uri: redirectUri }),
      });

      const data = await res.json();

      if (data.token && redirectUri) {
        window.location.href = `${redirectUri}?token=${data.token}`;
      } else if (data.token) {
        window.location.href = '/';
      } else {
        setError(data.error || '登录失败，请重试');
      }
    } catch {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>SSO 认证中心</h1>
        <p style={styles.subtitle}>请输入账号密码登录</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="username">用户名</label>
            <input
              id="username"
              style={styles.input}
              type="text"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="password">密码</label>
            <input
              id="password"
              style={styles.input}
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>

        <div style={styles.hint}>演示账号: admin / 123456</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: 40,
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    width: 400,
    maxWidth: '90%',
  },
  title: {
    fontSize: 24,
    color: '#333',
    margin: '0 0 8px 0',
    textAlign: 'center' as const,
  },
  subtitle: {
    color: '#888',
    margin: '0 0 24px 0',
    textAlign: 'center' as const,
    fontSize: 14,
  },
  error: {
    color: '#e74c3c',
    fontSize: 13,
    textAlign: 'center' as const,
    marginBottom: 16,
    padding: 8,
    background: '#fef2f2',
    borderRadius: 6,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    display: 'block',
    fontSize: 14,
    color: '#555',
    marginBottom: 6,
    fontWeight: 500 as const,
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #eee',
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  },
  btn: {
    width: '100%',
    padding: 12,
    border: 'none',
    borderRadius: 8,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    fontSize: 16,
    fontWeight: 600 as const,
    cursor: 'pointer' as const,
    transition: 'transform 0.1s, box-shadow 0.2s',
  },
  hint: {
    marginTop: 20,
    padding: 12,
    background: '#f8f9fa',
    borderRadius: 8,
    fontSize: 12,
    color: '#999',
    textAlign: 'center' as const,
  },
};

export default LoginPage;
