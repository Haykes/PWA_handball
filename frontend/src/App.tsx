import React, { useEffect, useState } from 'react';
import { Container, CssBaseline, Typography } from '@mui/material';
import SuggestionList from './components/SuggestionList';
import SuggestionForm from './components/SuggestionForm';

interface Suggestion {
    id: number;
    title: string;
    description: string;
    author: string;
    votes: number;
}

const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
};

const App: React.FC = () => {
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

    useEffect(() => {
        const fetchSuggestions = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/suggestions');
                if (!response.ok) {
                    throw new Error('La réponse du réseau n\'était pas correcte');
                }
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    throw new TypeError('La réponse reçue n\'est pas au format JSON');
                }
                const data = await response.json();
                setSuggestions(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des suggestions:', error);
            }
        };
        fetchSuggestions();
    }, []);

    const handleNewSuggestion = (suggestion: Suggestion) => {
        setSuggestions([...suggestions, suggestion]);
    };

    const handleVote = (id: number, vote: number) => {
        fetch(`http://localhost:5000/api/suggestions/${id}/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vote })
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('La réponse du réseau n\'était pas correcte');
                }
                return response.json();
            })
            .then(updatedSuggestion => {
                setSuggestions(suggestions.map(s => (s.id === id ? updatedSuggestion : s)));
            })
            .catch(error => console.error('Erreur lors du vote:', error));
    };

    const [pushKey, setPushKey] = useState<string | null>(null);
    const [pushStatus, setPushStatus] = useState('');

    useEffect(() => {
        if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return;
        fetch('http://localhost:5000/api/vapid-public-key', { cache: 'no-store' })
            .then(response => response.json())
            .then(({ publicKey }) => setPushKey(publicKey))
            .catch(() => setPushKey(null));
    }, []);

    const subscribeUser = async () => {
        if (!pushKey) return;
        try {
            if (await Notification.requestPermission() !== 'granted') {
                setPushStatus('Notifications non autorisées.');
                return;
            }
            const registration = await navigator.serviceWorker.getRegistration();
            if (!registration?.active) throw new Error();
            const key = urlBase64ToUint8Array(pushKey);
            const current = await registration.pushManager.getSubscription();
            const oldKey = current?.options.applicationServerKey;
            if (current && (!oldKey || oldKey.byteLength !== key.length ||
                !new Uint8Array(oldKey).every((byte, i) => byte === key[i]))) {
                await current.unsubscribe();
            }
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: key
            });
            const response = await fetch('http://localhost:5000/api/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(subscription)
            });
            if (!response.ok) throw new Error();
            setPushStatus('Notifications activées pour cette session.');
        } catch {
            setPushStatus('Abonnement impossible. Réessaie après avoir rechargé la page.');
        }
    };

    return (
        <Container component="main" maxWidth="md">
            <CssBaseline />
            <Typography variant="h2" component="h1" gutterBottom>
                Boîte à Idées Handball
            </Typography>
            {pushKey && <button type="button" onClick={subscribeUser}>Activer les notifications</button>}
            {pushStatus && <p role="status">{pushStatus}</p>}
            <SuggestionForm onNewSuggestion={handleNewSuggestion} />
            <SuggestionList suggestions={suggestions} onVote={handleVote} />
        </Container>
    );
};

export default App;
