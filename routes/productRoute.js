import express from 'express';
import authorizeRole from '../Middlewares/authorizeRole.js';
import verifyToken from '../Middlewares/verifyToken.js';
import {
    createManyProducts,
    createProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    searchProducts,
    updateProduct
} from '../controllers/productController.js';


const router = express.Router();

/**
 * @swagger
 * /product:
 *   post:
 *     summary: Créer un produit
 *     tags: [Produits]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - stock
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ordinateur HP
 *               price:
 *                 type: number
 *                 example: 250000
 *               stock:
 *                 type: integer
 *                 example: 10
 *               description:
 *                 type: string
 *                 example: Ordinateur performant
 *               category:
 *                 type: string
 *                 example: Electronique
 *     responses:
 *       201:
 *         description: Produit enregistré avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/product', createProduct);

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Récupérer la liste des produits
 *     tags: [Produits]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Numéro de la page
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *         description: Nombre de produits par page
 *     responses:
 *       200:
 *         description: Liste des produits récupérée
 *       404:
 *         description: Aucun produit trouvé
 */
router.get('/products', getAllProducts);

/**
 * @swagger
 * /product/search:
 *   get:
 *     summary: Rechercher des produits
 *     tags: [Produits]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Nom du produit
 *       - in: query
 *         name: price
 *         schema:
 *           type: number
 *         description: Prix exact du produit
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Catégorie du produit
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *     responses:
 *       200:
 *         description: Produits trouvés
 *       404:
 *         description: Aucun produit trouvé
 */
router.get("/product/search", searchProducts);

/**
 * @swagger
 * /product/{id}:
 *   get:
 *     summary: Consulter un produit par son identifiant
 *     tags: [Produits]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant MongoDB du produit
 *     responses:
 *       200:
 *         description: Produit trouvé
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Produit introuvable
 */
router.get('/product/:id', getProductById);

/**
 * @swagger
 * /product/{id}:
 *   put:
 *     summary: Modifier un produit
 *     tags: [Produits]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Produit modifié
 *       400:
 *         description: Données ou identifiant invalides
 *       404:
 *         description: Produit introuvable
 */
router.put('/product/:id', updateProduct);
/**
 * @swagger
 * /product/{id}:
 *   delete:
 *     summary: Supprimer un produit
 *     tags: [Produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant MongoDB du produit
 *     responses:
 *       200:
 *         description: Produit supprimé
 *       400:
 *         description: Identifiant invalide
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Permissions insuffisantes
 *       404:
 *         description: Produit introuvable
 */
router.delete('/product/:id',verifyToken, authorizeRole("admin"), deleteProduct);

/**
 * @swagger
 * /products/bulk:
 *   post:
 *     summary: Enregistrer plusieurs produits
 *     tags: [Produits]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - name
 *                 - price
 *                 - stock
 *                 - category
 *               properties:
 *                 name:
 *                   type: string
 *                 price:
 *                   type: number
 *                 stock:
 *                   type: integer
 *                 description:
 *                   type: string
 *                 category:
 *                   type: string
 *     responses:
 *       201:
 *         description: Produits enregistrés avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/products/bulk', createManyProducts);



export default router;