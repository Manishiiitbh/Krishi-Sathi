import dotenv from 'dotenv';
import { app } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5001;

app.get('/', (req, res) => res.send('Krishi Sathi Unified Backend Running 🚀'));

app.listen(PORT, () => {
    console.log(`🚀 Krishi Sathi Backend running on http://localhost:${PORT}`);
});
