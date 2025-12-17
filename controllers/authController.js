import * as authService from '../services/authService.js';
import * as emailService from '../services/emailService.js';

// Temporary storage for verification codes (consider Redis for production)
const verificationCodes = {};

export const sendVerificationCode = async (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: "Email required" });

    const existingUser = await authService.findUserByEmail(email);
    if (existingUser) return res.status(400).json({ message: "Email already registered" });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    verificationCodes[email] = { code, expiresAt };

    const sent = await emailService.sendVerificationEmail(email, code);
    if (sent) {
        res.json({ message: "Verification code sent to your email" });
    } else {
        res.status(500).json({ message: "Failed to send email" });
    }
};

export const verifyCode = async (req, res) => {
    const { email, code } = req.body;

    if (!email || !code) return res.status(400).json({ message: "Email and code required" });

    const stored = verificationCodes[email];
    if (!stored) return res.status(400).json({ message: "No verification code sent for this email" });

    if (new Date() > stored.expiresAt) {
        delete verificationCodes[email];
        return res.status(400).json({ message: "Verification code expired" });
    }

    if (stored.code !== code) return res.status(400).json({ message: "Invalid verification code" });

    // Code is valid. In a real app, you might issue a temporary token or just return success
    // and let the client proceed to the next step (setting password).
    // We'll just return success here.
    delete verificationCodes[email];
    res.json({ message: "Email verified successfully" });
};

export const register = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    try {
        const user = await authService.registerUser(email, password);
        res.status(201).json({ message: "Registration successful" });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authService.findUserByEmail(email);
        if (!user) return res.status(400).json({ message: "User not registered" });

        const isValid = await authService.validatePassword(password, user.password);
        if (!isValid) return res.status(400).json({ message: "Invalid password" });

        const token = authService.generateToken(user.id, user.email);

        res.json({
            message: "Login successful",
            token,
            user: {
                email: user.email,
                id: user.id,
                role: user.role
            },
            cart: user.cart
        });
    } catch (error) {
        res.status(500).json({ message: "Login failed", error: error.message });
    }
};

export const changePassword = async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const user = await authService.findUserByEmail(email);
        if (!user) return res.status(404).json({ message: "User not found" });

        const isValid = await authService.validatePassword(oldPassword, user.password);
        if (!isValid) return res.status(400).json({ message: "Incorrect old password" });

        await authService.updatePassword(user.id, newPassword);
        res.json({ message: "Password updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error updating password", error: error.message });
    }
};

export const sendForgotPasswordCode = async (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: "Email required" });

    try {
        const user = await authService.findUserByEmail(email);
        if (!user) return res.status(404).json({ message: "User not registered" });

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        verificationCodes[email] = { code, expiresAt };

        const sent = await emailService.sendVerificationEmail(email, code);
        if (sent) {
            res.json({ message: "Verification code sent to your email" });
        } else {
            res.status(500).json({ message: "Failed to send email" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error processing request", error: error.message });
    }
};

export const resetPassword = async (req, res) => {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const stored = verificationCodes[email];
    if (!stored) return res.status(400).json({ message: "No verification code sent" });

    if (new Date() > stored.expiresAt) {
        delete verificationCodes[email];
        return res.status(400).json({ message: "Code expired" });
    }

    if (stored.code !== code) return res.status(400).json({ message: "Invalid code" });

    try {
        const user = await authService.findUserByEmail(email);
        if (!user) return res.status(404).json({ message: "User not found" });

        await authService.updatePassword(user.id, newPassword);
        delete verificationCodes[email]; // Clear code after use
        res.json({ message: "Password reset successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error resetting password", error: error.message });
    }
};

export const getProfile = async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    try {
        const decoded = authService.verifyToken(token);
        const user = await authService.findUserById(decoded.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            isVerified: user.isVerified,
            role: user.role
        });
    } catch (error) {
        res.status(401).json({ message: "Token is not valid" });
    }
};

export const updateProfile = async (req, res) => {
    const { firstName, lastName, phone } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    try {
        const decoded = authService.verifyToken(token);
        await authService.updateUserProfile(decoded.id, { firstName, lastName, phone });
        res.json({ message: "Profile updated successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error updating profile", error: error.message });
    }
};

