import express from 'express';
import authorizeRole from '../Middlewares/authorizeRole.js';
import verifyToken from '../Middlewares/verifyToken.js';
import {
    createManyOrders,
    createOrder,
    deleteOrder,
    getAllOrders,
    getOrderById,
    searchOrders,
    updateOrder
} from '../controllers/orderController.js';

const router = express.Router();


/**
 * @swagger
 * /order:
 *   post:
 *     summary: Créer une commande
 *     tags: [Commandes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customer
 *               - product
 *               - quantity
 *             properties:
 *               customer:
 *                 type: string
 *                 example: Brouhane
 *               product:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               quantity:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       201:
 *         description: Commande créée avec succès
 *       400:
 *         description: Données invalides ou stock insuffisant
 *       404:
 *         description: Produit introuvable
 */
router.post('/order', createOrder);


/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Récupérer toutes les commandes
 *     tags: [Commandes]
 *     responses:
 *       200:
 *         description: Liste des commandes récupérée
 *       404:
 *         description: Aucune commande trouvée
 */
router.get('/orders', getAllOrders);

/**
 * @swagger
 * /order/search:
 *   get:
 *     summary: Rechercher des commandes
 *     tags: [Commandes]
 *     parameters:
 *       - in: query
 *         name: customer
 *         schema:
 *           type: string
 *         description: Nom du client
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Statut de la commande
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
 *     responses:
 *       200:
 *         description: Commandes trouvées
 *       404:
 *         description: Aucune commande trouvée
 */
router.get('/order/search', searchOrders);

/**
 * @swagger
 * /order/{id}:
 *   delete:
 *     summary: Supprimer une commande
 *     tags: [Commandes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant MongoDB de la commande
 *     responses:
 *       200:
 *         description: Commande supprimée
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Permissions insuffisantes
 *       404:
 *         description: Commande introuvable
 */
router.delete('/order/:id', verifyToken, authorizeRole("admin"), deleteOrder);

/**
 * @swagger
 * /order/{id}:
 *   put:
 *     summary: Modifier une commande
 *     tags: [Commandes]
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
 *               customer:
 *                 type: string
 *               product:
 *                 type: string
 *               quantity:
 *                 type: integer
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Commande modifiée
 *       400:
 *         description: Données invalides
 *       404:
 *         description: Commande introuvable
 */
router.put('/order/:id', updateOrder);

/**
 * @swagger
 * /order/{id}:
 *   get:
 *     summary: Consulter une commande par son identifiant
 *     tags: [Commandes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identifiant MongoDB de la commande
 *     responses:
 *       200:
 *         description: Commande trouvée
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Commande introuvable
 */
router.get('/order/:id', getOrderById);

/**
 * @swagger
 * /order/bulk:
 *   post:
 *     summary: Enregistrer plusieurs commandes
 *     tags: [Commandes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               properties:
 *                 customer:
 *                   type: string
 *                 product:
 *                   type: string
 *                 quantity:
 *                   type: integer
 *     responses:
 *       201:
 *         description: Commandes enregistrées avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/order/bulk', createManyOrders)


export default router;