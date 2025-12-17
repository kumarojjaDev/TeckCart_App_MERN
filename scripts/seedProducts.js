import { sequelize } from '../config/db.js';
import Product from '../models/Product.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedProducts = async () => {
    try {
        await sequelize.authenticate();
        console.log('PostgreSQL Connected');

        // ONLY reset the Product table, keep Users intact
        await Product.sync({ force: true });
        console.log('Product table reset (Users table preserved)');

        const dataPath = path.join(__dirname, '../data/products.json');
        const data = await fs.readFile(dataPath, 'utf-8');
        const products = JSON.parse(data);

        // Map JSON data to Sequelize model structure if needed
        // Assuming JSON structure matches model or is close enough
        const productData = products.map(p => ({
            ...p,
            originalId: p.id, // Keep original ID
            id: undefined, // Let Postgres handle primary key
            images: p.images || [p.image_url], // Ensure images array
        }));

        await Product.bulkCreate(productData);
        console.log('Products seeded successfully');

        process.exit();
    } catch (error) {
        console.error('Error seeding products:', error);
        process.exit(1);
    }
};

seedProducts();
