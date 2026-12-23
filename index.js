import app from './app.js';
import connecterDB from './config/database.js';

const demarrerServeur = async () => {
    try {
        await connecterDB();

        app.listen(process.env.PORT, () => {
            console.log("Serveur démarré");
        });

    } catch (error) {
        console.log("Impossible de démarrer le serveur.");
        process.exit(1);
    }
};

demarrerServeur();