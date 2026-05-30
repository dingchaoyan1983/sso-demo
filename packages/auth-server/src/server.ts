import Koa from 'koa';
import Router from '@koa/router';
import bodyParser from 'koa-bodyparser';
import serve from 'koa-static';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const SECRET_KEY = 'sso-demo-secret-key-2024';
const TOKEN_EXPIRY = '24h';

interface JwtPayload {
  userId: string;
  username: string;
  iat?: number;
  exp?: number;
}

interface SessionData {
  userId: string;
  username: string;
}

function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: TOKEN_EXPIRY });
}

function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET_KEY) as JwtPayload;
}

const app = new Koa();
const router = new Router();
const PORT = 3000;

// In-memory session store
const sessions = new Map<string, SessionData>();

// Demo users
const users = [
  { id: '1', username: 'admin', password: '123456' },
  { id: '2', username: 'user1', password: '123456' },
];

// GET /login - 登录页面 / SSO 自动跳转
router.get('/login', async (ctx: Router.RouterContext) => {
  const sessionId = ctx.cookies.get('sso_session_id');
  const session = sessionId ? sessions.get(sessionId) : undefined;
  const redirectUri = ctx.query.redirect_uri as string | undefined;

  if (session && redirectUri) {
    // 已有 session，直接 SSO 签发 token 跳转
    const token = generateToken({ userId: session.userId, username: session.username });
    ctx.redirect(`${redirectUri}?token=${token}`);
    return;
  }

  // 返回 React SPA，由前端处理页面渲染
  ctx.type = 'html';
  ctx.body = fs.createReadStream(path.join(__dirname, '..', 'dist', 'index.html'));
});

// POST /login - 处理登录，返回 JSON
router.post('/login', async (ctx: Router.RouterContext) => {
  const { username, password, redirect_uri } = ctx.request.body as Record<string, string>;

  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    ctx.body = { error: '用户名或密码错误' };
    return;
  }

  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, { userId: user.id, username: user.username });
  ctx.cookies.set('sso_session_id', sessionId, {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'lax',
  });

  const token = generateToken({ userId: user.id, username: user.username });
  ctx.body = { token, redirect_uri };
});

// GET /verify - 验证 token（供客户端调用）
router.get('/verify', async (ctx: Router.RouterContext) => {
  const token = ctx.query.token as string | undefined;
  if (!token) {
    ctx.status = 400;
    ctx.body = { valid: false };
    return;
  }

  try {
    const payload = verifyToken(token);
    ctx.body = { valid: true, user: payload };
  } catch {
    ctx.status = 401;
    ctx.body = { valid: false };
  }
});

// GET /logout - 登出
router.get('/logout', async (ctx: Router.RouterContext) => {
  const sessionId = ctx.cookies.get('sso_session_id');
  if (sessionId) {
    sessions.delete(sessionId);
  }
  ctx.cookies.set('sso_session_id', null, { maxAge: 0 });
  ctx.redirect('/login');
});

app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

// 静态文件服务（Vite 构建产物）
app.use(serve(path.join(__dirname, '..', 'dist')));

// SPA fallback
app.use(async (ctx) => {
  ctx.type = 'html';
  ctx.body = fs.createReadStream(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[Auth Server] Running on http://localhost:${PORT}`);
});
