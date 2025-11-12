import { eq, and, desc, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  categories,
  products,
  cartItems,
  orders,
  orderItems,
  paymentMethods,
  InsertProduct,
  InsertCategory,
  InsertOrder,
  InsertOrderItem,
  InsertCartItem,
  InsertPaymentMethod,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Category queries
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(categories);
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Product queries
export async function getProducts(categoryId?: number) {
  const db = await getDb();
  if (!db) return [];

  if (categoryId) {
    return db
      .select()
      .from(products)
      .where(eq(products.categoryId, categoryId))
      .orderBy(desc(products.createdAt));
  }

  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getFeaturedProducts(limit: number = 6) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(products)
    .where(eq(products.featured, true))
    .limit(limit);
}

// Cart queries
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(cartItems)
    .where(eq(cartItems.userId, userId));
}

export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) return null;

  const existing = await db
    .select()
    .from(cartItems)
    .where(
      and(
        eq(cartItems.userId, userId),
        eq(cartItems.productId, productId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    // Update quantity
    await db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
    return existing[0];
  }

  // Insert new
  const result = await db
    .insert(cartItems)
    .values({ userId, productId, quantity });

  return result;
}

export async function updateCartItem(cartItemId: number, quantity: number) {
  const db = await getDb();
  if (!db) return null;

  return db
    .update(cartItems)
    .set({ quantity })
    .where(eq(cartItems.id, cartItemId));
}

export async function removeCartItem(cartItemId: number) {
  const db = await getDb();
  if (!db) return null;

  return db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) return null;

  return db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// Order queries
export async function createOrder(order: InsertOrder) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(orders).values(order);
  return result;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}

export async function createOrderItems(items: InsertOrderItem[]) {
  const db = await getDb();
  if (!db) return null;

  return db.insert(orderItems).values(items);
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
}

export async function updateOrderStatus(
  orderId: number,
  status: string,
  paymentStatus?: string
) {
  const db = await getDb();
  if (!db) return null;

  const updateData: any = { status };
  if (paymentStatus) {
    updateData.paymentStatus = paymentStatus;
  }

  return db.update(orders).set(updateData).where(eq(orders.id, orderId));
}

// Payment methods
export async function getPaymentMethods() {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.active, true));
}

export async function seedPaymentMethods() {
  const db = await getDb();
  if (!db) return;

  const methods: InsertPaymentMethod[] = [
    {
      name: "QRIS",
      code: "qris",
      type: "qris",
      description: "Scan QR code untuk pembayaran",
      active: true,
    },
    {
      name: "GoPay",
      code: "gopay",
      type: "ewallet",
      description: "Pembayaran melalui GoPay",
      active: true,
    },
    {
      name: "ShopeePay",
      code: "shopeepay",
      type: "ewallet",
      description: "Pembayaran melalui ShopeePay",
      active: true,
    },
    {
      name: "OVO",
      code: "ovo",
      type: "ewallet",
      description: "Pembayaran melalui OVO",
      active: true,
    },
    {
      name: "BCA",
      code: "bca",
      type: "bank",
      description: "Transfer Bank BCA",
      active: true,
    },
    {
      name: "Mandiri",
      code: "mandiri",
      type: "bank",
      description: "Transfer Bank Mandiri",
      active: true,
    },
    {
      name: "BRI",
      code: "bri",
      type: "bank",
      description: "Transfer Bank BRI",
      active: true,
    },
  ];

  for (const method of methods) {
    try {
      await db
        .insert(paymentMethods)
        .values(method)
        .onDuplicateKeyUpdate({ set: { active: method.active } });
    } catch (error) {
      console.warn(`Failed to seed payment method ${method.code}:`, error);
    }
  }
}

// Seed initial data
export async function seedInitialData() {
  const db = await getDb();
  if (!db) return;

  // Seed categories
  const categoryData: InsertCategory[] = [
    {
      name: "Fashion",
      slug: "fashion",
      description: "Koleksi fashion FEB MERCH",
    },
    {
      name: "ATK",
      slug: "atk",
      description: "Alat tulis dan bundling produk",
    },
    {
      name: "Merch",
      slug: "merch",
      description: "Merchandise eksklusif FEB MERCH",
    },
  ];

  for (const cat of categoryData) {
    try {
      await db
        .insert(categories)
        .values(cat)
        .onDuplicateKeyUpdate({ set: { description: cat.description } });
    } catch (error) {
      // Category might already exist
    }
  }

  // Get category IDs
  const fashionCat = await getCategoryBySlug("fashion");
  const atkCat = await getCategoryBySlug("atk");
  const merchCat = await getCategoryBySlug("merch");

  if (!fashionCat || !atkCat || !merchCat) {
    console.warn("Failed to seed categories");
    return;
  }

  // Seed products
  const productData: InsertProduct[] = [
    // Fashion
    {
      categoryId: fashionCat.id,
      name: "Sweater FEB MERCH",
      slug: "sweater-feb-merch",
      description: "Sweater berkualitas tinggi dengan logo FEB MERCH",
      price: 350000,
      stock: 50,
      featured: true,
    },
    {
      categoryId: fashionCat.id,
      name: "Kaos FEB MERCH",
      slug: "kaos-feb-merch",
      description: "Kaos premium dengan desain eksklusif FEB MERCH",
      price: 150000,
      stock: 100,
      featured: true,
    },
    {
      categoryId: fashionCat.id,
      name: "Topi FEB MERCH",
      slug: "topi-feb-merch",
      description: "Topi stylish dengan branding FEB MERCH",
      price: 120000,
      stock: 75,
      featured: true,
    },
    // ATK
    {
      categoryId: atkCat.id,
      name: "Notebook & Pulpen Bundle",
      slug: "notebook-pulpen-bundle",
      description: "Paket bundling notebook dan pulpen premium",
      price: 85000,
      stock: 60,
      featured: true,
    },
    // Merch
    {
      categoryId: merchCat.id,
      name: "Tumbler FEB MERCH",
      slug: "tumbler-feb-merch",
      description: "Tumbler stainless steel dengan desain FEB MERCH",
      price: 180000,
      stock: 80,
      featured: true,
    },
    {
      categoryId: merchCat.id,
      name: "Ganci FEB MERCH",
      slug: "ganci-feb-merch",
      description: "Ganci/tas tangan dengan logo FEB MERCH",
      price: 95000,
      stock: 45,
      featured: false,
    },
    {
      categoryId: merchCat.id,
      name: "Kipas FEB MERCH",
      slug: "kipas-feb-merch",
      description: "Kipas portable dengan branding FEB MERCH",
      price: 75000,
      stock: 60,
      featured: false,
    },
    {
      categoryId: merchCat.id,
      name: "Totebag FEB MERCH",
      slug: "totebag-feb-merch",
      description: "Totebag canvas berkualitas dengan desain FEB MERCH",
      price: 125000,
      stock: 70,
      featured: false,
    },
  ];

  for (const prod of productData) {
    try {
      await db
        .insert(products)
        .values(prod)
        .onDuplicateKeyUpdate({ set: { stock: prod.stock } });
    } catch (error) {
      // Product might already exist
    }
  }

  // Seed payment methods
  await seedPaymentMethods();
}
