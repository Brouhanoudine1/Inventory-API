
import { User } from "../models/User.js";
import bcrypt from "bcrypt";
import otpService from "./otpService.js";
import emailService from "./emailService.js";
import jwt from "jsonwebtoken";

const register = async (data) => {
    const { name, email, password } = data;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("Cette adresse e-mail est déjà utilisée.");
    }

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 12);

    // Générer et hasher le code OTP
    const otp = otpService.generateOTP();
    const otpHash = await otpService.hashOTP(otp);

    // Créer l'utilisateur non vérifié
    const user = await User.create({
        name,
        email,
        passwordHash,
        isVerified: false,
        otpHash,
        otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
        otpAttempts: 0
    });

    // Envoyer le code par e-mail
    try {
        await emailService.sendOTPEmail(email, otp);
    } catch (error) {
        await User.findByIdAndDelete(user._id);

        throw new Error("Impossible d'envoyer le code de vérification. Réessayez.");
    }

    return {
        message: "Inscription enregistrée. Vérifiez votre adresse e-mail."
    };
};


const verifyOTP = async (email, otp) => {
    const user = await User.findOne({ email })
        .select("+otpHash +otpExpiresAt +otpAttempts");


    if (!user) {
        throw new Error("Utilisateur introuvable.");
    }

    if (user.isVerified) {
        throw new Error("Cette adresse e-mail est déjà vérifiée.");
    }

    if (!user.otpHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
        throw new Error("Code OTP expiré ou invalide.");
    }

    if (user.otpAttempts >= 5) {
        throw new Error("Nombre maximal de tentatives atteint.");
    }

    const isValid = await otpService.verifyOTP(otp, user.otpHash);

    if (!isValid) {
        user.otpAttempts += 1;
        await user.save();

        throw new Error("Code OTP incorrect.");
    }

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpAttempts = 0;

    await user.save();

    return {
        message: "Adresse e-mail vérifiée avec succès."
    };
};


const login = async (data) => {
    const { email, password } = data;

    const user = await User.findOne({ email })
        .select("+passwordHash");

    if (!user) {
        throw new Error("Adresse email ou mot de passe incorrect.");
    }

    if (!user.isVerified) {
        throw new Error("Veuillez vérifier votre adresse e-mail avant de vous connecter.");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Adresse email ou mot de passe incorrect.");
    }

    // Génération du token à l'étape suivante.
    const token = jwt.sign(
        {
            userId: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    return {
        message: "Connexion réussie.",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    };
};

const resendOTP = async (email) => {
    const user = await User.findOne({ email })
        .select("+otpLastSentAt");

    if (!user) {
        throw new Error("Utilisateur introuvable.");
    }

    if (user.isVerified) {
        throw new Error("Cette adresse e-mail est déjà vérifiée.");
    }

    // Vérifier le délai de 60 secondes
    if (user.otpLastSentAt) {
        const elapsedTime = Date.now() - user.otpLastSentAt.getTime();

        if (elapsedTime < 60 * 1000) {
            throw new Error("Veuillez attendre avant de demander un nouveau code.");
        }
    }

    // Générer un nouveau code
    const otp = otpService.generateOTP();
    const otpHash = await otpService.hashOTP(otp);

    user.otpHash = otpHash;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.otpLastSentAt = new Date();

    await user.save();

    await emailService.sendOTPEmail(email, otp);

    return {
        message: "Un nouveau code de vérification a été envoyé."
    };
};

const authService = {
    register,
    verifyOTP,
    login,
    resendOTP
};

export default authService;
