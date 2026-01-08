import { z } from "zod";
import { ObjectIdSchema } from "./objectIdSchema";

export const CreateOrderSchema = z.object({
    itemId: ObjectIdSchema,
    playerId: z.string(),
    serverId: z.string().optional(),
    invoiceId: ObjectIdSchema, 
})

export const OrderStatusSchema = z.enum(["pending", "processing", "completed", "cancelled", "failed", "refunded"])

// generate its validating zod
export const InvoiceIdSchema = z.string().regex(/^INV\d{12}\d{4}$/, {
    message: "Invalid invoice ID format",
});

export const RawResponseSchema = z.object({
    orderId: z.string(),
    status: OrderStatusSchema,
    productId: z.string(),
    title: z.string(),
    price: z.string(),
})