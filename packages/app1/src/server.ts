import Koa from 'koa';
import Router from '@koa/router';
import bodyParser from 'koa-bodyparser';
import serve from 'koa-static';
import path from 'path';
import fs from 'fs';

const AUTH_SERVER = 'http://localhost:3000';
const PORT = 3001;
const APP_NAME = 'App1';

const app = new Koa();
const router = new Router();

// GET /auth/callback - 处理 SSO 回调
router.get('/auth/callback', async (ctx: Router.RouterContext) => {
  const { token } = ctx.query as { token?: string };
  if (!token) {
    ctx.redirect(`${AUTH_SERVER}/login?redirect_uri=http://localhost:${PORT}/auth/callback`);
    return;
  }

  try {
    const res = await fetch(`${AUTH_SERVER}/verify?token=${token}`);
    const data = await res.json() as { valid: boolean };
    if (data.valid) {
      ctx.cookies.set('token', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax',
      });
      ctx.redirect('/');
    } else {
      ctx.redirect(`${AUTH_SERVER}/login?redirect_uri=http://localhost:${PORT}/auth/callback`);
    }
  } catch {
    ctx.redirect(`${AUTH_SERVER}/login?redirect_uri=http://localhost:${PORT}/auth/callback`);
  }
});

// GET /api/me - 获取当前用户信息
router.get('/api/me', async (ctx: Router.RouterContext) => {
  const token = ctx.cookies.get('token');
  if (!token) {
    ctx.body = { authenticated: false };
    return;
  }

  try {
    const res = await fetch(`${AUTH_SERVER}/verify?token=${token}`);
    const data = await res.json() as { valid: boolean; user?: Record<string, unknown> };
    ctx.body = { authenticated: data.valid, user: data.user || null };
  } catch {
    ctx.body = { authenticated: false };
  }
});

// GET /logout - 登出
router.get('/logout', async (ctx: Router.RouterContext) => {
  ctx.cookies.set('token', null, { maxAge: 0 });
  ctx.redirect(`${AUTH_SERVER}/logout`);
});

app.use(bodyParser());
app.use(router.routes());
app.use(router.allowedMethods());

// 静态文件服务（Vite 构建产物）
app.use(serve(path.join(__dirname, '..', 'dist')));

// SPA fallback - 所有非 API 路由返回 index.html
app.use(async (ctx) => {
  ctx.type = 'html';
  ctx.body = fs.createReadStream(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[${APP_NAME}] Running on http://localhost:${PORT}`);
});
