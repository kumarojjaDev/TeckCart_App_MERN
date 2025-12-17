import Product from '../models/Product.js';

export const getProducts = async (req, res) => {
    try {
        const products = await Product.findAll();
        // Map to ensure frontend compatibility if field names differ
        const formatted = products.map(p => ({
            ...p.dataValues,
            title: p.title || p.name, // Fallback
            images: p.images && p.images.length > 0 ? p.images : [p.image_url],
            price: p.price || 0
        }));
        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Product.findOne({ where: { id: req.params.id } });
        if (product) {
            res.json({
                ...product.dataValues,
                title: product.title || product.name,
                images: product.images && product.images.length > 0 ? product.images : [product.image_url]
            });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error fetching product', error: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (product) {
            await product.destroy();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error deleting product', error: error.message });
    }
};

export const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, brand, image_url } = req.body;
        const product = await Product.create({
            name,
            price,
            description,
            category,
            brand,
            image_url,
            images: [image_url],
            rating: { rate: 0, count: 0 },
            originalId: Math.floor(Math.random() * 100000) // Temp ID logic
        });
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Error creating product', error: error.message });
    }
};
