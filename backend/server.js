const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/database');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes (une par module)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/restaurants', require('./routes/restaurantRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/dishes', require('./routes/dishRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));
app.use('/api/demandes', require('./routes/demandeRoutes'));
app.use('/api/offres', require('./routes/offreRoutes'));
app.use('/api/encheres', require('./routes/enchereRoutes'));
app.use('/api/budget', require('./routes/budgetRoutes'));

// Connexion MongoDB puis démarrage du serveur
connectDB()
    .then(() => {
        app.listen(process.env.PORT, () => {
            console.log(`Serveur démarré sur le port ${process.env.PORT}`);
        });
    })
    .catch(error => {
        console.log('Erreur MongoDB :', error.message);
    });
