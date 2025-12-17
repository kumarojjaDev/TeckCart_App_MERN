import Order from '../models/Order.js';

export const addOrderItems = async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        totalPrice
    } = req.body;

    if (orderItems && orderItems.length === 0) {
        res.status(400).json({ message: 'No order items' });
        return;
    }

    try {
        const order = await Order.create({
            items: orderItems,
            UserId: req.user.id,
            shippingAddress,
            paymentMethod,
            totalAmount: totalPrice
        });

        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: 'Error creating order', error: error.message });
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { UserId: req.user.id }
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
};

export const getOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({ include: 'User' }); // Include user details
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all orders', error: error.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    console.log(`Updating order ${req.params.id} to status: ${req.body.status}`);
    try {
        const order = await Order.findByPk(req.params.id);
        if (order) {
            order.status = req.body.status || order.status;
            const updatedOrder = await order.save();
            console.log('Order updated successfully:', updatedOrder.toJSON());
            res.json(updatedOrder);
        } else {
            console.log('Order not found');
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error('Update Order Error:', error);
        res.status(500).json({ message: 'Error updating order status', error: error.message });
    }
};
