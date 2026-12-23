import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';

import adminLoginHandler from './api/admin/login';
import adminLogoutHandler from './api/admin/logout';
import adminSessionHandler from './api/admin/session';
import adminChangePinHandler from './api/admin/change-pin';
import adminMembersHandler from './api/admin/members/index';
import adminMemberByIdHandler from './api/admin/members/[id]';
import adminMembersReorderHandler from './api/admin/members/reorder';
import adminDepartmentsHandler from './api/admin/departments';
import adminUploadPhotoHandler from './api/admin/upload-photo';

dotenv.config();

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '6mb' }));

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mirror Vercel Serverless /api/admin/* endpoints for local development and self-hosted start
app.post('/api/admin/login', (req, res) => adminLoginHandler(req, res));
app.post('/api/admin/logout', (req, res) => adminLogoutHandler(req, res));
app.get('/api/admin/session', (req, res) => adminSessionHandler(req, res));
app.post('/api/admin/change-pin', (req, res) => adminChangePinHandler(req, res));

app.post('/api/admin/members/reorder', (req, res) => adminMembersReorderHandler(req, res));
app.get('/api/admin/members', (req, res) => adminMembersHandler(req, res));
app.post('/api/admin/members', (req, res) => adminMembersHandler(req, res));
app.patch('/api/admin/members/:id', (req, res) => {
  req.query = { ...req.query, id: req.params.id };
  return adminMemberByIdHandler(req, res);
});
app.delete('/api/admin/members/:id', (req, res) => {
  req.query = { ...req.query, id: req.params.id };
  return adminMemberByIdHandler(req, res);
});

app.get('/api/admin/departments', (req, res) => adminDepartmentsHandler(req, res));
app.post('/api/admin/departments', (req, res) => adminDepartmentsHandler(req, res));
app.post('/api/admin/upload-photo', (req, res) => adminUploadPhotoHandler(req, res));

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
