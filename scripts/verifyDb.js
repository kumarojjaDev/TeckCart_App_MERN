import { sequelize } from '../config/db.js';
import Product from '../models/Product.js';

const verifyDb = async () => {
    try {
        await sequelize.authenticate();
        console.log('PostgreSQL Connected');

        const count = await Product.count();
        console.log(`Total Products in DB: ${count}`);

        if (count > 0) {
            const product = await Product.findOne();
            console.log('Sample Product:', JSON.stringify(product.toJSON(), null, 2));
        } else {
            console.log('No products found in the database.');
        }

        process.exit();
    } catch (error) {
        console.error('Error verifying database:', error);
        process.exit(1);
    }
};

verifyDb();
