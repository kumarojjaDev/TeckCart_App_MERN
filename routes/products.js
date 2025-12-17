import express from "express";
import fetch from "node-fetch";

const router = express.Router();

/**
 * ✅ GET /api/products
 * Used by HOME PAGE
 */
router.get("/", async (req, res) => {
  try {
    const response = await fetch("https://dummyjson.com/products");
    const data = await response.json();

    // DummyJSON returns { products: [] }
    res.json(data.products || []);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

/**
 * ✅ GET /api/products/category/:category
 * Used for RELATED PRODUCTS
 */
router.get("/category/:category", async (req, res) => {
  const { category } = req.params;

  try {
    const response = await fetch(
      `https://dummyjson.com/products/category/${encodeURIComponent(category)}`
    );
    const data = await response.json();

    res.json(data.products || []);
  } catch (err) {
    console.error("Error fetching related products:", err);
    res.status(500).json({ message: "Failed to fetch related products" });
  }
});

/**
 * ✅ GET /api/products/:id
 * Used by PRODUCT DETAILS PAGE
 */
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const response = await fetch(`https://dummyjson.com/products/${id}`);
    const product = await response.json();
    console.log("🚀 ~ product:", product)

    res.json(product);
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ message: "Failed to fetch product" });
  }
});

export default router;
