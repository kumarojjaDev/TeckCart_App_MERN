import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const registerUser = async (email, password) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
        email,
        password: hashedPassword,
        isVerified: true,
    });
    return user;
};

export const findUserByEmail = async (email) => {
    return await User.findOne({ where: { email } });
};

export const generateToken = (userId, email) => {
    return jwt.sign({ id: userId, email }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

export const validatePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}; export const updatePassword = async (userId, newPassword) => {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return await User.update(
        { password: hashedPassword },
        { where: { id: userId } }
    );
};

export const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

export const findUserById = async (id) => {
    return await User.findByPk(id);
};

export const updateUserProfile = async (userId, data) => {
    return await User.update(data, { where: { id: userId } });
};
