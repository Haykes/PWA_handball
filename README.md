# Boîte à idées pour un club de handball

Dans cette application de cours, les membres d’un club peuvent proposer une idée et voter pour les suggestions depuis une interface React.

## Ce que j’ai appris

J’ai appris à répercuter dans la liste le score renvoyé par l’API Express et à distinguer le rôle de la page de celui du service worker pour les notifications.

## Démarrage local

Avec Docker Compose 2.24 ou plus récent, lancer `docker compose up --build` puis ouvrir [localhost:3000](http://localhost:3000). L’API écoute sur le port 5000. Les idées, les votes et les abonnements restent en mémoire et disparaissent au redémarrage du serveur. Aucun compte n’est nécessaire pour cette démonstration locale.

Le [formulaire](frontend/src/components/SuggestionForm.tsx) transmet l’idée aux [routes Express](backend/src/routes/suggestions.ts). Le navigateur reprend le nombre de votes calculé par le serveur.

## Notifications facultatives

Le vote fonctionne sans clé. Pour essayer les notifications, remplacer l’adresse d’exemple par une adresse de contact valide et lancer depuis la racine du dépôt les commandes suivantes.

```sh
docker compose run --rm --no-deps backend node generate-vapid-keys.js mailto:contact@example.org
docker compose up -d --force-recreate backend
```

Le générateur écrit `backend/.env.local` sans afficher les clés ni écraser un fichier existant. Ce fichier reste hors de Git et des images Docker. L’API transmet uniquement la clé publique au navigateur.

Cliquer ensuite sur **Activer les notifications**. Après un changement de clés, renouveler l’abonnement depuis ce bouton. [Le serveur](backend/src/web-push.ts) accepte les points de terminaison de notification Google, Mozilla et Apple. Le [service worker](frontend/public/service-worker.ts) affiche un message générique sans le nom de l’auteur ni le contenu de l’idée.

Auteur · [Haykes](https://github.com/Haykes)

Licence indiquée dans le projet d’origine · MIT

Pour l’essai local, utiliser Node.js 24 ou les images Docker du projet. Le profil facultatif `db` utilise PostgreSQL 17 et un volume de test neuf. Définir `POSTGRES_PASSWORD` avant de démarrer ce profil. Le serveur de suggestions fonctionne sans base.
