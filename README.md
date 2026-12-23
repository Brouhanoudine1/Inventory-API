# API de gestion d'inventaire

API REST développée avec **Node.js**, **Express** et **MongoDB/Mongoose** pour gérer des utilisateurs, des produits, des commandes et l'importation de produits depuis des fichiers CSV.

La documentation interactive Swagger est disponible lorsque l'application est démarrée, ainsi qu'une documentation OpenAPI générée à partir des annotations présentes dans les routes.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Architecture technique](#architecture-technique)
- [Structure du projet](#structure-du-projet)
- [Prérequis](#prérequis)
- [Installation locale](#installation-locale)
- [Configuration](#configuration)
- [Démarrage](#démarrage)
- [Documentation API](#documentation-api)
- [Routes principales](#routes-principales)
- [Modèles de données](#modèles-de-données)
- [Sécurité](#sécurité)
- [Docker](#docker)
- [Import CSV](#import-csv)
- [Tests](#tests)
- [Dépannage](#dépannage)

## Fonctionnalités

- Inscription utilisateur avec vérification par code OTP envoyé par e-mail.
- Connexion utilisateur et émission d'un jeton JWT.
- Renvoi de code OTP avec limitation temporelle.
- Gestion des rôles utilisateur/admin.
- Protection de certaines opérations sensibles avec JWT et contrôle de rôle.
- Création, consultation, recherche, modification et suppression de produits.
- Création groupée de produits.
- Création, consultation, recherche, modification et suppression de commandes.
- Mise à jour du stock lors de la création ou modification des commandes.
- Importation de produits à partir d'un fichier CSV.
- Pagination des listes et recherches de produits.
- Documentation Swagger/OpenAPI.
- Protection HTTP avec Helmet, CORS, validation Zod et limitation du débit.

## Architecture technique

- **Runtime :** Node.js
- **Framework HTTP :** Express 5
- **Base de données :** MongoDB avec Mongoose
- **Authentification :** JWT et mots de passe hachés avec bcrypt
- **Validation :** Zod
- **E-mail :** Nodemailer
- **Import CSV :** Multer et csv-parser
- **Documentation :** swagger-jsdoc et swagger-ui-express
- **Sécurité HTTP :** Helmet, CORS et express-rate-limit
- **Développement :** nodemon

L'application suit une organisation en couches : routes, contrôleurs, services, modèles, validations et middlewares.

## Structure du projet

```text
Inventory-API/
├── app.js                 # Configuration Express et déclarations des middlewares/routes
├── index.js               # Point d'entrée, connexion MongoDB et démarrage du serveur
├── package.json
├── Dockerfile
├── config/
│   ├── database.js        # Connexion Mongoose
│   └── swagger.js         # Configuration Swagger/OpenAPI
├── routes/                # Définition des endpoints
├── controllers/           # Réception des requêtes et réponses HTTP
├── services/              # Logique métier et accès aux données
├── models/                # Schémas Mongoose
├── validations/           # Schémas de validation Zod
└── Middlewares/           # Authentification, rôles, validation et erreurs
```

## Prérequis

- Node.js 18 ou supérieur recommandé (l'image Docker utilise Node.js 22).
- npm.
- Une instance MongoDB accessible (MongoDB local ou MongoDB Atlas).
- Un compte SMTP pour l'envoi des OTP.
- Optionnel : Docker et Docker Compose.

## Installation locale

Depuis la racine du projet :

```bash
npm install
```

Pour une installation reproductible basée sur le verrouillage npm :

```bash
npm ci
```

## Configuration

Créez un fichier `.env` à la racine, ou adaptez celui déjà utilisé, avec les variables suivantes :

```dotenv
MONGO_URI=mongodb://<utilisateur>:<mot-de-passe>@<hote>:<port>/<base>
PORT=3000

JWT_SECRET=<secret-long-aleatoire>

SMTP_HOST=<serveur-smtp>
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=<adresse-utilisee-pour-s-identifier>
SMTP_PASS=<mot-de-passe-ou-mot-de-passe-dapplication>
SMTP_FROM=<adresse-expediteur>
```

Variables attendues :

| Variable | Description |
| --- | --- |
| `MONGO_URI` | Chaîne de connexion MongoDB/Mongoose. |
| `PORT` | Port d'écoute Express. |
| `JWT_SECRET` | Clé utilisée pour signer et vérifier les JWT. |
| `SMTP_HOST` | Nom d'hôte du serveur SMTP. |
| `SMTP_PORT` | Port SMTP (par exemple 465 ou 587). |
| `SMTP_SECURE` | Utiliser une connexion sécurisée (généralement `true` avec le port 465). |
| `SMTP_USER` | Identifiant utilisé pour se connecter au serveur SMTP. |
| `SMTP_PASS` | Mot de passe ou mot de passe d'application SMTP. |
| `SMTP_FROM` | Adresse affichée comme expéditeur des OTP. |

Pour MongoDB Atlas, utilisez une chaîne de connexion de type `mongodb+srv://...`.

> Ne jamais mettre de véritables identifiants dans un README ou committer le fichier `.env`. Si des secrets ont déjà été exposés, révoquez-les puis générez de nouveaux secrets.

## Démarrage

Mode développement avec rechargement automatique :

```bash
npm run dev
```

Mode normal :

```bash
node index.js
```

L'application tente d'abord de se connecter à MongoDB. Le serveur n'est lancé qu'après une connexion réussie.

En cas de configuration locale par défaut :

- API : `http://localhost:3000`
- Swagger : `http://localhost:3000/api-docs`

## Documentation API

Swagger UI est monté sur `/api-docs`.

La spécification OpenAPI est construite depuis les commentaires JSDoc des fichiers `routes/*.js` et utilise le serveur local `http://localhost:3000/api`. Certaines routes Swagger peuvent donc être affichées relativement à ce préfixe.

Pour les endpoints protégés dans Swagger, utilisez le schéma HTTP Bearer avec un jeton obtenu lors de la connexion :

```text
Authorization: Bearer <token-jwt>
```

## Routes principales

Tous les préfixes ci-dessous sont ceux configurés dans [app.js](app.js).

### Authentification

Préfixe : `/api/auth`

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Inscrire un utilisateur et envoyer un OTP. |
| POST | `/api/auth/verify-otp` | Vérifier l'e-mail avec un OTP. |
| POST | `/api/auth/login` | Se connecter et obtenir un JWT. |
| POST | `/api/auth/resend-otp` | Renvoyer un OTP. |

Exemple d'inscription :

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Utilisateur","email":"utilisateur@example.com","password":"MotDePasse123!"}'
```

Exemple de vérification :

```bash
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"utilisateur@example.com","otp":"123456"}'
```

Exemple de connexion :

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"utilisateur@example.com","password":"MotDePasse123!"}'
```

### Produits

Préfixe : `/api`

| Méthode | Route | Protection | Description |
| --- | --- | --- | --- |
| POST | `/api/product` | — | Créer un produit. |
| GET | `/api/products?page=1&limit=10` | — | Lister les produits avec pagination. |
| GET | `/api/product/search?name=&price=&category=&page=1&limit=10` | — | Rechercher des produits. |
| GET | `/api/product/:id` | — | Consulter un produit. |
| PUT | `/api/product/:id` | — | Modifier un produit. |
| DELETE | `/api/product/:id` | JWT + rôle `admin` | Supprimer un produit. |
| POST | `/api/products/bulk` | — | Créer plusieurs produits en une requête. |

Exemple de produit :

```json
{
  "name": "Ordinateur HP",
  "price": 250000,
  "stock": 10,
  "description": "Ordinateur performant",
  "category": "Electronique"
}
```

### Commandes

Préfixe : `/api`

| Méthode | Route | Protection | Description |
| --- | --- | --- | --- |
| POST | `/api/order` | — | Créer une commande. |
| GET | `/api/orders` | — | Lister les commandes. |
| GET | `/api/order/search?customer=&page=1&limit=10` | — | Rechercher des commandes par client. |
| GET | `/api/order/:id` | — | Consulter une commande. |
| PUT | `/api/order/:id` | — | Modifier une commande en attente. |
| DELETE | `/api/order/:id` | JWT + rôle `admin` | Supprimer une commande en attente. |
| POST | `/api/order/bulk` | — | Créer plusieurs commandes en une requête. |

Exemple de création de commande :

```json
{
  "customer": "Brouhane",
  "product": "<identifiant-mongodb-du-produit>",
  "quantity": 2
}
```

Lors de la création d'une commande, le stock disponible doit être suffisant. Le stock du produit est décrémenté de la quantité commandée.

### Import

Préfixe : `/api/imports`

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/imports` | Importer des produits depuis un fichier CSV (`multipart/form-data`, champ `file`). |

## Modèles de données

### Utilisateur

- `name`
- `email`, unique et normalisée en minuscules
- `passwordHash`
- `isVerified`
- `otpHash`, `otpExpiresAt`, `otpAttempts`, `otpLastSentAt`
- `role` : `user` ou `admin`
- Horodatages `createdAt` et `updatedAt`

### Produit

- `name`
- `price`, minimum 1
- `stock`, minimum 0 et entier
- `description`
- `category`
- Horodatages `createdAt` et `updatedAt`

### Commande

- `customer`
- référence vers un produit
- `quantity`, minimum 1
- `status` : `pending`, `validated` ou `cancelled`
- `orderDate`

## Sécurité

Les mécanismes présents dans le projet sont :

- mots de passe hachés avec bcrypt ;
- OTP hachés et durée de validité limitée ;
- jetons JWT expirant après une heure ;
- vérification JWT sur les suppressions de produits et commandes ;
- contrôle du rôle `admin` sur ces suppressions ;
- Helmet pour les en-têtes HTTP ;
- CORS limité à `http://localhost:5173` ;
- limitation globale à 10 requêtes par minute ;
- limitation du login à 5 tentatives par 15 minutes ;
- validation des entrées avec Zod.

Points à prendre en compte avant une mise en production :

- restreindre CORS à des origines autorisées de manière configurable ;
- protéger davantage les endpoints actuellement publics selon les besoins métier ;
- ajouter une gestion centralisée plus complète des erreurs ;
- utiliser des secrets forts et variables selon l'environnement ;
- ajouter une stratégie de rotation/révocation des JWT si nécessaire ;
- ne pas committer `.env`, les sauvegardes ou les fichiers contenant des secrets ;
- vérifier les protections contre les abus sur tous les endpoints.

## Docker

Le Dockerfile fourni utilise `node:22-alpine`, installe les dépendances de production avec `npm ci --omit=dev`, copie le projet puis lance `node index.js`.

Construction de l'image :

```bash
docker build -t jour11-api .
```

Exécution :

```bash
docker run --rm -p 3000:3000 --env-file .env jour11-api
```

Si MongoDB tourne sur la machine hôte depuis un conteneur Docker, adaptez `MONGO_URI` selon le réseau Docker utilisé. `localhost` depuis le conteneur désigne généralement le conteneur lui-même et non la machine hôte.

## Import CSV

La route accepte un fichier dont le champ multipart est nommé `file`. La taille maximale est limitée à 1 Mo et le type doit être déclaré comme CSV.

Exemple de fichier CSV attendu :

```csv
name,price,stock,description,category
Ordinateur HP,250000,10,Ordinateur performant,Electronique
Clavier,15000,20,Clavier USB,Accessoires
```

Import :

```bash
curl -X POST http://localhost:3000/api/imports \
  -F "file=@produits.csv"
```

Les lignes sont transformées puis validées individuellement avant l'insertion dans MongoDB.

## Tests

Le projet ne contient pas encore de suite de tests automatisés. Le script npm actuel est :

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

Avant une mise en production, il est recommandé d'ajouter des tests pour au moins :

- l'inscription, la vérification OTP et la connexion ;
- les contrôles JWT et rôles ;
- les opérations CRUD produits ;
- la gestion du stock des commandes ;
- la validation des fichiers CSV ;
- les limites de débit ;
- les réponses d'erreur.

## Dépannage

### `MONGO_URI` indéfinie ou mauvaise

Vérifiez que `.env` existe à la racine, que `MONGO_URI` est correctement renseignée et que l'application possède l'accès réseau à MongoDB.

### Le serveur ne démarre pas

`index.js` affiche un message d'échec si la connexion MongoDB échoue. Vérifiez l'hôte, les identifiants, les règles réseau MongoDB Atlas et l'état du serveur MongoDB.

### Aucun e-mail OTP reçu

Vérifiez `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` et `SMTP_FROM`. Pour certains fournisseurs, il faut utiliser un mot de passe d'application plutôt que le mot de passe normal.

### Erreur CORS depuis le front-end

L'origine autorisée est actuellement `http://localhost:5173`. Pour utiliser une autre origine ou plusieurs environnements, modifiez la configuration CORS dans [app.js](app.js).

### `npm run dev` échoue

Vérifiez que les dépendances sont installées :

```bash
npm install
```

Puis lancez :

```bash
npm run dev
```