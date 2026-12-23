import { z } from "zod";

const productImportSchema = z.object({
    name: z.string().trim().min(1, "Le nom est obligatoire."),
    price: z.coerce.number().min(1, "Le prix doit être supérieur ou égal à 1."),
    stock: z.coerce.number().int().min(0, "Le stock doit être positif ou nul."),
    description: z.string().trim().optional(),
    category: z.string().trim().min(1, "La catégorie est obligatoire.")
});

export default productImportSchema;