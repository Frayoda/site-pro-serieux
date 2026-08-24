# Aurea — site professionnel de soumissions

Application Next.js prête pour la production : formulaire public, validation frontend et backend, PostgreSQL, numérotation séquentielle concurrente, notification Discord par webhook serveur, interface admin authentifiée, pages légales avec placeholders, et documentation de déploiement.

Le nom **Aurea** est une identité placeholder. Changez `NEXT_PUBLIC_COMPANY_NAME` et le logo dans `public/logo.svg` / `components/Logo.tsx`.

---

## Architecture

```
Visiteur
  → Next.js (App Router, TypeScript, Tailwind)
  → POST /api/submissions  (validation Zod, rate limit, origin check, honeypot)
  → PostgreSQL / Prisma    (transaction : compteur atomique + insertion)
  → Discord Incoming Webhook (serveur uniquement, secret jamais exposé au navigateur)
  → JSON { success, submissionNumber }

Admin
  → /admin/login  (identifiants .env, cookie httpOnly signé)
  → /admin        (liste, recherche, filtres)
```

### Stack

| Couche | Choix | Pourquoi |
| --- | --- | --- |
| Frontend / backend | Next.js 15 App Router | Un seul projet déployable, API routes côté serveur |
| Langage | TypeScript | Contrats explicites entre formulaire, API et Prisma |
| Styles | Tailwind CSS | Design system cohérent, responsive mobile-first |
| Base | PostgreSQL | Compteur atomique, contraintes uniques, production |
| ORM | Prisma | Schéma versionné, migrations, client typé |
| Validation | Zod | Même règles métier réutilisables, messages FR |
| Téléphone | libphonenumber-js | Formats internationaux, normalisation E.164 |
| Auth admin | jose (JWT httpOnly) | Session signée sans secret dans le frontend |
| Notifications | Discord Incoming Webhook | Suffisant pour pousser un message dans un salon |

Un bot Discord complet n’est pas nécessaire : le site n’écoute aucun événement Discord.

### Structure

```
app/
  (site)/                          Pages publiques + header/footer
  admin/                           Interface interne
  api/submissions/                 POST formulaire
  api/admin/                       Login / logout / liste
  api/cron/discord-retry/          Relance Discord
  layout.tsx, robots.ts, sitemap.ts, icon.tsx, opengraph-image.tsx
components/                        UI publique et admin
lib/                               Validation, téléphone, sécurité, Prisma
server/                            Soumissions, Discord, auth, rate limit
prisma/                            Schéma + migration initiale
public/logo.svg
```

### Numérotation

Table `Counter` + requête atomique :

```sql
INSERT INTO "Counter" ("id", "value")
VALUES ('submissions', 1)
ON CONFLICT ("id")
DO UPDATE SET "value" = "Counter"."value" + 1
RETURNING "value";
```

Exécutée dans la même transaction que l’insertion. Deux envois simultanés reçoivent deux numéros distincts.

### Discord si indisponible

1. La soumission est quand même enregistrée (`discordStatus = pending`).
2. L’utilisateur voit un succès et son numéro.
3. Un retry immédiat (jusqu’à 3 tentatives) est tenté.
4. Un cron Vercel (`*/5 * * * *`) rappelle `/api/cron/discord-retry`.
5. Après 12 échecs, le statut passe à `failed` (visible dans `/admin`).

---

## 1. Prérequis

- Node.js 20+
- npm 10+
- Un projet PostgreSQL (Docker local, Neon, Supabase, Vercel Postgres, etc.)
- Un serveur Discord et un salon privé
- Un compte Vercel (ou équivalent) pour la production

---

## 2. Installation locale

Dans le dossier du projet :

```bash
copy .env.example .env.local
```

Sous macOS / Linux :

```bash
cp .env.example .env.local
```

Générez un secret admin :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Collez-le dans `AUTH_SECRET` (32 caractères minimum). Renseignez aussi `ADMIN_USERNAME` et `ADMIN_PASSWORD`.

Installez les dépendances :

```bash
npm install
```

---

## 3. Base de données locale (Docker)

Si Docker Desktop est installé :

```bash
docker compose up -d
```

Dans `.env.local` :

```env
DATABASE_URL="postgresql://aurea:aurea@localhost:5432/aurea?schema=public"
```

Puis :

```bash
npx prisma migrate deploy
```

En développement, vous pouvez aussi utiliser :

```bash
npx prisma migrate dev
```

Vérifier le schéma :

```bash
npx prisma studio
```

Sans Docker, créez une base PostgreSQL managée (Neon, Supabase, etc.), copiez l’URL, puis lancez `npx prisma migrate deploy`.

---

## 4. Lancer le site en local

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

