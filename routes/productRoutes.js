import express from 'express';
import * as productController from '../controllers/productController.js';

import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.delete('/:id', protect, admin, productController.deleteProduct);
router.post('/', protect, admin, productController.createProduct);

export default router;
