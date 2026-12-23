import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as {
  projectId: string;
  firestoreDatabaseId?: string;
};

// Initialize Firebase Admin strictly with projectId for ID token verification (no IAM required).
const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });

const OWNER_ADMIN_EMAIL = (
  process.env.OWNER_ADMIN_EMAIL || 'micaelsantana0808@gmail.com'
)
  .trim()
  .toLowerCase();

const app = express();
app.use(express.json({ limit: '256kb' }));
app.set('trust proxy', 1);

// Basic health route
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'vagas-munde' });
});

// Server-side admin verification endpoint.
// Verifies a real Firebase ID Token from Google Sign-In and checks email_verified + owner allowlist.
app.get('/api/admin/verify', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      authorized: false,
      error: 'Token de autenticação ausente.',
    });
    return;
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 8192) {
    res.status(401).json({
      authorized: false,
      error: 'Token de autenticação inválido.',
    });
    return;
  }

  try {
    const decoded = await getAdminAuth(adminApp).verifyIdToken(idToken);
    const email = (decoded.email || '').trim().toLowerCase();
    const emailVerified = decoded.email_verified === true;

    if (!emailVerified || !email || email !== OWNER_ADMIN_EMAIL) {
      res.status(403).json({
        authorized: false,
        error: 'Acesso negado. Esta conta não tem permissão de proprietário.',
      });
      return;
    }

    res.json({
      authorized: true,
      uid: decoded.uid,
      email,
      name: decoded.name || 'Proprietário VAGAS MUNDE',
      role: 'owner',
      verifiedAt: new Date().toISOString(),
    });
  } catch {
    res.status(401).json({
      authorized: false,
      error: 'Sessão inválida ou expirada. Faça login novamente.',
    });
  }
});

// Public metadata endpoint so the server can confirm whether owner email is configured
app.get('/api/admin/status', (_req, res) => {
  res.json({
    authProvider: 'firebase-google',
    admobReady: Boolean(process.env.ADMOB_APP_ID),
  });
});

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VAGAS MUNDE rodando na porta ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});
