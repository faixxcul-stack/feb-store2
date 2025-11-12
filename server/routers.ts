import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
  getProductBySlug,
  getProductById,
  getFeaturedProducts,
  getCartItems,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  createOrder,
  getOrderById,
  getUserOrders,
  createOrderItems,
  getOrderItems,
  updateOrderStatus,
  getPaymentMethods,
  seedInitialData,
  getUserById,
} from "./db";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(async () => {
      return getCategories();
    }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return getCategoryBySlug(input.slug);
      }),
  }),

  // Products
  products: router({
    list: publicProcedure
      .input(
        z.object({
          categoryId: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return getProducts(input.categoryId);
      }),
    featured: publicProcedure
      .input(z.object({ limit: z.number().default(6) }))
      .query(async ({ input }) => {
        return getFeaturedProducts(input.limit);
      }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return getProductBySlug(input.slug);
      }),
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProductById(input.id);
      }),
  }),

  // Cart
  cart: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const items = await getCartItems(ctx.user.id);
      // Enrich with product details
      const enriched = await Promise.all(
        items.map(async (item) => {
          const product = await getProductById(item.productId);
          return {
            ...item,
            product,
          };
        })
      );
      return enriched;
    }),
    add: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return addToCart(ctx.user.id, input.productId, input.quantity);
      }),
    update: protectedProcedure
      .input(
        z.object({
          cartItemId: z.number(),
          quantity: z.number().min(1),
        })
      )
      .mutation(async ({ input }) => {
        return updateCartItem(input.cartItemId, input.quantity);
      }),
    remove: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input }) => {
        return removeCartItem(input.cartItemId);
      }),
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      return clearCart(ctx.user.id);
    }),
  }),

  // Orders
  orders: router({
    create: protectedProcedure
      .input(
        z.object({
          customerName: z.string(),
          customerEmail: z.string().email(),
          customerPhone: z.string(),
          shippingAddress: z.string(),
          paymentMethod: z.string(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Get cart items
        const cartItems = await getCartItems(ctx.user.id);
        if (cartItems.length === 0) {
          throw new Error("Cart is empty");
        }

        // Calculate total
        let totalAmount = 0;
        const orderItemsData = [];

        for (const item of cartItems) {
          const product = await getProductById(item.productId);
          if (!product) {
            throw new Error(`Product ${item.productId} not found`);
          }

          const itemTotal = product.price * item.quantity;
          totalAmount += itemTotal;

          orderItemsData.push({
            productId: product.id,
            productName: product.name,
            quantity: item.quantity,
            price: product.price,
          });
        }

        // Create order
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        const orderResult = await createOrder({
          userId: ctx.user.id,
          orderNumber,
          status: "pending",
          totalAmount,
          paymentMethod: input.paymentMethod,
          paymentStatus: "pending",
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          notes: input.notes,
        });

        if (!orderResult) {
          throw new Error("Failed to create order");
        }

        // Get the created order ID
        const orders = await getUserOrders(ctx.user.id);
        const newOrder = orders[0]; // Most recent

        if (!newOrder) {
          throw new Error("Failed to retrieve created order");
        }

        // Create order items
        const itemsWithOrderId = orderItemsData.map((item) => ({
          ...item,
          orderId: newOrder.id,
        }));

        await createOrderItems(itemsWithOrderId);

        // Clear cart
        await clearCart(ctx.user.id);

        return newOrder;
      }),
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserOrders(ctx.user.id);
    }),
    byId: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await getOrderById(input.id);
        if (!order || order.userId !== ctx.user.id) {
          throw new Error("Order not found");
        }
        const items = await getOrderItems(order.id);
        return { ...order, items };
      }),
    updateStatus: protectedProcedure
      .input(
        z.object({
          orderId: z.number(),
          status: z.string(),
          paymentStatus: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const order = await getOrderById(input.orderId);
        if (!order || order.userId !== ctx.user.id) {
          throw new Error("Order not found");
        }
        return updateOrderStatus(
          input.orderId,
          input.status,
          input.paymentStatus
        );
      }),
  }),

  // Payment methods
  payments: router({
    methods: publicProcedure.query(async () => {
      return getPaymentMethods();
    }),
  }),

  // Admin: Seed data
  admin: router({
    seedData: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      await seedInitialData();
      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
