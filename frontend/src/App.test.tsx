import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

test('la liste reste accessible sans notifications', async () => {
    const originalFetch = global.fetch;
    const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        headers: { get: () => 'application/json' },
        json: async () => [{ id: 1, title: 'Entraînement', description: 'Exemple', author: 'Club', votes: 0 }]
    });
    global.fetch = fetchMock;
    try {
        render(<App />);
        await waitFor(() => expect(screen.getByText('Entraînement')).toBeInTheDocument());
        expect(screen.queryByText('Activer les notifications')).not.toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalledWith(expect.stringMatching(/subscribe/), expect.anything());
    } finally {
        global.fetch = originalFetch;
    }
});
