const fs = require('node:fs');
const path = require('node:path');
const webPush = require('web-push');

const subject = process.argv[2] || '';
if (!/^mailto:[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(subject)) {
    console.error('Usage : node generate-vapid-keys.js mailto:contact@example.org');
    process.exit(1);
}

const { publicKey, privateKey } = webPush.generateVAPIDKeys();
const lines = [
    'VAPID_SUBJECT=' + subject,
    'VAPID_PUBLIC_KEY=' + publicKey,
    'VAPID_PRIVATE_KEY=' + privateKey
];
try {
    fs.writeFileSync(path.join(__dirname, '.env.local'), lines.join('\n') + '\n', {
        flag: 'wx',
        mode: 0o600
    });
    console.log('Configuration enregistrée dans backend/.env.local.');
} catch (error) {
    console.error(error.code === 'EEXIST' ? 'Le fichier .env.local existe déjà.' : 'Écriture impossible.');
    process.exitCode = 1;
}
