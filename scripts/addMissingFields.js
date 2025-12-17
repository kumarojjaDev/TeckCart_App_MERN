import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const addMissingFields = async () => {
    try {
        const dataPath = path.join(__dirname, '../data/products.json');
        const data = await fs.readFile(dataPath, 'utf-8');
        const products = JSON.parse(data);

        let originalIdCounter = 1;

        const updatedProducts = products.map(product => {
            const updatedProduct = { ...product };

            // Add originalid if missing
            if (!updatedProduct.originalid) {
                updatedProduct.originalid = originalIdCounter;
            }

            // Add rating if missing
            if (!updatedProduct.rating) {
                updatedProduct.rating = {
                    rate: 0,
                    count: 0
                };
            }

            // Add discount if missing
            if (!updatedProduct.discount) {
                updatedProduct.discount = 0;
            }

            originalIdCounter++;
            return updatedProduct;
        });

        // Write back to file
        await fs.writeFile(dataPath, JSON.stringify(updatedProducts, null, 2));
        console.log('Missing fields added successfully');

    } catch (error) {
        console.error('Error adding missing fields:', error);
    }
};

addMissingFields();