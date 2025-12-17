import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';

const Order = sequelize.define('Order', {
    items: {
        type: DataTypes.JSONB,
        allowNull: false,
    },
    totalAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'pending', // pending, completed, cancelled
    },
    shippingAddress: {
        type: DataTypes.JSONB,
        allowNull: false,
    },
    paymentMethod: {
        type: DataTypes.STRING,
        defaultValue: 'COD',
    }
}, {
    timestamps: true,
});

// Define Relationship
Order.belongsTo(User);
User.hasMany(Order);

export default Order;
