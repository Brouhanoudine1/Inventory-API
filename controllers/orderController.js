import { IdValidation, OrderValidation } from "../validations/orderValidation.js";
import { orderService } from "../services/orderService.js";
import z from "zod";

export const createOrder = async (req, res) => {
    try {
        const data = req.body;

        const result = OrderValidation.safeParse(data);
        if (!result.success) {
            const error = result.error.issues.map((error) => ({
                message: error.message
            }));

            return res.status(400).json({
                message: error
            });
        }
        const order = await orderService.createOrder(data);
        return res.status(201).json({
            message: "Votre commande a été créer !"
        })
    } catch (error) {
        return res.status(404).json({
            message: error.message
        });
    }
};

export const getAllOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();

        return res.status(200).json({
            message: 'Liste des commandes !',
            commande: orders
        })
    } catch(error) {
        return res.status(404).json({
            message: error.message
        });
    }
};

export const deleteOrder = async (req, res) => {
    try {
        const id = req.params.id;
        const result = IdValidation.safeParse({_id: id});

        if(!result.success) {
            return res.status(400).json({
                 message: "L'identifiant est invalide !"
            });
        }
        const order = await orderService.deleteOrder(id);

        return res.status(200).json({
            message: "Le produit a été supprimé !"
        });

    } catch(error) {
        res.status(400).json({
            message: error.message
        });
    }
};
export const updateOrder = async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;

        // 1. Vérifier les données reçues
        const result = OrderValidation.safeParse(data);

        if (!result.success) {
            const errors = result.error.issues.map((error) => ({
                message: error.message
            }));

            return res.status(400).json({
                message: errors
            });
        }

        // 2. Appeler le service
        const updatedOrder = await orderService.updateOrder(id, result.data);

        // 3. Retourner le résultat
        return res.status(200).json({
            message: "Votre commande a été modifiée avec succès !",
            order: updatedOrder
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};
export const getOrderById = async (req, res) => {
    try {
        const id = req.params.id;
        const result = IdValidation.safeParse({_id: id});

        if(!result.success) {
            return res.status(400).json({
                message: "Identifiant invalide !"
            });
        }
        const order = await orderService.getOrderById(id);

        res.status(200).json({
            message: "Commande trouvée !",
            Commande: order
        });
    } catch(error) {
        res.status(404).json({
            message: error.message
        });
    }
};

export const searchOrders = async (req, res) => {
    try {
        const filter = {
            customer: req.query.customer,
           
        };
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.max(Number(req.query.limit) || 10, 100)
        const orders = await orderService.searchOrder(filter, page, limit);

        return res.status(200).json({
            message: "Commande trouvée !",
            orders
        });

    } catch (error) {
        return res.status(404).json({
            message: error.message
        });
    }
};
export const createManyOrders = async (req, res) => {
    try {
        const result = z.array(OrderValidation).safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues
            });
        }

        const Orders = await orderService.createManyOrders(result.data);

        return res.status(201).json({
            message: "Commandes enregistrées avec succès !",
            Orders
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};