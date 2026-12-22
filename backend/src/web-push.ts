import { createECDH } from 'node:crypto';
import webPush, { PushSubscription } from 'web-push';

const { VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
export const publicKey = VAPID_PUBLIC_KEY || null;

if (publicKey || VAPID_SUBJECT || VAPID_PRIVATE_KEY) {
    if (!publicKey || !VAPID_SUBJECT || !VAPID_PRIVATE_KEY) {
        throw new Error('Configuration VAPID incomplète.');
    }
    try {
        const pair = createECDH('prime256v1');
        pair.setPrivateKey(Buffer.from(VAPID_PRIVATE_KEY, 'base64url'));
        if (!pair.getPublicKey().equals(Buffer.from(publicKey, 'base64url'))) {
            throw new Error();
        }
        webPush.setVapidDetails(VAPID_SUBJECT, publicKey, VAPID_PRIVATE_KEY);
    } catch {
        throw new Error('Configuration VAPID incorrecte.');
    }
}

const hosts = new Set(['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com']);
const subscriptions = new Map<string, PushSubscription>();

export function subscribe(value: unknown): boolean {
    if (!publicKey || !value || typeof value !== 'object') return false;
    const { endpoint, keys } = value as PushSubscription;
    if (typeof endpoint !== 'string' || endpoint.length > 2048 ||
        typeof keys?.auth !== 'string' || !/^[\w-]{22}$/.test(keys.auth) ||
        typeof keys.p256dh !== 'string' || !/^[\w-]{87}$/.test(keys.p256dh)) return false;
    try {
        const url = new URL(endpoint);
        if (url.protocol !== 'https:' || !hosts.has(url.hostname) || url.port ||
            url.username || url.password || url.hash || url.href !== endpoint) return false;
        if (subscriptions.size >= 100 && !subscriptions.has(endpoint)) return false;
        subscriptions.set(endpoint, { endpoint, keys: { auth: keys.auth, p256dh: keys.p256dh } });
        return true;
    } catch {
        return false;
    }
}

export function notify(): void {
    const payload = JSON.stringify({ title: 'Handball', body: 'Une nouvelle idée est disponible.' });
    for (const [endpoint, subscription] of subscriptions) {
        webPush.sendNotification(subscription, payload, { timeout: 5000 })
            .catch(error => {
                if (error.statusCode === 404 || error.statusCode === 410) subscriptions.delete(endpoint);
            });
    }
}
