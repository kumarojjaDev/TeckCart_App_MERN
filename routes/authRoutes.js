import express from 'express';
import * as authController from '../controllers/authController.js';

const router = express.Router();

router.post('/send-verification-code', authController.sendVerificationCode);
router.post('/verify-code', authController.verifyCode);
router.post('/set-password', authController.register); // Reusing register logic for set-password step
router.post('/login', authController.login);

router.post('/change-password', authController.changePassword);
router.post('/forgot-password', authController.sendForgotPasswordCode);
router.post('/reset-password', authController.resetPassword);

router.get('/profile', authController.getProfile);
router.put('/profile', authController.updateProfile);

export default router;
