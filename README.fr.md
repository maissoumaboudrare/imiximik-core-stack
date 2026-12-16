# IMIXIMIK Core Stack

Socle SaaS réutilisable sous licence MIT. L’exemple exécutable utilise Node.js, TypeScript, PostgreSQL, Drizzle et Zod. Le profil de déploiement utilise Docker Compose et Caddy sur un VPS Linux.

[English](README.md) · [Prompt Codex](docs/codex-setup.md) · [Déploiement VPS](docs/deployment.md) · [Modèle de menaces](docs/threat-model.md) · [SEO technique](docs/seo.md)

## Démarrer en local

Avec Node.js 24, exécuter `npm ci --ignore-scripts` puis `npm run dev`. Ouvrir [localhost:3000](http://localhost:3000). La page d’accueil fonctionne sans base. La [configuration PostgreSQL et SMTP](docs/deployment.md) active les codes de connexion, la gestion des sessions, l’administration et le consentement analytics. Stripe et l’IA s’activent selon les besoins du produit.

## Utiliser le socle

Pour un produit existant, documenter d’abord son architecture et appliquer la checklist. Pour un nouveau produit, créer un dépôt depuis ce modèle si l’exemple convient. Hono, Python, Rust ou un produit sans base restent possibles. Pour le profil VPS, le dépôt fournit un proxy HTTPS, des migrations, une base sur un réseau privé et des scripts de sauvegarde hors site, de restauration et de mise à jour.

Exécuter `npm test`, `npm run typecheck` et `npm run build`. Installer Chromium avec `npx --no-install playwright install chromium` puis lancer `npm run test:e2e`. Voir la [procédure de mise à jour](docs/updates.md) et les [crédits](docs/attribution.md).

Utiliser la [checklist Portfolio Ready V1.0](docs/portfolio-ready.md) dès le démarrage du produit et la relire avant sa présentation dans le portfolio. Elle complète le socle technique.
