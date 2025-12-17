import { sequelize } from '../config/db.js';
import User from '../models/User.js';
import bcrypt from 'bcrypt';

const updateSchemaRole = async () => {
    try {
        await sequelize.authenticate();
        console.log('PostgreSQL Connected');

        // alter: true adds new columns without dropping tables
        await User.sync({ alter: true });
        console.log('User table schema updated with role column');

        // Seed Admin User
        const adminEmail = 'admin@techkart.com';
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });

        if (!existingAdmin) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                firstName: 'Admin',
                lastName: 'User',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                isVerified: true
            });
            console.log(`Admin created: ${adminEmail} / admin123`);
        } else {
            if (existingAdmin.role !== 'admin') {
                await existingAdmin.update({ role: 'admin' });
                console.log(`Updated existing user ${adminEmail} to admin role`);
            } else {
                console.log('Admin user already exists');
            }
        }

        process.exit();
    } catch (error) {
        console.error('Error updating schema:', error);
        process.exit(1);
    }
};

updateSchemaRole();
