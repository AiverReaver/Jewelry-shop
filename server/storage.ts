import { db } from "./db";
import { 
  products, reviews, orders, orderItems, users,
  type Product, type InsertProduct,
  type Review, type InsertReview,
  type Order, type OrderItem,
  type User, type UpsertUser
} from "@shared/schema";
import { eq, desc, and, gte, lte, inArray, ilike } from "drizzle-orm";
import { IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  // Products
  getProducts(filters?: {
    category?: string;
    metalType?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'newest';
  }): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: number): Promise<void>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviews(productId: number): Promise<Review[]>;

  // Orders
  createOrder(userId: string | null, items: { productId: number, quantity: number }[], total: string): Promise<Order>;
  getOrders(userId: string): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Auth methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Product methods
  async getProducts(filters?: {
    category?: string;
    metalType?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'newest';
  }): Promise<Product[]> {
    let query = db.select().from(products);
    const conditions = [];

    if (filters?.category) conditions.push(eq(products.category, filters.category));
    if (filters?.metalType) conditions.push(eq(products.metalType, filters.metalType));
    if (filters?.minPrice) conditions.push(gte(products.price, filters.minPrice.toString()));
    if (filters?.maxPrice) conditions.push(lte(products.price, filters.maxPrice.toString()));
    if (filters?.search) conditions.push(ilike(products.name, `%${filters.search}%`));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    if (filters?.sort === 'price_asc') {
      query = query.orderBy(products.price) as any;
    } else if (filters?.sort === 'price_desc') {
      query = query.orderBy(desc(products.price)) as any;
    } else {
      query = query.orderBy(desc(products.createdAt)) as any;
    }

    return await query;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, updates: Partial<InsertProduct>): Promise<Product> {
    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Review methods
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviews(productId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
  }

  // Order methods
  async createOrder(userId: string | null, items: { productId: number, quantity: number }[], total: string): Promise<Order> {
    // Start a transaction
    return await db.transaction(async (tx) => {
      // Create order
      const [order] = await tx.insert(orders).values({
        userId,
        total,
        status: "pending"
      }).returning();

      // Get product details to store correct price at time of order
      const productIds = items.map(i => i.productId);
      const productList = await tx.select().from(products).where(inArray(products.id, productIds));
      const productMap = new Map(productList.map(p => [p.id, p]));

      // Create order items
      for (const item of items) {
        const product = productMap.get(item.productId);
        if (!product) continue;

        await tx.insert(orderItems).values({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: product.price
        });
      }

      return order;
    });
  }

  async getOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }
}

export const storage = new DatabaseStorage();
// Export authStorage for compatibility with the auth module
export const authStorage = storage;
