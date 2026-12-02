// Interfaces des données échangées avec le Back-End

export type Role = 'client' | 'restaurateur' | 'admin';

export interface User {
  _id?: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  password?: string;
  role: Role;
  isActive: boolean;
}

export interface Restaurant {
  _id?: string;
  nom: string;
  description: string;
  adresse: string;
  typeCuisine: string;
  image: string;
  fraisLivraison: number;
  horaires: string;
  isOpen: boolean;
  statut: 'valide' | 'suspendu';
  owner?: any;
}

export interface Category {
  _id?: string;
  nom: string;
  description: string;
  restaurant: any;
}

export interface Dish {
  _id?: string;
  nom: string;
  description: string;
  prix: number;
  image: string;
  disponible: boolean;
  categorie: any;
  restaurant: any;
}

export interface CartItem {
  plat: Dish;
  quantite: number;
}

export interface Cart {
  articles: CartItem[];
  restaurant: Restaurant | null;
  sousTotal: number;
  fraisLivraison: number;
  total: number;
}

export interface OrderItem {
  plat: string;
  nom: string;
  quantite: number;
  prixUnitaire: number;
}

export interface Order {
  _id?: string;
  client: any;
  restaurant: any;
  articles: OrderItem[];
  adresseLivraison: string;
  remarque: string;
  modePaiement: 'livraison' | 'en_ligne';
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  statut: string;
  source?: 'menu' | 'appel_offres' | 'enchere';
  createdAt?: string;
}

// Module 8 : appel d'offres inversé
export interface Demande {
  _id?: string;
  client?: any;
  titre: string;
  description: string;
  nbPersonnes: number;
  budget: number;
  dateSouhaitee: string;
  adresseLivraison: string;
  statut?: 'ouverte' | 'acceptee' | 'annulee';
  nbOffres?: number;
  createdAt?: string;
}

export interface Offre {
  _id?: string;
  demande: any;
  restaurant: any;
  prix: number;
  delai: string;
  message: string;
  statut?: 'en_attente' | 'acceptee' | 'refusee';
}

// Module 9 : enchère inversée anti-gaspillage
export interface Enchere {
  _id?: string;
  restaurant?: any;
  plat: any;
  prixDepart: number;
  prixPlancher: number;
  baisse: number;
  intervalleMinutes: number;
  quantite: number;
  debut?: string;
  statut?: 'active' | 'terminee';
  prixActuel?: number;
}

// Même calcul que le serveur, pour afficher le prix qui baisse en direct
export function prixEnchere(e: Enchere, maintenant = Date.now()): number {
  const minutes = Math.max(0, (maintenant - new Date(e.debut!).getTime()) / 60000);
  const paliers = Math.floor(minutes / e.intervalleMinutes);
  return Math.max(e.prixPlancher, Math.round((e.prixDepart - paliers * e.baisse) * 100) / 100);
}

// Secondes avant la prochaine baisse (0 si le prix plancher est atteint)
export function secondesAvantBaisse(e: Enchere, maintenant = Date.now()): number {
  if (prixEnchere(e, maintenant) <= e.prixPlancher) return 0;
  const ecoule = (maintenant - new Date(e.debut!).getTime()) / 1000;
  const palier = e.intervalleMinutes * 60;
  return Math.ceil(palier - (ecoule % palier));
}

export const SOURCES: { [cle: string]: string } = {
  menu: 'Menu',
  appel_offres: "Appel d'offres",
  enchere: 'Anti-gaspi'
};

export const TYPES_CUISINE = ['Pizza', 'Fast-food', 'Tunisien', 'Italien', 'Asiatique', 'Pâtisserie'];

// Libellés du cycle de vie d'une commande
export const STATUTS: { [cle: string]: string } = {
  en_attente: 'En attente',
  acceptee: 'Acceptée',
  en_preparation: 'En préparation',
  en_livraison: 'En livraison',
  livree: 'Livrée',
  annulee: 'Annulée'
};

// Statuts suivants possibles (mêmes règles que le serveur)
export const TRANSITIONS: { [cle: string]: string[] } = {
  en_attente: ['acceptee', 'annulee'],
  acceptee: ['en_preparation', 'annulee'],
  en_preparation: ['en_livraison'],
  en_livraison: ['livree'],
  livree: [],
  annulee: []
};
