// server.js — точка входу
import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { connectDB } from './db.js';
import authRoutes from './routes/auth.js';
import characterRoutes from './routes/characters.js';

const fastify = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'HH:MM:ss' },
    },
  },
});

// ── CORS ────────────────────────────────────────────────
await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

// ── JWT ─────────────────────────────────────────────────
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev_secret_change_in_production',
});

// Декоратор authenticate — використовується як preHandler у роутах
fastify.decorate('authenticate', async function (req, reply) {
  try {
    await req.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Не авторизовано' });
  }
});

// ── ROUTES ──────────────────────────────────────────────
await fastify.register(authRoutes,      { prefix: '/api/auth' });
await fastify.register(characterRoutes, { prefix: '/api/characters' });

// Health check
fastify.get('/api/health', async () => ({ ok: true, time: new Date().toISOString() }));

// ── START ───────────────────────────────────────────────
try {
  await connectDB();
  const port = Number(process.env.PORT) || 3000;
  await fastify.listen({ port, host: '0.0.0.0' });
  console.log(`🚀 Сервер запущено на порту ${port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
