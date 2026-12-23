
import express from 'express';
import helmet from "helmet";
import authRoutes from './routes/AuthRoute.js';
import errorMiddleware from './Middlewares/errorMiddleware.js';
import orderRoute from './routes/orderRoute.js';
import productRoute from './routes/productRoute.js';
import { rateLimit } from "express-rate-limit";
import cors from "cors";
import importRoute from "./routes/importRoute.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

const app = express();

app.use(express.json());
app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173"
}));

const limiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    message: {
        message: "Vous avez dépassé le nombre de requêtes autorisées. Veuillez réessayer dans une minute."
    }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        message: "Trop de tentatives de connexion. Réessayez dans 15 minutes."
    }
});

app.use(limiter);
app.use('/api/auth/login', loginLimiter);

// Documentation Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', orderRoute);
app.use('/api', productRoute);
app.use("/api/imports", importRoute);

// Gestion des erreurs
app.use(errorMiddleware);

export default app;
