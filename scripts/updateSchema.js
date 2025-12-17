import { sequelize } from '../config/db.js';
import User from '../models/User.js';

const updateSchema = async () => {
    try {
        await sequelize.authenticate();
        console.log('PostgreSQL Connected');

        // alter: true adds new columns without dropping tables
        await User.sync({ alter: true });
        console.log('User table schema updated successfully');

        process.exit();
    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
};

updateSchema();
