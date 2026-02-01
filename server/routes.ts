import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Products ===
  app.get(api.products.list.path, async (req, res) => {
    try {
      // Parse query params manually or use zod if strict
      const filters = {
        category: req.query.category as string,
        metalType: req.query.metalType as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        sort: req.query.sort as any,
        search: req.query.search as string,
      };
      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (e) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, async (req, res) => {
    // Admin check would go here (e.g. check req.user.isAdmin)
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    
    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (e) {
       if (e instanceof z.ZodError) {
        return res.status(400).json({ message: e.errors[0].message });
       }
       res.status(500).json({ message: "Server error" });
    }
  });

  app.patch(api.products.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });

    try {
      const input = api.products.update.input.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      res.json(product);
    } catch (e) {
      res.status(404).json({ message: "Product not found" });
    }
  });

  app.delete(api.products.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });

    await storage.deleteProduct(Number(req.params.id));
    res.status(204).send();
  });

  // === Reviews ===
  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.getReviews(Number(req.params.id));
    res.json(reviews);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as any; // typed in auth module

    try {
      const input = api.reviews.create.input.parse(req.body);
      const review = await storage.createReview({
        ...input,
        userId: user.claims.sub,
        userName: user.claims.first_name || "Anonymous",
        productId: Number(req.params.id)
      });
      res.status(201).json(review);
    } catch (e) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // === Orders (Stripe) ===
  app.post(api.orders.create.path, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const user = req.user as any;
      const userId = user?.claims?.sub || null;

      // Calculate total (in real app, fetch prices from DB to ensure security)
      // For now we assume the frontend sends IDs and we recalculate
      let total = 0;
      const itemsWithPrice = [];
      
      for (const item of input.items) {
        const product = await storage.getProduct(item.productId);
        if (product) {
          total += Number(product.price) * item.quantity;
          itemsWithPrice.push({ ...item, price: product.price, name: product.name });
        }
      }

      // Create local order
      await storage.createOrder(userId, input.items, total.toFixed(2));

      // Mock Stripe Session (Real implementation would use stripe.checkout.sessions.create)
      // Since we can't use the connector on free tier, we'll mock the success
      // In a real app with stripe key:
      /*
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: itemsWithPrice.map(item => ({
          price_data: {
             currency: 'usd',
             product_data: { name: item.name },
             unit_amount: Math.round(Number(item.price) * 100),
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${req.protocol}://${req.get('host')}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.protocol}://${req.get('host')}/cart`,
      });
      res.json({ url: session.url });
      */

      // Mock response for demo
      res.json({ url: "/success?mock_payment=true" });
    } catch (e) {
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  // === Wishlist ===
  app.get(api.wishlist.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as any;
    const wishlist = await storage.getWishlist(user.claims.sub);
    res.json(wishlist);
  });

  app.post(api.wishlist.add.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as any;
    
    try {
      const input = api.wishlist.add.input.parse(req.body);
      const item = await storage.addToWishlist(user.claims.sub, input.productId);
      res.status(201).json(item);
    } catch (e) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.delete(api.wishlist.remove.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as any;
    
    await storage.removeFromWishlist(user.claims.sub, Number(req.params.productId));
    res.status(204).send();
  });

  // Seed the database if empty
  seedDatabase().catch(console.error);

  return httpServer;
}

// Seed function
export async function seedDatabase() {
  const products = await storage.getProducts();
  if (products.length === 0) {
    console.log("Seeding database...");
    await storage.createProduct({
      name: "Eternal Diamond Ring",
      description: "A stunning 1.5 carat diamond set in 18k white gold. Perfect for engagements.",
      price: "1299.00",
      images: ["https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=1000"],
      category: "Rings",
      metalType: "White Gold",
      gemstone: "Diamond",
      stock: 10,
      isFeatured: true
    });
    await storage.createProduct({
      name: "Golden Sun Necklace",
      description: "Handcrafted 24k gold necklace with intricate detailing inspired by solar flares.",
      price: "850.00",
      images: ["https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80&w=1000"],
      category: "Necklaces",
      metalType: "Gold",
      gemstone: null,
      stock: 5,
      isFeatured: true
    });
    await storage.createProduct({
      name: "Sapphire Drop Earrings",
      description: "Elegant drop earrings featuring deep blue sapphires and diamond accents.",
      price: "599.00",
      images: ["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=1000"],
      category: "Earrings",
      metalType: "Silver",
      gemstone: "Sapphire",
      stock: 15,
      isFeatured: false
    });
    await storage.createProduct({
      name: "Rose Gold Bracelet",
      description: "Delicate rose gold chain bracelet, minimalist design.",
      price: "350.00",
      images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=1000"],
      category: "Bracelets",
      metalType: "Rose Gold",
      gemstone: null,
      stock: 20,
      isFeatured: true
    });
  }
}
