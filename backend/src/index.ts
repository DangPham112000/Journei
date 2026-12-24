import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import path from 'path';
import pinoHttp from 'pino-http';
import { resolvers } from './graphql/resolvers';
import { logger } from './utils/logger';
import { graphqlLoggerPlugin } from './utils/graphqlLogger';
import { getUserFromAuthHeader, type AuthUser } from './auth';
import { MOCK_USER } from './coreUsers';
import { migrateUsersToClerkIds } from './migrateToClerkIds';
import { createMcpRouter } from './mcp';

const typeDefs = readFileSync(path.join(__dirname, 'schema.gql'), 'utf8');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Health check for Docker, the deploy workflow and the external uptime monitor (DAN-65).
// Registered before the request logger so frequent probes do not flood the logs.
// 200 only when MongoDB answers a ping; 503 otherwise. It reveals nothing but the status.
app.get('/health', async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      throw new Error('MongoDB is not connected');
    }
    await mongoose.connection.db.admin().ping();
    res.status(200).json({ status: 'ok' });
  } catch (error) {
    logger.warn({ err: error }, 'Health check failed');
    res.status(503).json({ status: 'unavailable' });
  }
});

// Middleware
app.use(pinoHttp({ logger }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173', // Update with frontend URL if different
}));
// Room for a wardrobe photo (MAX_PHOTO_BYTES in base64). nginx also stops at 1 MB.
app.use(express.json({ limit: '1mb' }));

// TODO: Setup Google Calendar OAuth2 routes here
// Example:
// app.get('/auth/google', ...);
// app.get('/auth/google/callback', ...);

async function startServer() {
  // Connect to MongoDB
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/journey-planner';
    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB');
  } catch (error) {
    logger.error({ err: error }, 'Error connecting to MongoDB');
  }
  try {
    // DAN-93: plans reference users by Clerk id; the old users collection goes away.
    await migrateUsersToClerkIds();
  } catch (error) {
    logger.error({ err: error }, 'DAN-93: migrating users to Clerk ids failed');
  }

  const isMockMode = process.env.MOCK_MODE === 'true';
  if (!isMockMode && !process.env.CLERK_SECRET_KEY) {
    logger.warn('CLERK_SECRET_KEY not set; every request will be unauthenticated');
  }

  // Initialize Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [graphqlLoggerPlugin],
  });

  await server.start();

  // Apply GraphQL middleware
  app.use('/graphql', expressMiddleware(server, {
    context: async ({ req, res }) => {
      let user: AuthUser | null;
      if (isMockMode) {
        // Mock Mode has no Clerk: every request is the seeded mock user.
        user = { id: MOCK_USER.clerkId, email: MOCK_USER.email, name: MOCK_USER.name ?? '' };
      } else {
        user = await getUserFromAuthHeader(req.headers.authorization);
      }
      return { user, req, res };
    },
  }));

  // MCP server: lets users connect their own AI agent (Claude, Cursor, ...)
  app.use(createMcpRouter());

  app.listen(PORT, () => {
    logger.info(`Server is running at http://localhost:${PORT}`);
    logger.info(`GraphQL endpoint at http://localhost:${PORT}/graphql`);
    logger.info(`MCP endpoint at http://localhost:${PORT}/mcp`);
  });
}

startServer().catch((error) => {
  logger.fatal({ err: error }, 'Failed to start server');
  process.exit(1);
});
