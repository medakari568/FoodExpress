const mongoose = require('mongoose');

// Connexion à la base MongoDB "foodexpress"
const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connexion MongoDB réussie');
};

module.exports = connectDB;
