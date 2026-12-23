import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connecterDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connexion réussie !");
    } catch (error) {
        console.log("Erreur de connexion à la base de données !");
        console.log("Erreur MongoDB :", error.message);
        throw error;
        
    
    

    }
};

export default connecterDB;