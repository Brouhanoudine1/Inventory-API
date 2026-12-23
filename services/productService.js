import Product from "../models/products.js";

const createProduct = async (data) => {
    const newProduct = new Product(data);
    const product = await newProduct.save();
    if (!product) {
        throw new Error("Une est survenue lors de l'enregistrement !");
    }
    return product;
};
const getAllProducts = async (page, limit) => {
    const skip = (page - 1) * limit;

    const products = await Product.find()
        .skip(skip)
        .limit(limit);

    if (products.length === 0) {
        throw new Error("Aucun produit trouvé !");
    }

    return products;
};
const getProductById = async (id) => {
    const product = await Product.findById(id);

    if (!product) {
        const error = new Error("Aucun produit trouvé.");
        error.statusCode = 404;
        throw error;
    }
    return product;
};

export const updateProduct = async (id, data) => {
    const productUpdate = await Product.findByIdAndUpdate(
        id,
        data,
        { new: true, runValidators: true }
    );

    if (!productUpdate) {
        const error = new Error("Aucun produit trouvé !");
        error.statusCode = 404;
        throw error;
    }

    return productUpdate;
};

export const deleteProduct = async (id) => {
    const productDelete = await Product.findByIdAndDelete(id);

    if (!productDelete) {
        const error = new Error("Aucun produit trouvé !");
        error.statusCode = 404;
        throw error;
    }

    return productDelete;
};
const searchProduct = async (filters, page, limit) => {
    const query = {};

    // Recherche par nom
    if (filters.name) {
        query.name = {
            $regex: filters.name,
            $options: "i"
        };
    }
    // Recherche par prix
    if (filters.price) {
        query.price = Number(filters.price);
    }

    // Recherche par catégorie
    if (filters.category) {
        query.category = {
            $regex: filters.category,
            $options: "i"
        };
    }
    const skip = (page - 1) * limit;

    const products = await Product.find(query)
        .skip(skip)
        .limit(limit);

    if (products.length === 0) {
        const error = new Error("Aucun produit trouvé !");
        error.statusCode = 404;
        throw error;
    }

    return products;
};

const createManyProducts = async (data) => {
    const products = await Product.insertMany(data);
    return products;
};

const importProducts = async (products) => {
    const importedProducts = await Product.insertMany(products);

    return importedProducts;
};
export const productService = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    searchProduct,
    createManyProducts,
    importProducts
}