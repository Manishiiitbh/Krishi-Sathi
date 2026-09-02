import { once } from 'node:events';
import { app } from './app.js';
import { connect } from './database.js';

export async function start(uri, stopDatabase = async () => {}) {
    const port = Number(process.env.PORT || 5001);
    let server;
    async function shutdown() {
        if (server?.listening)
            await new Promise((resolve) => server.close(resolve));
        await app.locals.db?.client.close();
        await stopDatabase();
    }
    try {
        app.locals.db = await connect(uri);
        server = app.listen(port);
        await once(server, 'listening');
        console.log('Krishi Sathi listening on port', port);
        for (const signal of ['SIGTERM', 'SIGINT'])
            process.once(signal, shutdown);
    } catch (error) {
        if (error.code === 'EADDRINUSE') {
            console.error('API port %d is already in use.', port);
        } else if (error.name === 'MongoServerSelectionError') {
            console.error(
                'MongoDB is unreachable or has no primary. Check MONGODB_URI and the replica set. For local development use npm run dev.'
            );
        } else {
            console.error('Backend startup failed:', error.code || error.name);
        }
        await shutdown();
        process.exitCode = 1;
    }
}
