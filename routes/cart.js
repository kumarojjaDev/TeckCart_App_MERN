import express from "express";
import User from "../models/User.js";

const router = express.Router();

// Helper to find user (simplifying without middleware for now)
const findUserByEmail = async (email) => {
  return await User.findOne({ where: { email } });
};

/**
 * GET /api/cart/:email
 * Get user's cart
 */
router.get("/:email", async (req, res) => {
  const { email } = req.params;

  if (!email) return res.status(400).json({ message: "Email required" });

  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(404).json({ message: "User not found" });

    console.log(`Fetching cart for ${email}:`, user.cart ? user.cart.length : 0, "items");
    res.json(user.cart || []);
  } catch (error) {
    res.status(500).json({ message: "Error fetching cart", error: error.message });
  }
});

/**
 * POST /api/cart/add
 * Body: { userEmail, product: { ... } }
 */
router.post("/add", async (req, res) => {
  const { userEmail, product } = req.body;

  if (!userEmail || !product) {
    return res.status(400).json({ message: "userEmail and product are required" });
  }

  try {
    const user = await findUserByEmail(userEmail);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Use deep copy to ensure new reference
    let currentCart = JSON.parse(JSON.stringify(user.cart || []));

    // Check if product exists
    const existingIndex = currentCart.findIndex((item) => item.id === product.id);

    if (existingIndex > -1) {
      currentCart[existingIndex].quantity += 1;
    } else {
      currentCart.push({ ...product, quantity: 1 });
    }

    // Update DB
    console.log(`Saving cart for ${userEmail}. Count: ${currentCart.length}`);
    await user.update({ cart: currentCart });

    // VERIFICATION
    // await user.reload();
    // console.log(`VERIFY DB: Cart length is now ${user.cart.length}`);

    return res.json({
      message: "Product added to cart",
      cart: currentCart,
    });
  } catch (error) {
    console.error("Add Cart Error:", error);
    res.status(500).json({ message: "Error adding to cart", error: error.message });
  }
});

/**
 * POST /api/cart/remove
 * Body: { userEmail, productId }
 */
router.post("/remove", async (req, res) => {
  const { userEmail, productId } = req.body;

  if (!userEmail || !productId) {
    return res.status(400).json({ message: "userEmail and productId required" });
  }

  try {
    const user = await findUserByEmail(userEmail);
    if (!user) return res.status(404).json({ message: "User not found" });

    let currentCart = JSON.parse(JSON.stringify(user.cart || []));
    const newCart = currentCart.filter(item => item.id !== productId);

    await user.update({ cart: newCart });

    res.json({ message: "Item removed", cart: newCart });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ message: "Error removing item", error: error.message });
  }
});

/**
 * POST /api/cart/update
 * Body: { userEmail, productId, quantity }
 */
router.post("/update", async (req, res) => {
  const { userEmail, productId, quantity } = req.body;

  if (!userEmail || !productId || quantity === undefined) {
    return res.status(400).json({ message: "userEmail, productId, and quantity required" });
  }

  try {
    const user = await findUserByEmail(userEmail);
    if (!user) return res.status(404).json({ message: "User not found" });

    let currentCart = JSON.parse(JSON.stringify(user.cart || []));
    const index = currentCart.findIndex(item => item.id === productId);

    if (index > -1) {
      if (quantity > 0) {
        currentCart[index].quantity = quantity;
      } else {
        // Remove item if quantity is 0 or less
        currentCart = currentCart.filter(item => item.id !== productId);
      }
      await user.update({ cart: currentCart });
    }

    res.json({ message: "Cart updated", cart: currentCart });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({ message: "Error updating cart", error: error.message });
  }
});

/**
 * POST /api/cart/clear
 */
router.post("/clear", async (req, res) => {
  const { userEmail } = req.body;
  try {
    const user = await findUserByEmail(userEmail);
    if (user) {
      user.cart = [];
      user.changed('cart', true);
      await user.save();
    }
    res.json({ message: "Cart cleared", cart: [] });
  } catch (error) {
    res.status(500).json({ message: "Error clearing cart" });
  }
});

export default router;
