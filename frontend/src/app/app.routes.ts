import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

import { Home } from './components/home/home';
import { RestaurantMenu } from './components/restaurant-menu/restaurant-menu';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Profil } from './components/profil/profil';
import { Panier } from './components/panier/panier';
import { MesCommandes } from './components/mes-commandes/mes-commandes';
import { DashboardRestaurateur } from './components/dashboard-restaurateur/dashboard-restaurateur';
import { DashboardAdmin } from './components/dashboard-admin/dashboard-admin';
import { UserList } from './components/user-list/user-list';
import { UserForm } from './components/user-form/user-form';
import { RestaurantList } from './components/restaurant-list/restaurant-list';
import { RestaurantForm } from './components/restaurant-form/restaurant-form';
import { CategoryList } from './components/category-list/category-list';
import { CategoryForm } from './components/category-form/category-form';
import { DishList } from './components/dish-list/dish-list';
import { DishForm } from './components/dish-form/dish-form';
import { OrderList } from './components/order-list/order-list';
import { DemandeList } from './components/demande-list/demande-list';
import { DemandeForm } from './components/demande-form/demande-form';
import { DemandeDetail } from './components/demande-detail/demande-detail';
import { AntiGaspi } from './components/anti-gaspi/anti-gaspi';
import { EnchereList } from './components/enchere-list/enchere-list';
import { EnchereForm } from './components/enchere-form/enchere-form';
import { MonBudget } from './components/mon-budget/mon-budget';

// Rôles autorisés pour chaque espace
const client = { roles: ['client'] };
const gerant = { roles: ['restaurateur', 'admin'] };
const admin = { roles: ['admin'] };

export const routes: Routes = [
  // Pages publiques
  { path: '', component: Home },
  { path: 'restaurant/:id', component: RestaurantMenu },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // Module 1 : profil (tous les rôles connectés)
  { path: 'profil', component: Profil, canActivate: [authGuard] },

  // Modules 4 et 5 : espace client
  { path: 'panier', component: Panier, canActivate: [authGuard], data: client },
  { path: 'mes-commandes', component: MesCommandes, canActivate: [authGuard], data: client },

  // Module 6 : espace restaurateur
  { path: 'restaurateur', component: DashboardRestaurateur, canActivate: [authGuard], data: { roles: ['restaurateur'] } },

  // Modules 2, 3 et 5 : gestion (restaurateur et admin)
  { path: 'gestion/restaurants', component: RestaurantList, canActivate: [authGuard], data: gerant },
  { path: 'gestion/restaurants/ajouter', component: RestaurantForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/restaurants/modifier/:id', component: RestaurantForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/categories', component: CategoryList, canActivate: [authGuard], data: gerant },
  { path: 'gestion/categories/ajouter', component: CategoryForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/categories/modifier/:id', component: CategoryForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/plats', component: DishList, canActivate: [authGuard], data: gerant },
  { path: 'gestion/plats/ajouter', component: DishForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/plats/modifier/:id', component: DishForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/commandes', component: OrderList, canActivate: [authGuard], data: gerant },

  // Module 7 : espace administrateur
  { path: 'admin', component: DashboardAdmin, canActivate: [authGuard], data: admin },
  { path: 'admin/utilisateurs', component: UserList, canActivate: [authGuard], data: admin },
  { path: 'admin/utilisateurs/ajouter', component: UserForm, canActivate: [authGuard], data: admin },
  { path: 'admin/utilisateurs/modifier/:id', component: UserForm, canActivate: [authGuard], data: admin },

  // Module 8 : appel d'offres inversé
  { path: 'appels-offres', component: DemandeList, canActivate: [authGuard] },
  { path: 'appels-offres/nouveau', component: DemandeForm, canActivate: [authGuard], data: client },
  { path: 'appels-offres/modifier/:id', component: DemandeForm, canActivate: [authGuard], data: client },
  { path: 'appels-offres/:id', component: DemandeDetail, canActivate: [authGuard] },

  // Module 9 : enchères inversées anti-gaspillage
  { path: 'anti-gaspi', component: AntiGaspi },
  { path: 'gestion/encheres', component: EnchereList, canActivate: [authGuard], data: gerant },
  { path: 'gestion/encheres/ajouter', component: EnchereForm, canActivate: [authGuard], data: gerant },
  { path: 'gestion/encheres/modifier/:id', component: EnchereForm, canActivate: [authGuard], data: gerant },

  // Mon budget : le serveur compose un repas selon la somme indiquée
  { path: 'mon-budget', component: MonBudget },

  { path: '**', redirectTo: '' }
];
