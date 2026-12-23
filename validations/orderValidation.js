import z from "zod";

export const OrderValidation = z.object({
    customer: z.string({
        error: "Le nom du client est obligatoire !"
    }).trim().min(3, {
        error: "Le nom doit contenir au moins 3 caractères !"
    }),
    product: z.string().regex(/^[0-9a-fA-F]{24}$/, {
        error: "Ce produit n'existe pas !"
    }),
    quantity: z.number({
        error: "Le champs quantité ne doit pas être vide !"
    }).int({
        error: "La valeur saisie doit être un nombre !"
    }).positive({
        error: "La valeur saisie doit être positive !"
    }),
    status: z.enum(["pending", "validated", "cancelled"], {
        error: "Statut de commande invalide !"
    })
});
export const IdValidation = z.object({
    _id: z.string().regex(/^[0-9a-fA-F]{24}$/, {
        error: "L'identifiant est invalide !"
    })
});