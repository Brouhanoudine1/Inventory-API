import multer from "multer";

const errorMiddleware = (error, req, res, next) => {

    // Erreur Multer
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "Le fichier ne doit pas dépasser 1 Mo."
            });
        }
    }

    // Erreur de format de fichier
    if (error.message === "Seuls les fichiers CSV sont autorisés.") {
        return res.status(400).json({
            message: error.message
        });
    }
    
    
    // Erreur de connexion à MongoDB
    if (error.message?.includes("buffering timed out")) {
        return res.status(503).json({
            message: "La base de données est temporairement indisponible."
        });
    }

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        message: statusCode === 500
            ? "Une erreur interne est survenue."
            : error.message
    });
};

export default errorMiddleware;