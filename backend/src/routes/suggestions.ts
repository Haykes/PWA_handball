import { Router } from 'express';
import { Suggestion } from '../models/Suggestion';
import { notify } from '../web-push';

const router = Router();
const suggestions: Suggestion[] = [];

router.get('/', (_req, res) => {
    res.json(suggestions);
});

router.post('/', (req, res) => {
    const { title, description, author } = req.body || {};
    if (![title, description, author].every(v => typeof v === 'string' && v.trim())) {
        return res.sendStatus(400);
    }
    if (title.length > 200 || author.length > 100 || description.length > 4000) {
        return res.sendStatus(400);
    }
    if (suggestions.length >= 1000) return res.sendStatus(429);
    const suggestion = { id: suggestions.length + 1, title, description, author, votes: 0 };
    suggestions.push(suggestion);
    notify();
    res.status(201).json(suggestion);
});

router.post('/:id/vote', (req, res) => {
    const vote = req.body?.vote;
    if (vote !== 1 && vote !== -1) return res.sendStatus(400);
    const suggestion = suggestions.find(s => s.id === Number(req.params.id));
    if (!suggestion) return res.sendStatus(404);
    suggestion.votes += vote;
    res.json(suggestion);
});

export default router;
