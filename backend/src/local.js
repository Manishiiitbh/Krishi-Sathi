// Development only. Keep the same port and data directory across restarts.
import 'dotenv/config';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { start } from './server.js';

if (process.env.NODE_ENV === 'production')
    throw new Error('Use npm start in production');
const dbPath = resolve(process.env.LOCAL_DB_PATH || '.mongo-data');
await mkdir(dbPath, { recursive: true });
const replica = await MongoMemoryReplSet.create({
    instanceOpts: [
        { dbPath, port: Number(process.env.LOCAL_DB_PORT || 27018) },
    ],
    replSet: {
        count: 1,
        name: 'rs0',
        ip: '127.0.0.1',
        storageEngine: 'wiredTiger',
    },
});
await start(replica.getUri('krishi_sathi'), () =>
    replica.stop({ doCleanup: false })
);
