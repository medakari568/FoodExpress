// Transforme le texte saisi par l'utilisateur en expression régulière sûre :
// les caractères spéciaux ( ) * + ? [ ] ... sont échappés pour éviter une erreur serveur.
const rechercheRegex = (texte) => new RegExp(String(texte).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

module.exports = rechercheRegex;
