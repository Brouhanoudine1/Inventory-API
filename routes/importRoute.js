import express from "express";
import multer from "multer";
import csv from "csv-parser";
import { Readable } from "stream";
import productImportSchema from "../validations/productImportValidation.js";
import { productService } from "../services/productService.js";

const router = express.Router();

const upload = multer({
    limits: {
        fileSize: 1_000_000
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "text/csv") {
            cb(null, true);
        } else {
            cb(new Error("Seuls les fichiers CSV sont autorisés."));
        }
    }
});


/**
 * @swagger
 * /imports:
 *   post:
 *     summary: Importer des produits depuis un fichier CSV
 *     tags: [Importation]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Fichier CSV contenant les produits
 *     responses:
 *       201:
 *         description: Produits importés avec succès
 *       400:
 *         description: Fichier absent ou données CSV invalides
 *       413:
 *         description: Fichier trop volumineux (limite de 1 Mo)
 *       500:
 *         description: Erreur interne lors de l'importation
 */
router.post("/", upload.single("file"), (req, res, next) => {

    if (!req.file) {
        return res.status(400).json({
            message: "Veuillez sélectionner un fichier."
        });
    }

    const products = [];

    Readable.from(req.file.buffer)
        .pipe(csv())
        .on("data", (row) => {
            products.push(row);
        })
        .on("end", async () => {

            const validatedProducts = [];

            for (const product of products) {
                const result = productImportSchema.safeParse(product);

                if (!result.success) {
                    return res.status(400).json({
                        message: "Certaines données du fichier CSV sont invalides.",
                        errors: result.error.issues
                    });
                }
                validatedProducts.push(result.data);

            }
            const importedProducts = await productService.importProducts(validatedProducts);
            res.status(201).json({
                message: "Produits importés avec succès.",
                count: importedProducts.length,
                products: importedProducts
            });
        })
        .on("error", next);

});

export default router;