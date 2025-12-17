import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const router = express.Router();

/**
 * GET /api/admin/stats
 * Get dashboard stats
 */
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const userCount = await User.count();
        const productCount = await Product.count();
        const orderCount = await Order.count();

        res.json({
            users: userCount,
            products: productCount,
            orders: orderCount
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
});

/**
 * GET /api/admin/users
 * List all users
 */
router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
});

// New endpoint: get all users with their cart details (admin only)
router.get('/user-carts', protect, admin, async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        // Each user already includes the cart JSONB column
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user carts', error: error.message });
    }
});

/**
 * DELETE /api/admin/users/:id
 * Delete a user
 */
/**
 * PUT /api/admin/products/:id
 * Update a product
 */
router.put('/products/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (product) {
            product.name = req.body.name || product.name;
            product.title = req.body.title || product.title;
            product.price = req.body.price || product.price;
            product.discount = req.body.discount !== undefined ? req.body.discount : product.discount;
            product.description = req.body.description || product.description;
            product.category = req.body.category || product.category;
            product.brand = req.body.brand || product.brand;
            product.image_url = req.body.image_url || product.image_url;
            product.images = req.body.images || product.images;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error: error.message });
    }
});

router.delete('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (user) {
            await user.destroy();
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
});

export default router;
