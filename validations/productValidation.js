import z from "zod";

export const productValidation = z.object({
    name: z.string({
        error: "Le champs nom est obligatoire !"
    }).min(2, {
        error: "Le nom doit contenir au moins deux caractères !"
    }),
    price: z.number({
        error: "Le champs prix doit être renseigner !"
    }).int({
        error: "La valeur saisi doit être un nombre !"
    }).positive({
        error: "Le prix saisi doit être une valeur positive !"
    }),
    stock: z.number({
        error: "Le champs quantité doit être renseigner !"
    }).int({
        error: "La valeur de la quantité saisi est incorrect !"
    }).positive({
        error: "La quantité doit être positive !"
    }),
    description: z.string({
        error: "Le contenu du champs description est invalide !"
    }),
    category: z.string({
        error: "Veuillez renseigner la catégorie !"
    }).min(2, {
        error: "La catégorie saisie doit contenir au mons 2 caractères !"
    })

});
export const IdValidation = z.object({
    _id: z.string().regex(/^[0-9a-fA-F]{24}$/, {
        error: "L'identifiant est invalide !"
    })
});