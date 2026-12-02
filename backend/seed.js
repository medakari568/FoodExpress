// Script de données de test : npm run seed
// ATTENTION : vide la base "foodexpress" avant de la remplir.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Category = require('./models/Category');
const Dish = require('./models/Dish');
const Cart = require('./models/Cart');
const Order = require('./models/Order');
const Demande = require('./models/Demande');
const Offre = require('./models/Offre');
const Enchere = require('./models/Enchere');

// Photos libres de droits (Unsplash), enregistrées dans frontend/public/images :
// l'application fonctionne même sans connexion Internet.
const PHOTOS = {
    'Pizza House': 'pizza-house',
    'Dar Jeddi': 'dar-jeddi',
    'Margherita': 'margherita',
    'Reine': 'reine',
    'Thon': 'thon',
    'Coca-Cola': 'coca-cola',
    'Tiramisu': 'tiramisu',
    'Couscous': 'couscous',
    'Ojja': 'ojja',
    'Brik': 'brik'
};
const img = (nom) => `/images/${PHOTOS[nom]}.jpg`;

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connexion MongoDB réussie');

    await Promise.all([
        User.deleteMany(), Restaurant.deleteMany(), Category.deleteMany(),
        Dish.deleteMany(), Cart.deleteMany(), Order.deleteMany(),
        Demande.deleteMany(), Offre.deleteMany(), Enchere.deleteMany()
    ]);

    const password = await bcrypt.hash('123456', 10);
    const [admin, resto1, resto2, client] = await User.create([
        { nom: 'Admin', prenom: 'Super', email: 'admin@foodexpress.tn', telephone: '71000000', password, role: 'admin' },
        { nom: 'Trabelsi', prenom: 'Sami', email: 'sami@foodexpress.tn', telephone: '22111222', password, role: 'restaurateur' },
        { nom: 'Ben Salah', prenom: 'Leila', email: 'leila@foodexpress.tn', telephone: '22333444', password, role: 'restaurateur' },
        { nom: 'Ahmed', prenom: 'Ali', email: 'ali@foodexpress.tn', telephone: '22123456', password, role: 'client' }
    ]);

    const pizzaHouse = await Restaurant.create({
        nom: 'Pizza House', description: 'Restaurant spécialisé en pizzas au feu de bois',
        adresse: 'Centre-ville, Bizerte', typeCuisine: 'Pizza', image: img('Pizza House'),
        fraisLivraison: 5, horaires: '10:00 - 23:00', isOpen: true, owner: resto1._id
    });
    const darJeddi = await Restaurant.create({
        nom: 'Dar Jeddi', description: 'Cuisine tunisienne traditionnelle',
        adresse: 'Avenue Habib Bourguiba, Bizerte', typeCuisine: 'Tunisien', image: img('Dar Jeddi'),
        fraisLivraison: 4, horaires: '11:00 - 22:00', isOpen: true, owner: resto2._id
    });

    // Catégories et plats de Pizza House
    const [pizzas, boissons, desserts] = await Category.create([
        { nom: 'Pizzas', description: 'Différents types de pizzas', restaurant: pizzaHouse._id },
        { nom: 'Boissons', description: 'Boissons fraîches', restaurant: pizzaHouse._id },
        { nom: 'Desserts', description: 'Douceurs maison', restaurant: pizzaHouse._id }
    ]);
    await Dish.create([
        { nom: 'Pizza Margherita', description: 'Tomate, mozzarella et basilic', prix: 15, image: img('Margherita'), categorie: pizzas._id, restaurant: pizzaHouse._id },
        { nom: 'Pizza Reine', description: 'Tomate, mozzarella, jambon et champignons', prix: 18, image: img('Reine'), categorie: pizzas._id, restaurant: pizzaHouse._id },
        { nom: 'Pizza Thon', description: 'Tomate, mozzarella, thon et olives', prix: 17, image: img('Thon'), categorie: pizzas._id, restaurant: pizzaHouse._id },
        { nom: 'Coca-Cola', description: 'Canette 33 cl', prix: 3, image: img('Coca-Cola'), categorie: boissons._id, restaurant: pizzaHouse._id },
        { nom: 'Tiramisu', description: 'Tiramisu au café', prix: 7, image: img('Tiramisu'), categorie: desserts._id, restaurant: pizzaHouse._id, disponible: false }
    ]);

    // Catégories et plats de Dar Jeddi
    const [plats, entrees] = await Category.create([
        { nom: 'Plats principaux', description: 'Plats traditionnels', restaurant: darJeddi._id },
        { nom: 'Entrées', description: 'Pour commencer', restaurant: darJeddi._id }
    ]);
    await Dish.create([
        { nom: "Couscous à l'agneau", description: 'Couscous tunisien aux légumes et à l\'agneau', prix: 25, image: img('Couscous'), categorie: plats._id, restaurant: darJeddi._id },
        { nom: 'Ojja merguez', description: 'Œufs, sauce tomate pimentée et merguez', prix: 12, image: img('Ojja'), categorie: plats._id, restaurant: darJeddi._id },
        { nom: 'Brik à l\'œuf', description: 'Feuille de brik, œuf, thon et persil', prix: 4, image: img('Brik'), categorie: entrees._id, restaurant: darJeddi._id }
    ]);

    // Module 8 : une demande du client Ali, avec déjà une offre de Pizza House
    const samedi = new Date();
    samedi.setDate(samedi.getDate() + ((6 - samedi.getDay() + 7) % 7 || 7));
    samedi.setHours(13, 0, 0, 0);
    const demande = await Demande.create({
        client: client._id,
        titre: "Repas d'anniversaire",
        description: 'Repas complet pour fêter un anniversaire entre étudiants. Une option végétarienne pour 2 personnes, et un dessert si possible.',
        nbPersonnes: 8,
        budget: 120,
        dateSouhaitee: samedi,
        adresseLivraison: 'Foyer universitaire ISET, Bizerte'
    });
    await Offre.create({
        demande: demande._id,
        restaurant: pizzaHouse._id,
        prix: 115,
        delai: '45 minutes',
        message: '4 pizzas XL (dont 1 végétarienne) + 8 boissons + tiramisu géant offert.'
    });

    // Module 9 : une enchère anti-gaspi active sur la Pizza Reine
    const reine = await Dish.findOne({ nom: 'Pizza Reine' });
    await Enchere.create({
        restaurant: pizzaHouse._id,
        plat: reine._id,
        prixDepart: 18,
        prixPlancher: 8,
        baisse: 1,
        intervalleMinutes: 2,
        quantite: 3
    });

    // Historique : quelques repas déjà sauvés par des enchères (livrés), pour le compteur d'impact
    const margherita = await Dish.findOne({ nom: 'Pizza Margherita' });
    const ojja = await Dish.findOne({ nom: 'Ojja merguez' });
    const historique = [
        { resto: pizzaHouse, plat: margherita, depart: 15, paye: 9, jours: 6 },
        { resto: darJeddi, plat: ojja, depart: 12, paye: 7, jours: 4 },
        { resto: pizzaHouse, plat: margherita, depart: 15, paye: 10, jours: 2 }
    ];
    for (const h of historique) {
        const date = new Date(Date.now() - h.jours * 86400000);
        await Order.create({
            client: client._id,
            restaurant: h.resto._id,
            articles: [{ plat: h.plat._id, nom: `${h.plat.nom} (anti-gaspi)`, quantite: 1, prixUnitaire: h.paye }],
            adresseLivraison: 'Foyer universitaire ISET, Bizerte',
            remarque: `Enchère anti-gaspi : achetée à ${h.paye} DT au lieu de ${h.depart} DT`,
            sousTotal: h.paye,
            fraisLivraison: h.resto.fraisLivraison,
            total: h.paye + h.resto.fraisLivraison,
            statut: 'livree',
            source: 'enchere',
            economie: h.depart - h.paye,
            createdAt: date,
            updatedAt: date
        });
    }

    console.log('Données de test créées (mot de passe de tous les comptes : 123456)');
    console.log('  admin@foodexpress.tn  (admin)');
    console.log('  sami@foodexpress.tn   (restaurateur - Pizza House)');
    console.log('  leila@foodexpress.tn  (restaurateur - Dar Jeddi)');
    console.log('  ali@foodexpress.tn    (client)');
    await mongoose.disconnect();
}

seed().catch(error => {
    console.log('Erreur :', error.message);
    process.exit(1);
});
