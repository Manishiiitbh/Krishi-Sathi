import 'dotenv/config';
import { start } from './server.js';

await start(
    process.env.MONGODB_URI ||
        'mongodb://127.0.0.1:27017/krishi_sathi?replicaSet=rs0'
);
