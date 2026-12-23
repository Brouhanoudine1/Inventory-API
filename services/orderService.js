// Importe le modèle permettant d'accéder aux commandes stockées en base de données.
import Orders from "../models/orders.js";

// Importe le modèle permettant d'accéder aux produits et de modifier leur stock.
import Product from "../models/products.js";

// Fonction asynchrone permettant de créer une nouvelle commande.
const createOrder = async (data) => {
    // Recherche le produit concerné par la commande à partir de son identifiant.
    const product = await Product.findById(data.product)

    // Vérifie que le produit existe dans la base de données.
    if (!product) {
        throw new Error("Ce produit n'existe pas !");
    }

    // Vérifie que la quantité demandée ne dépasse pas le stock disponible.
    if (data.quantity > product.stock) {
        throw new Error("La quantité du stock est insuffisant !")
    }

    // Crée la commande dans la base de données avec les données reçues.
    const newOrder = await Orders.create(data);

    // Met à jour le stock du produit après la création de la commande.
    await Product.findByIdAndUpdate(
        data.product,
        { stock: product.stock - data.quantity },
        { new: true }
    );

    // Retourne la commande nouvellement créée.
    return newOrder;
};

// Fonction asynchrone permettant de récupérer toutes les commandes.
const getAllOrders = async () => {
    // Recherche toutes les commandes et récupère uniquement le nom du produit associé.
    const orders = await Orders.find().populate({ path: 'product', select: "name -_id" });

    // Vérifie si aucune commande n'a été trouvée.
    if (orders.length === 0) {
        const error = new Error("Aucune commande trouvée !");
        error.statusCode = 404;
        throw error;
    }

    // Retourne la liste des commandes trouvées.
    return orders;
};
const getOrderById = async (id) => {
    const order = await Orders.findById(id).populate({ path: 'product', select: "name -_id" });

    if (!order) {
        const error = new Error("Aucune commande trouvée !");
        error.statusCode = 404;
        throw error;
    }

    return order;
}

// Fonction asynchrone permettant de supprimer une commande.
const deleteOrder = async (id) => {
    // Recherche la commande et charge les informations complètes du produit associé.
    const order = await Orders.findById(id).populate("product");

    // Vérifie que la commande existe dans la base de données.
    if (!order) {
        const error = new Error("Aucune commande trouvée !");
        error.statusCode = 404;
        throw error;
    }

    // Vérifie que la commande est en attente avant de restaurer son stock.
    if (order.status === "pending" && order.product) {
        // Ajoute au stock la quantité associée à la commande supprimée.
        await Product.findByIdAndUpdate(
            order.product._id,
            { stock: order.product.stock + order.quantity },
            { new: true }
        );
    } else {
        const error = new Error(
            "Vous ne pouvez pas supprimer cette commande car elle a déjà été validée !"
        );
        error.statusCode = 403;
        throw error;
    }

    // Supprime la commande après la mise à jour éventuelle du stock.
    const deletedOrder = await Orders.findByIdAndDelete(id);

    // Retourne la commande supprimée.
    return deletedOrder;
};

const updateOrder = async (id, data) => {
    // 1. Récupérer la commande existante
    const order = await Orders.findById(id).populate("product");

    if (!order) {
        const error = new Error("Aucune commande trouvée !");
        error.statusCode = 404;
        throw error;
    }

    // 2. Vérifier le statut
    if (order.status !== "pending") {
        const error = new Error("Cette commande est déjà validée !");
        error.statusCode = 403;
        throw error;
    }

    // 3. Vérifier le nouveau produit
    const newProduct = await Product.findById(data.product);

    if (!newProduct) {
        const error = new Error("Ce produit n'existe pas !");
        error.statusCode = 404;
        throw error;
    }

    // 4. Calculer la quantité à ajouter ou à restituer
    const oldQuantity = order.quantity;
    const newQuantity = data.quantity;
    const difference = newQuantity - oldQuantity;

    // 5. Vérifier le stock disponible
    // Si le produit reste le même, on tient compte de l'ancien stock réservé.
    if (order.product._id.equals(newProduct._id)) {
        if (difference > newProduct.stock) {
            throw new Error("Stock insuffisant !");
        }

        await Product.findByIdAndUpdate(
            newProduct._id,
            { $inc: { stock: -difference } }
        );
    } else {
        // Restituer l'ancien stock si l'ancien produit existe
        if (order.product) {
            await Product.findByIdAndUpdate(
                order.product._id,
                { $inc: { stock: oldQuantity } }
            );
        }

        if (newQuantity > newProduct.stock) {
            throw new Error("Stock insuffisant pour le nouveau produit !");
        }

        await Product.findByIdAndUpdate(
            newProduct._id,
            { $inc: { stock: -newQuantity } }
        );
    }

    // 6. Mettre à jour la commande
    order.customer = data.customer;
    order.product = data.product;
    order.quantity = newQuantity;
    order.status = data.status;



    const updatedOrder = await order.save();

    console.log("Commande enregistrée :", updatedOrder);

    return updatedOrder;
};

const searchOrder = async (filter, page, limit) => {
    const query = {};
    const skip = (page - 1) * limit;
    // Recherche par nom
    if (filter.customer) {
        query.customer = {
            $regex: filter.customer,
            $options: "i"
        };
    }
    const order = await Orders.find(query)
        .skip(skip)
        .limit(limit);

    if (order.length === 0) {
        throw new Error("Aucune commande trouvée !");
    }

    return order;
};

const createManyOrders = async (data) => {
    const orders = await Orders.insertMany(data);
    return orders;
};

// Exporte l'ensemble des fonctions du service afin qu'elles puissent être utilisées ailleurs.
export const orderService = {
    // Fonction de création de commande.
    createOrder,

    // Fonction de récupération de toutes les commandes.
    getAllOrders,

    // Fonction de suppression de commande.
    deleteOrder,

    // Fonction de mise à jour de commande
    updateOrder,

    // Fonction qui récupère un produit
    getOrderById,

    // Fonction qui recherche un produit par son nom
    searchOrder,

    createManyOrders
}