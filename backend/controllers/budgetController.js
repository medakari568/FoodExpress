const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');

// Rôle d'un plat dans un repas, d'après le nom de sa catégorie
const roleDuPlat = (nomCategorie = '') => {
    const nom = nomCategorie.toLowerCase();
    if (nom.includes('boisson')) return 'boisson';
    if (nom.includes('dessert')) return 'dessert';
    if (nom.includes('entrée') || nom.includes('entree')) return 'entree';
    return 'principal'; // pizzas, plats principaux, sandwichs...
};

// GET /api/budget?budget=20&personnes=1&typeCuisine=Pizza
// Module « Mon budget » : propose des repas complets (plat + boisson + dessert/entrée)
// dont le total, livraison comprise, ne dépasse pas le budget.
exports.proposerCombinaisons = async (req, res) => {
    try {
        const budget = Number(req.query.budget);
        const personnes = Math.max(1, Math.floor(Number(req.query.personnes) || 1));
        if (!budget || budget <= 0) {
            return res.status(400).json({ message: 'Indiquez un budget supérieur à 0 DT' });
        }

        // Restaurants validés et ouverts uniquement
        const filtre = { statut: 'valide', isOpen: true };
        if (req.query.typeCuisine) filtre.typeCuisine = req.query.typeCuisine;
        const restaurants = await Restaurant.find(filtre);

        const propositions = [];
        let budgetMinimum = null; // prix du repas le moins cher possible (pour conseiller le client)

        for (const restaurant of restaurants) {
            const plats = await Dish.find({ restaurant: restaurant._id, disponible: true }).populate('categorie', 'nom');

            // On range les plats disponibles par rôle
            const parRole = { principal: [], boisson: [], dessert: [], entree: [] };
            plats.forEach(p => parRole[roleDuPlat(p.categorie?.nom)].push(p));
            if (parRole.principal.length === 0) continue;

            const moinsCher = Math.min(...parRole.principal.map(p => p.prix)) * personnes + restaurant.fraisLivraison;
            budgetMinimum = budgetMinimum === null ? moinsCher : Math.min(budgetMinimum, moinsCher);

            // Toutes les combinaisons : 1 plat principal + (boisson ou rien) + (dessert ou rien) + (entrée ou rien)
            const ouRien = (liste) => [null, ...liste];
            const combinaisons = [];
            for (const principal of parRole.principal) {
                for (const boisson of ouRien(parRole.boisson)) {
                    for (const dessert of ouRien(parRole.dessert)) {
                        for (const entree of ouRien(parRole.entree)) {
                            const articles = [entree, principal, boisson, dessert].filter(Boolean);
                            const sousTotal = articles.reduce((s, p) => s + p.prix, 0) * personnes;
                            const total = sousTotal + restaurant.fraisLivraison;
                            if (total <= budget) {
                                combinaisons.push({ articles, sousTotal, total });
                            }
                        }
                    }
                }
            }

            // Les meilleures : le repas le plus complet, puis celui qui utilise le mieux le budget
            combinaisons.sort((a, b) => b.articles.length - a.articles.length || b.total - a.total);

            // Au plus 2 propositions par restaurant, avec des plats principaux différents
            const dejaPris = new Set();
            for (const c of combinaisons) {
                const principal = String(c.articles.find(p => roleDuPlat(p.categorie?.nom) === 'principal')._id);
                if (dejaPris.has(principal)) continue;
                dejaPris.add(principal);

                propositions.push({
                    restaurant: { _id: restaurant._id, nom: restaurant.nom, image: restaurant.image, typeCuisine: restaurant.typeCuisine },
                    personnes,
                    articles: c.articles.map(p => ({
                        plat: p._id, nom: p.nom, prix: p.prix, image: p.image,
                        role: roleDuPlat(p.categorie?.nom), quantite: personnes
                    })),
                    sousTotal: c.sousTotal,
                    fraisLivraison: restaurant.fraisLivraison,
                    total: c.total,
                    reste: Math.round((budget - c.total) * 100) / 100
                });
                if (dejaPris.size === 2) break;
            }
        }

        // Les repas les plus complets et les plus proches du budget en premier
        propositions.sort((a, b) => b.articles.length - a.articles.length || a.reste - b.reste);
        res.json({ propositions: propositions.slice(0, 8), budgetMinimum });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
