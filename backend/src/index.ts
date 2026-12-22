import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import suggestionRoutes from './routes/suggestions';
import { publicKey, subscribe } from './web-push';

const app = express();
const port = Number(process.env.PORT || 5000);
const origin = 'http://localhost:3000';

app.disable('x-powered-by');
app.use((req, res, next) => {
    if (!['localhost', '127.0.0.1'].includes(req.hostname)) {
        res.sendStatus(403);
        return;
    }
    res.set('Cache-Control', 'no-store');
    if (req.headers.origin && req.headers.origin !== origin) {
        res.sendStatus(403);
        return;
    }
    next();
});
app.use(cors({ origin }));
app.use(express.json({ limit: '16kb' }));
app.use('/api/suggestions', suggestionRoutes);
app.get('/api/vapid-public-key', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ publicKey });
});
app.post(['/api/subscribe', '/api/suggestions/subscribe'], (req, res) => {
    if (!publicKey) return res.sendStatus(503);
    if (!subscribe(req.body)) return res.sendStatus(400);
    res.status(201).json({});
});

app.use((err: { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    res.sendStatus(err.status === 400 || err.status === 413 ? err.status : 500);
});

app.listen(port, process.env.HOST || '127.0.0.1', () => console.log('API démarrée sur le port', port));
