
import express from "express";
import authController from "../controllers/AuthController.js";
import validate from "../Middlewares/validation.js";
import { registerSchema, loginSchema, resendOTPSchema } from "../validations/AuthValidation.js";

const router = express.Router();


/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Inscrire un nouvel utilisateur
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inscription réussie
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Adresse email déjà utilisée
 */
router.post("/register", validate(registerSchema), authController.register);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Vérifier le code OTP envoyé par email
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: Adresse email vérifiée
 *       400:
 *         description: Code OTP invalide ou expiré
 *       404:
 *         description: Utilisateur introuvable
 */
router.post("/verify-otp", authController.verifyOTP);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Connecter un utilisateur
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Connexion réussie avec génération du token JWT
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Identifiants incorrects
 *       403:
 *         description: Adresse email non vérifiée
 */
router.post("/login", validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/resend-otp:
 *   post:
 *     summary: Renvoyer un code OTP
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Nouveau code OTP envoyé
 *       400:
 *         description: Demande invalide
 *       404:
 *         description: Utilisateur introuvable
 */
router.post("/resend-otp", validate(resendOTPSchema), authController.resendOTP);


export default router;
