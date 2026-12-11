# IMIXIMIK Core Stack

Socle SaaS réutilisable sous licence MIT. Next.js et TypeScript assurent la couche applicative, PostgreSQL et Supabase hébergent les données et l’identité, et Vercel est la cible d’hébergement par défaut.

[English](README.md) · [Prompt Codex](docs/codex-setup.md) · [Modèle de menaces](docs/threat-model.md) · [Déploiement](docs/deployment.md)

## Démarrer en local

Avec Node.js 24 et npm, cloner le [dépôt](https://github.com/maissoumaboudrare/imiximik-core-stack), puis exécuter `npm ci --ignore-scripts`, `cp .env.example .env.local` et `npm run dev`. Ouvrir [localhost:3000](http://localhost:3000). La page d’accueil fonctionne sans compte fournisseur.

[Configurer Supabase en local](docs/deployment.md#local-supabase) active la connexion par code reçu par email, l’état du compte, le résumé administrateur et le consentement analytics. Stripe permet un paiement ponctuel et l’activation d’un droit via webhook. L’API IA fournit une génération de texte avec quotas persistants.

Exécuter `npm test`, `npm run typecheck` et `npm run build`. Installer Chromium avec `npx --no-install playwright install chromium`, puis lancer `npm run test:e2e`. Les [tests SQL](CONTRIBUTING.md) utilisent une base isolée.

## Démarrer un nouveau produit

Créer un dépôt dédié depuis ce modèle, noter le commit amont, puis affecter des environnements fournisseur séparés à chaque produit. La [procédure de mise à jour](docs/updates.md) couvre les migrations et le transfert des correctifs. Consulter aussi la [feuille de route](docs/roadmap.md) et les [crédits](docs/attribution.md).

Utiliser la [checklist Portfolio Ready V1.0](docs/portfolio-ready.md) dès le démarrage du produit et la relire avant sa présentation dans le portfolio. Elle complète le socle technique.
