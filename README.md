# FoodExpress : plateforme de commande de repas (MEAN Stack)

Projet Full Stack **MongoDB, Express, Angular et Node.js** réalisé d'après le cahier des charges « FoodExpress ».
Il reprend la structure de l'atelier 5 (CampusMarket) : modèles Mongoose, routes REST, services Angular avec `HttpClient` et formulaires `ngModel`.

```
foodexpress/
├── backend/    API REST Node.js + Express + Mongoose (port 3000)
└── frontend/   Application Angular (port 4200)
```

## Captures d'écran

| Accueil | Menu d'un restaurant |
|---|---|
| ![Accueil](screenshots/home.png) | ![Menu d'un restaurant](screenshots/restaurant-menu.png) |

| Enchères anti-gaspi | Mon budget |
|---|---|
| ![Enchères anti-gaspi](screenshots/anti-gaspi.png) | ![Mon budget](screenshots/mon-budget.png) |

---

## 1. Installation

Prérequis : **Node.js**, **Angular CLI** (`npm install -g @angular/cli`) et **MongoDB** (avec MongoDB Compass si possible).

```powershell
cd backend
npm install
```

Créez ensuite le fichier de configuration du backend à partir du modèle, puis remplacez `JWT_SECRET` par une longue chaîne aléatoire :

```powershell
Copy-Item backend\.env.example backend\.env
```

```powershell
cd frontend
npm install
```

## 2. Lancement

**Étape 1 : démarrer MongoDB.**
Le service Windows « MongoDB » doit être démarré. Ouvrez `services.msc`, faites un clic droit sur **MongoDB**, puis **Démarrer**.
Vous pouvez aussi lancer dans un PowerShell **administrateur** :

```powershell
net start MongoDB
```

Sans droits administrateur, vous pouvez lancer MongoDB directement avec le dossier `mongo-data` du projet (laissez ce terminal ouvert) :

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath ".\mongo-data" --port 27017
```

**Étape 2 : remplir la base avec les données de test** (à faire une seule fois, ou pour remettre la base à zéro) :

```powershell
cd backend
npm run seed
```

**Étape 3 : lancer le Back-End** :

```powershell
cd backend
npm run dev
```

Résultat attendu : `Connexion MongoDB réussie` puis `Serveur démarré sur le port 3000`.

**Étape 4 : lancer Angular** dans un autre terminal :

```powershell
cd frontend
ng serve
```

Ouvrez ensuite http://localhost:4200.

### Comptes de test (créés par `npm run seed`)

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@foodexpress.tn | 123456 |
| Restaurateur (Pizza House) | sami@foodexpress.tn | 123456 |
| Restaurateur (Dar Jeddi) | leila@foodexpress.tn | 123456 |
| Client | ali@foodexpress.tn | 123456 |

La configuration du serveur se trouve dans `backend/.env` (`PORT`, `MONGO_URI` et `JWT_SECRET`). La base de données s'appelle `foodexpress`.

---

## 3. Le scénario : les 9 modules et leurs liens

```
User (restaurateur) ──owner──► Restaurant ◄──restaurant── Category ◄──categorie── Dish
                                   ▲                                                ▲
User (client) ──client──► Cart ────┘ (un seul restaurant par panier)  articles.plat ┘
      │
      └──client──► Order ──restaurant──► Restaurant
                   (articles : copie du nom et du prix des plats au moment de l'achat)

Demande (client) ◄──demande── Offre ──restaurant──► Restaurant
      └── offre acceptée ──► Order (source : "appel_offres")

Enchere ──plat──► Dish, ──restaurant──► Restaurant
      └── achat ──► Order (source : "enchere", prix = prix actuel calculé par le serveur)
```

| # | Module | Collection | CRUD / fonctionnalités | Pages Angular |
|---|---|---|---|---|
| 1 | Comptes utilisateurs | `users` | Inscription, connexion JWT, profil ; CRUD admin, recherche, activer/désactiver | `login`, `register`, `profil`, `user-list`, `user-form` |
| 2 | Restaurants | `restaurants` | CRUD ; recherche, filtre par cuisine, filtre « ouverts », tri alphabétique | `home`, `restaurant-list`, `restaurant-form` |
| 3 | Menus et plats | `categories`, `dishes` | CRUD des catégories et des plats, prix, disponibilité | `restaurant-menu`, `category-list/form`, `dish-list/form` |
| 4 | Panier | `carts` | Ajouter, changer la quantité, retirer, vider ; sous-total + livraison = total | `panier` |
| 5 | Commandes | `orders` | Passer une commande, historique, suivi, changement de statut, suppression (admin) | `panier` (validation), `mes-commandes`, `order-list` |
| 6 | Espace restaurateur | (stats) | Tableau de bord : commandes, en attente, acceptées, chiffre d'affaires, plats les plus commandés | `dashboard-restaurateur` |
| 7 | Espace administrateur | (stats) | Statistiques générales, gestion des utilisateurs, validation ou suspension des restaurants | `dashboard-admin` |
| 8 | **Appel d'offres inversé** (innovation) | `demandes`, `offres` | Le client publie une demande (repas, nombre de personnes, budget, date) ; les restaurants envoient des offres ; le client accepte la meilleure, ce qui crée une commande | `demande-list`, `demande-form`, `demande-detail` |
| 9 | **Enchère inversée anti-gaspi** (innovation) | `encheres` | Le restaurateur met un invendu en vente ; le prix baisse automatiquement (ex. −1 DT toutes les 2 min) jusqu'à un plancher ; le premier client qui achète l'emporte | `anti-gaspi`, `enchere-list`, `enchere-form` |

**Fonctionnalité « Mon budget »** (page `mon-budget`, route `GET /api/budget`) : le client indique une somme, un nombre de personnes et éventuellement un type de cuisine. Le **serveur** essaie, dans chaque restaurant ouvert, toutes les combinaisons « plat principal + boisson + dessert + entrée » (chaque élément sauf le plat étant facultatif). Il garde celles dont le total, **livraison comprise**, ne dépasse pas le budget, et propose d'abord les repas les plus complets et les plus proches du budget. Un clic sur « Commander ce repas » remplit le panier. Si rien ne rentre dans le budget, la page indique le prix du repas le moins cher.

### La valeur ajoutée de FoodExpress

Les applications de livraison existantes fonctionnent toutes de la même façon : le client choisit dans un menu à prix fixe. FoodExpress ajoute deux mécanismes qui **inversent ce modèle** :

1. **L'appel d'offres inversé.** C'est le client qui décrit ce qu'il veut et fixe son budget, puis les restaurants se font concurrence pour lui répondre. C'est idéal pour les repas de groupe, les régimes particuliers ou les petits budgets étudiants. Pour les petits restaurants, c'est un moyen de gagner des clients sans dépendre de leur visibilité dans un catalogue.
2. **L'enchère inversée anti-gaspillage.** Les invendus de fin de service sont vendus à un prix qui baisse toutes les minutes, sur le principe de l'enchère hollandaise. Le client choisit entre attendre une meilleure affaire et risquer de perdre le plat. C'est ludique, cela réduit le gaspillage alimentaire et le restaurateur récupère de l'argent au lieu de jeter.

Dans les deux cas, **le prix est fixé par le serveur** : le prix de l'offre est enregistré en base et le prix de l'enchère est recalculé à l'instant de l'achat. Il est donc impossible de tricher depuis le navigateur. Le stock de l'enchère est décrémenté de façon atomique : deux clients ne peuvent pas acheter la dernière portion en même temps.

### Démonstration (scénario du cahier des charges)

1. Se connecter avec **ali@foodexpress.tn** (client).
2. Ouvrir **Pizza House**, puis ajouter deux pizzas et un Coca-Cola au panier.
3. Dans **Panier**, saisir l'adresse de livraison et confirmer la commande. Le total (sous-total + 5 DT de livraison) est **calculé par le serveur**.
4. Se déconnecter et se connecter avec **sami@foodexpress.tn** (restaurateur). La commande apparaît dans le tableau de bord.
5. Dans **Commandes**, cliquer sur **Accepter**, puis **→ En préparation**, puis **→ En livraison**.
6. Côté client, **Mes commandes** se met à jour **toute seule toutes les 5 secondes**. La frise de suivi (En attente → Acceptée → En préparation → En livraison → Livrée) avance pendant que le restaurateur change le statut. Pour le montrer, ouvrez deux navigateurs côte à côte : Chrome connecté en client, et une fenêtre de navigation privée connectée en restaurateur.
7. Se connecter avec **admin@foodexpress.tn** pour voir les statistiques et gérer les utilisateurs et les restaurants.

**Démonstration des deux innovations** (les données de test les préparent déjà) :

8. **Appel d'offres.** Ali a publié « Repas d'anniversaire, 8 personnes, 120 DT », et Pizza House a déjà répondu (115 DT). Connectez-vous avec **leila@foodexpress.tn**, ouvrez **Appels d'offres**, puis **Faire une offre** : par exemple 105 DT pour un couscous royal. Reconnectez-vous en client : dans **Appels d'offres**, ouvrez la demande. Les 2 offres sont comparées (badges « Meilleur prix » et « Dans le budget »). Cliquez sur **Accepter cette offre** : une commande est créée chez Dar Jeddi et l'autre offre passe en « refusée ».
9. **Enchère anti-gaspi.** Ouvrez **⏬ Anti-gaspi** : la Pizza Reine est en vente, son prix descend de 1 DT toutes les 2 minutes avec un compte à rebours. Saisissez une adresse et cliquez sur **Je le prends**. La commande est créée au prix du moment, et le stock diminue. Côté restaurateur, **Enchères** permet d'en lancer une nouvelle : le formulaire propose le prix du menu, puis la moitié comme plancher.

10. **Mon budget.** Sur la page **💰 Mon budget**, cliquez sur « 30 DT ». FoodExpress propose par exemple Pizza Reine + Coca-Cola + livraison = 26 DT (il reste 4 DT). « Commander ce repas » remplit le panier en un clic. Essayez aussi 60 DT pour 2 personnes, ou 8 DT pour voir le message « le repas le moins cher coûte 16 DT ».
11. **Compteur d'impact.** La page d'accueil affiche l'impact de toute la communauté (repas sauvés, kg de nourriture non jetée, DT économisés), et **Mes commandes** affiche l'impact personnel du client. Après un achat anti-gaspi, les chiffres augmentent.

> Conseil : lancez `npm run seed` juste avant la présentation. L'enchère démarre au moment du seed, ce qui permet de montrer un prix déjà en baisse au bout de quelques minutes.

### Règles de gestion appliquées côté serveur

- Email unique et mots de passe hachés (bcrypt). Un compte désactivé ne peut plus se connecter.
- Les routes sont protégées par un token JWT et par rôle (`middleware/authMiddleware.js` et `middleware/roleMiddleware.js`).
- Un restaurateur ne gère que **ses** restaurants, catégories, plats et commandes.
- Un plat indisponible ne peut pas être ajouté au panier. Une commande contient au moins un article, avec une quantité d'au moins 1.
- Le cycle de vie des commandes est respecté : `en_attente → acceptee → en_preparation → en_livraison → livree`, et l'annulation est possible tant que la commande n'est pas en préparation. Une commande livrée ne peut plus être modifiée.

---

## 4. API REST

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET / PUT | `/api/auth/me` | connecté |
| GET / POST / PUT / DELETE | `/api/users[/:id]` (`?search=`) | admin |
| GET | `/api/restaurants` (`?search=&typeCuisine=&ouvert=true`), `/api/restaurants/:id` | public |
| GET | `/api/restaurants/gestion` | restaurateur, admin |
| POST / PUT / DELETE | `/api/restaurants[/:id]` | restaurateur (le sien), admin |
| GET | `/api/categories` (`?restaurant=`), `/api/categories/:id` | public |
| POST / PUT / DELETE | `/api/categories[/:id]` | restaurateur, admin |
| GET | `/api/dishes` (`?restaurant=&categorie=`), `/api/dishes/:id` | public |
| POST / PUT / DELETE | `/api/dishes[/:id]` | restaurateur, admin |
| GET / DELETE | `/api/cart` | client |
| POST / PUT / DELETE | `/api/cart/items[/:platId]` | client |
| POST | `/api/orders` | client |
| GET | `/api/orders/my-orders` | client |
| GET | `/api/orders/restaurant` | restaurateur, admin |
| GET | `/api/orders/:id` | concerné |
| PUT | `/api/orders/:id/status` | restaurateur, admin, client (annulation) |
| DELETE | `/api/orders/:id` | admin |
| GET | `/api/stats/restaurateur`, `/api/stats/admin` | restaurateur / admin |
| GET | `/api/budget?budget=30&personnes=1&typeCuisine=` | public (combinaisons de repas) |
| GET | `/api/stats/impact` (public), `/api/stats/mon-impact` (client) | compteur anti-gaspi |
| GET | `/api/demandes`, `/api/demandes/:id` | connecté (client : les siennes, restaurateur : les ouvertes) |
| POST / PUT | `/api/demandes[/:id]` | client |
| DELETE | `/api/demandes/:id` | client (la sienne), admin |
| GET | `/api/offres?demande=ID` | connecté |
| POST / PUT / DELETE | `/api/offres[/:id]` | restaurateur (son restaurant) |
| POST | `/api/offres/:id/accepter` | client (crée la commande) |
| GET | `/api/encheres`, `/api/encheres/:id` | public (`prixActuel` calculé par le serveur) |
| GET | `/api/encheres/gestion` | restaurateur, admin |
| POST / PUT / DELETE | `/api/encheres[/:id]` (`relancer: true` pour recommencer) | restaurateur, admin |
| POST | `/api/encheres/:id/acheter` | client |

Pour tester une route protégée dans Postman, appelez d'abord `/api/auth/login`, puis ajoutez l'en-tête `Authorization: Bearer <token>`.

---

## 5. Répartition suggérée (groupe de 4)

Chaque étudiant prend au moins un module et le développe de bout en bout : modèle, contrôleur, routes, service Angular et pages.

| Étudiant | Modules | Fichiers principaux |
|---|---|---|
| **Étudiant 1** | Module 1 (comptes utilisateurs) + Module 7 (espace admin) | `User.js`, `authController`, `userController`, middlewares, `statsController` (admin) ; `auth.service`, `auth.guard`, `auth.interceptor`, `login`, `register`, `profil`, `user-list/form`, `dashboard-admin` |
| **Étudiant 2** | Module 2 (restaurants) + Module 3 (menus et plats) + **Module 9 (enchère anti-gaspi)** | `Restaurant.js`, `Category.js`, `Dish.js`, `Enchere.js` et leurs contrôleurs et routes ; `home`, `restaurant-menu`, `restaurant-list/form`, `category-list/form`, `dish-list/form`, `anti-gaspi`, `enchere-list/form` |
| **Étudiant 3** | Module 4 (panier) + Module 5 (commandes, côté client) + **Module 8 (appel d'offres)** | `Cart.js`, `Order.js`, `Demande.js`, `Offre.js`, `cartController`, `orderController` (`createOrder`, `getMyOrders`), `demandeController`, `offreController` ; `panier`, `mes-commandes`, `demande-list/form/detail` |
| **Étudiant 4** | Module 6 (espace restaurateur) + Module 5 (traitement des commandes) + intégration | `orderController` (`updateStatus`, `getRestaurantOrders`), `statsController` (restaurateur), `seed.js` ; `order-list`, `dashboard-restaurateur`, `navbar`, `app.routes.ts`, `styles.css`, logo |

Pour la présentation, chacun présente ses modules. Les deux innovations (modules 8 et 9) peuvent servir de fil rouge à la partie « valeur ajoutée ».

Tous les membres doivent comprendre l'architecture générale et pouvoir expliquer le scénario complet de commande.

---

## 6. Robustesse et règles de sécurité supplémentaires

- **Restaurant suspendu par l'admin :** il disparaît du public. Son menu, l'ajout au panier, ses enchères et ses offres sont bloqués côté serveur.
- **Plat supprimé :** ses enchères sont supprimées avec lui. **Restaurant supprimé :** ses plats, catégories, enchères et offres en attente le sont aussi.
- **Restaurateur :** impossible de supprimer un restaurateur qui possède encore un restaurant. Il faut désactiver son compte à la place.
- **Recherche :** les caractères spéciaux tapés dans les barres de recherche (`(`, `*`, `?`…) sont échappés, ce qui évite toute erreur serveur.
- **Validations :** mot de passe de 6 caractères minimum partout, enchère avec au moins 1 portion, date d'appel d'offres toujours dans le futur.
- **Session expirée ou compte désactivé :** l'utilisateur est renvoyé à la page de connexion avec un message.
- **Photos :** elles sont enregistrées dans `frontend/public/images`, donc **la démo fonctionne même sans Internet**. Un plat ou un restaurant sans photo reçoit une image par défaut.

## 7. Remarque technique (Angular 22)

Depuis Angular 22, les composants sont `OnPush` par défaut : la vue ne se met plus à jour automatiquement après un `subscribe` HTTP.
Chaque composant déclare donc `changeDetection: ChangeDetectionStrategy.Eager`, ce qui rétablit le comportement classique vu en cours.
Dans l'atelier, on obtenait le même résultat en appelant `cdr.detectChanges()`.