- Formulaire public : `/`
- Admin : [http://localhost:3000/admin](http://localhost:3000/admin)
- Pages légales : `/mentions-legales`, `/politique-de-confidentialite`, `/conditions-d-utilisation`

---

## 5. Variables d’environnement

Voir `.env.example`. Les secrets ne doivent **jamais** être commités, collés dans le frontend, GitHub, Discord public ou un chat.

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | PostgreSQL |
| `DISCORD_WEBHOOK_URL` | Webhook Incoming Discord |
| `NEXT_PUBLIC_SITE_URL` | URL publique, sans slash final |
| `NEXT_PUBLIC_COMPANY_NAME` | Nom affiché |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact affiché |
| `NEXT_PUBLIC_DPO_EMAIL` | Contact droits RGPD |
| `AUTH_SECRET` | Signature des sessions admin |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Accès `/admin` |
| `FORM_ENABLED` | `true` / `false` pour couper le formulaire |
| `PRIVACY_POLICY_VERSION` | Version acceptée au consentement |
| `RATE_LIMIT_PER_HOUR` | Plafond par IP hachée |
| `CRON_SECRET` | Autorisation du cron Discord |

---

## 6. Discord — procédure complète

Ne publiez jamais l’URL du webhook.

### 6.1 Créer un serveur

1. Ouvrez Discord (application ou navigateur).
2. Cliquez sur le `+` dans la barre de serveurs.
3. Choisissez **Créer mon propre serveur**, puis un nom (ex. `Équipe interne`).
4. Invitez uniquement les membres habilités.

### 6.2 Créer le salon de réception

1. Clic droit sur le serveur → **Créer un salon**.
2. Type : **salon textuel**.
3. Nom suggéré : `soumissions`.
4. Dans **Autorisations**, retirez `@everyone` (lecture/écriture) si le salon doit rester interne.
5. Accordez l’accès seulement à votre équipe.

### 6.3 Créer le webhook

1. Ouvrez le salon `soumissions`.
2. **Paramètres du salon** (roue dentée) → **Intégrations** → **Webhooks**.
3. **Nouveau webhook**.
4. Nommez-le par exemple `Site — soumissions`.
5. Vérifiez que le salon cible est bien `soumissions`.
6. Cliquez sur **Copier l’URL du webhook**.

Format attendu : `https://discord.com/api/webhooks/ID/TOKEN`

### 6.4 Où placer l’URL

Uniquement dans les variables d’environnement serveur :

- local : `.env.local` → `DISCORD_WEBHOOK_URL=`
- production : panneau Vercel → Settings → Environment Variables

Jamais dans `components/`, `app/page.tsx`, le JavaScript du navigateur, GitHub, ou une issue publique.

### 6.5 Tester l’envoi

1. `npm run dev`
2. Envoyez le formulaire Test 1 (voir plus bas).
3. Le salon Discord doit afficher un embed : n° de soumission, prénom, nom, téléphone, opérateur, date, id technique.
4. L’admin (`/admin`) doit montrer `discordStatus = sent`.

### 6.6 Changer de salon plus tard

1. Paramètres du webhook existant → changer le salon cible.
2. Ou créer un nouveau webhook dans le nouveau salon, remplacer `DISCORD_WEBHOOK_URL`, **supprimer l’ancien webhook**.

### 6.7 Révoquer un webhook fuité

1. Paramètres du salon → Intégrations → Webhooks.
2. **Supprimer le webhook** (l’ancienne URL cesse de fonctionner).
3. Créer un nouveau webhook.
4. Mettre à jour `DISCORD_WEBHOOK_URL` en local et en production.
5. Redéployer ou relancer le serveur pour recharger les variables.
6. Considérez l’URL fuitée comme un secret compromis.

---

## 7. Déploiement production (Vercel + PostgreSQL)

### 7.1 Base managée

Créez une base PostgreSQL (Vercel Postgres, Neon, Supabase). Copiez l’URL.

### 7.2 Projet Vercel

1. Poussez le code sur un dépôt **privé** GitHub/GitLab (jamais de `.env.local`).
2. [vercel.com](https://vercel.com) → Add New → Project → importez le dépôt.
3. Framework : Next.js (détecté).
4. Build command : `prisma generate && next build` (déjà dans `package.json`).
5. Ajoutez toutes les variables d’environnement (Production, Preview, Development si besoin).
6. `NEXT_PUBLIC_SITE_URL` = `https://votre-domaine.fr` (sans slash final).
7. Déployez.

### 7.3 Migrations production

Après le premier déploiement, depuis votre machine avec `DATABASE_URL` de production (ou dans le terminal Vercel) :

```bash
npx prisma migrate deploy
```

Ne lancez pas `prisma migrate dev` sur la base de production.

### 7.4 Cron Discord

`vercel.json` appelle `/api/cron/discord-retry` toutes les 5 minutes. Sur Vercel, le header `Authorization: Bearer CRON_SECRET` est envoyé automatiquement si `CRON_SECRET` est défini. Vérifiez la documentation Vercel Cron de votre plan.

---

## 8. Nom de domaine

1. Vercel → Project → Settings → Domains.
2. Ajoutez `www.votre-domaine.fr` et `votre-domaine.fr`.
3. Chez votre registrar, créez les enregistrements indiqués (souvent CNAME vers `cname.vercel-dns.com`).
4. Attendez la propagation DNS.
5. Mettez à jour `NEXT_PUBLIC_SITE_URL` avec l’URL canonique, puis redéployez.

---

## 9. HTTPS

Sur Vercel, HTTPS et le certificat Let’s Encrypt sont activés automatiquement une fois le domaine vérifié. Forcez la redirection HTTPS (comportement par défaut). N’exposez pas le site en HTTP en production.

Les en-têtes `Strict-Transport-Security` sont déjà configurés dans `next.config.ts`.

---

## 10. Désactiver le formulaire / supprimer des données

Couper temporairement les collectes :

```env
FORM_ENABLED=false
```

Supprimer une soumission (après demande d’exercice de droits) :

```sql
DELETE FROM "Submission" WHERE "submissionNumber" = 154;
-- ou
DELETE FROM "Submission" WHERE id = 'clxxxxxxxxxx';
```

Le compteur **n’est pas** réutilisé : le prochain numéro continue (155, 156…). C’est voulu.

Politique de conservation : indiquez la durée réelle dans les pages légales (`LEGAL_PLACEHOLDERS.retention` dans `lib/site.ts`).

---

## 11. Checklist avant mise en ligne

- [ ] `.env` / `.env.local` absents du dépôt
- [ ] `AUTH_SECRET` unique et long
- [ ] Mot de passe admin fort, distinct de tout autre compte
- [ ] `DATABASE_URL` de production renseignée
- [ ] `npx prisma migrate deploy` exécuté
- [ ] Webhook Discord dans les variables serveur uniquement
- [ ] Salon Discord privé, accès limité à l’équipe
- [ ] `NEXT_PUBLIC_SITE_URL` = URL HTTPS finale
- [ ] `FORM_ENABLED=true`
- [ ] Logo et nom d’entreprise personnalisés
- [ ] Placeholders `[À COMPLÉTER : …]` remplacés dans les pages légales
- [ ] E-mails de contact / DPO réels
- [ ] Tests 1 et 2 OK, numéros #1 puis #2
- [ ] Notification Discord reçue
- [ ] `/admin` inaccessible sans login
- [ ] Formulaire lisible en 320px, 768px et 1440px
- [ ] HTTPS actif sur le domaine
- [ ] `robots.txt` interdit `/admin` et `/api`

---

## 12. Procédure de test

### Test 1

- Prénom : `Jean`
- Nom : `Dupont`
- Téléphone : `+33612345678`
- Opérateur : Orange
- Cocher le consentement

Attendu : succès, **Soumission #1**, embed Discord, ligne dans `/admin`.

### Test 2

- Prénom : `Marie`
- Nom : `Martin`
- Téléphone : `+33687654321`
- Opérateur : SFR

Attendu : **Soumission #2**.

### Autres cas

| Cas | Attendu |
| --- | --- |
| Champ vide | Erreur de champ, pas d’insertion |
| Numéro invalide (`123`) | Erreur téléphone |
| Opérateur hors liste (API) | 400 |
| Double clic Envoyer | Un seul enregistrement |
| Spam (plus de `RATE_LIMIT_PER_HOUR`) | 429 |
| Requête API directe sans Origin | 403 |
| XSS dans le prénom (`<script>`) | Rejet (caractères non autorisés) |
| Discord coupé (mauvais webhook) | Succès site + `discord_pending` |
| Base coupée | Message d’erreur générique, pas de secret exposé |
| Mobile 320–430px | Formulaire utilisable, menu hamburger |

### Test API (doit échouer sans Origin de confiance)

```bash
curl -X POST http://localhost:3000/api/submissions -H "Content-Type: application/json" -d "{\"firstName\":\"Jean\",\"lastName\":\"Dupont\",\"phone\":\"+33612345678\",\"operator\":\"orange\",\"consent\":true}"
```

---

## Identité visuelle

- Fond pierre `#f4f1eb`
- Texte encre `#14171c`
- Accent forêt `#1c4a43`
- Accent or discret `#9a7b4f`
- Typo : Plus Jakarta Sans + Newsreader

Remplacez le monogramme dans `components/Logo.tsx` et `public/logo.svg` par votre logo.

---

## Licence et responsabilité

Ce projet est un socle technique. Les textes juridiques sont des **placeholders**. Faites valider mentions légales, politique de confidentialité et conservation des données par un conseil compétent avant toute collecte réelle.
