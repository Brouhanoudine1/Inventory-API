import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const sendOTPEmail = async (email, otp) => {
    await transporter.sendMail({    
        from: process.env.SMTP_FROM,
        to: email,
        subject: "Vérification de votre adresse e-mail",
        text: `Votre code de vérification est : ${otp}. Il expire dans 5 minutes.`,
        html: `
            <h2>Vérification de votre adresse e-mail</h2>
            <p>Voici votre code de vérification :</p>
            <h1>${otp}</h1>
            <p>Ce code expire dans 5 minutes.</p>
        `
    });
};

const emailService = {
    sendOTPEmail
};

export default emailService;
