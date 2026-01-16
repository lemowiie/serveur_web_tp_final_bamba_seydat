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
    prix: { type: number, min: [1, "prix doit etre superieur à 0"], required: true },
    stock: { type: number, required: true },
    categorie: { type: mongoose.Schema.Types.ObjectId, ref: 'categorie' }
});
const produit = mongoose.model('produit', produitSchema);

// modele users
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    role: { type: string, enum: { values: ['client', 'admin'],
     message: 'veuillez entrez soit admin soit client' }, 
     required: true },
});
const user = mongoose.model('user', userSchema);

// modele review
const reviewSchema = new mongoose.Schema({
    commentaire: { type: String, required: true },
    note: { type: number,     min: [1, "entrez une valeur entre 1 et 5"],
    max: [5, "entrez une valeur entre 1 et 5"], required: true },
    produit: { type: mongoose.Schema.Types.ObjectId, ref: 'produit', required: true },
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
});
const review = mongoose.model('review', reviewSchema);

// gestion du catalogue

app.get('/api/produits', async (req, res) => {
    const produits = await produit.find();
    res.json(produits);
});

app.post('/api/produits', async (req, res) => {
    try {
        const produit = new produit(req.body);
        await produit.save();
        res.status(201).json(produit);
           if (prix < 0) {
            return res.status(400).json({ message: "Le prix doit être positif" });
        }
    } catch (err) { res.status(400).json({ error: "erreur pour la création du produit" }); }
});

// système d'avis
app.get('/api/reviews', async (req, res) => {
    const reviews = await Review.find()
        .populate('auteur', 'username') // Récupère juste le nom de l'auteur
        .populate({
            path: 'produit',
            populate: { path: 'categorie' } // Récupère la catégorie à l'intérieur du produit
        });
    res.json(reviews);
});
app.post('api/reviews', async (req, res) => {
    try {
        const newReview= new review(req.body);
        const savedReview= await newReview.save();
        res.status(201).json(savedReview);
    } catch (err) {
        res.status(400).json({ error: "Impossible de créer la review" });
    }
});

// gestion utilisateur
app.post('api/users', async (req, res) => {
    try {
        const newUser= new User(req.body);
        const savedUser= await newUser.save();
        res.status(201).json(savedUser);
    } catch (err) {
        res.status(400).json({ error: "Impossible de créer l'user" });
    }
});

// logique metier
app.delete('/api/produits/:id', async (req, res) => {
    try {
        const v = await Vehicle.findById(req.params.id);
        const age = new Date().getFullYear() - v.annee;
        let valeurActuelle = v.prixAchat;

        // On applique -10% par an
        for (let i = 0; i < age; i++) {
            valeurActuelle *= 0.90;
        }

        res.json({ 
            modele: v.modele, 
            valeurEstimée: Math.round(valeurActuelle) 
        });
    } catch (err) { res.status(404).json({ message: "Véhicule introuvable" }); }
});

// 4. DELETE Sécurisé (Middleware Header)
app.delete('/api/vehicules/:id', async (req, res) => {
    const v = await Vehicle.findById(req.params.id);
    
    // Si voiture de luxe (> 50k), vérification du code secret
    if (v.prixAchat > 50000) {
        const adminCode = req.headers['x-admin-code'];
        if (adminCode !== '1234') {
            return res.status(403).json({ message: "Sécurité : Code admin requis pour les véhicules de luxe" });
        }
    }

    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: "Véhicule supprimé du parc" });
});

app.listen(3000, () => console.log("Serveur Garage sur port 3000"));