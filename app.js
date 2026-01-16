const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/marketplace_db')
    .then(() => console.log("Connecté à MongoDB"))
    .catch(err => console.error(err));

// modele categorie
const categorieSchema = new mongoose.Schema({
    nom: { type: String, required: true },
});
const categorie = mongoose.model('categorie', categorieSchema);

// modele produits
const produitSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    prix: { type: Number, min: [1, "prix doit etre superieur à 0"], required: true },
    stock: { type: Number, required: true },
    categorie: { type: mongoose.Schema.Types.ObjectId, ref: 'categorie', required: false}
});
const Produits = mongoose.model('Produits', produitSchema);

// modele users
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: { values: ['client', 'admin'],
     message: 'veuillez entrez soit admin soit client' }, 
     required: true },
});
const Users = mongoose.model('Users', userSchema);

// modele review
const reviewSchema = new mongoose.Schema({
    commentaire: { type: String, required: true },
    note: { type: Number,     min: [1, "entrez une valeur entre 1 et 5"],
    max: [5, "entrez une valeur entre 1 et 5"], required: true },
    produit: { type: mongoose.Schema.Types.ObjectId, ref: 'produit', required: true },
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
});
const Reviews = mongoose.model('Reviews', reviewSchema);

// gestion du catalogue

app.get('/api/produits', async (req, res) => {
    const produits = await Produits.find();
    res.json(produits);
});

app.post('/api/produits', async (req, res) => {
    try {
        const produit = new Produits(req.body);
        await produit.save();
        res.status(201).json(produit);
           if (prix < 0) {
            return res.status(400).json({ message: "Le prix doit être positif" });
        }
    } catch (err) { res.status(400).json({ error: "erreur pour la création du produit" }); }
});

// système d'avis
app.get('/api/reviews', async (req, res) => {
    const reviews = await Reviews.find()
        .populate('auteur', 'username') // Récupère juste le nom de l'auteur
        .populate({
            path: 'produit',
            populate: { path: 'categorie' } // Récupère la catégorie à l'intérieur du produit
        });
    res.json(reviews);
});

app.post('/reviews', async (req, res) => {
  try {
    const reviews = new Reviews (req.body)
    await reviews.save();
    res.status(201).json(reviews);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// gestion utilisateur

app.post('/users', async (req, res) => {
  try {
    const users = new Users(req.body)
    await users.save();
    res.status(201).json(users);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// logique metier
app.delete('/api/produits/:id', async (req, res) => {
produitSchema.pre('remove', async function(next) {
  await Post.deleteMany({ review: this._id });
  next();
});
await produit.findByIdAndRemove(produitId);})

app.listen(3000, () => console.log("Serveur market sur port 3000"));