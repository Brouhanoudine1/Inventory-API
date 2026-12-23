
import { z } from "zod";

export const registerSchema = z.object({
    name: z.string({
        error: "Le nom doit être renseigné !"
    }).trim().min(2, {
        error: "Le nom doit contenir au moins 2 caractères !"
    }),

    email: z.string({
        error: "L'email doit être renseigné !"
    }).trim().toLowerCase().pipe(
        z.email({
            error: "Veuillez fournir une adresse email valide !"
        })
    ),

    password: z.string({
        error: "Le mot de passe doit être renseigné !"
    }).min(8, {
        error: "Le mot de passe doit contenir au moins 8 caractères !"
    }),

    passwordValidation: z.string({
        error: "Veuillez confirmer votre mot de passe !"
    })
}).refine(
    (data) => data.password === data.passwordValidation,
    {
        message: "Les mots de passe ne correspondent pas !",
        path: ["passwordValidation"]
    }
);

export const loginSchema = z.object({
    email: z.email("Adresse e-mail invalide.")
        .toLowerCase()
        .trim(),

    password: z.string({
        error: "Le champs mot de passe doit être renseigner "
    })
        .min(8, "Le mot de passe doit contenir au moins 8 caractères !")
});
export const resendOTPSchema = z.object({
    email: z.email("Adresse e-mail invalide.")
        .toLowerCase()
        .trim()
});
