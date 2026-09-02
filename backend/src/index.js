import 'dotenv/config';
import { createConnection } from 'node:net';
import { start } from './server.js';

const port = Number(process.env.LOCAL_DB_PORT || 27017);
const localUri = `mongodb://127.0.0.1:${port}/krishi_sathi?replicaSet=rs0`;
const uri = process.env.MONGODB_URI || localUri;

// Only start our bundled replica set when the development port is unused.
// Never substitute a new database for an unavailable custom deployment.
function localPortIsClosed() {
    return new Promise((resolve) => {
        const socket = createConnection({ host: '127.0.0.1', port });
        socket.once('connect', () => {
            socket.destroy();
            resolve(false);
        });
        socket.once('error', (error) => resolve(error.code === 'ECONNREFUSED'));
    });
}

if (
    process.env.npm_lifecycle_event === 'dev' &&
    process.env.NODE_ENV !== 'production' &&
    uri === localUri &&
    (await localPortIsClosed())
) {
    console.log('Starting the local MongoDB replica set on port', port);
    await import('./local.js');
} else {
    await start(uri);
}
