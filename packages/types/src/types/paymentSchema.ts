import { z } from "zod";
import { ObjectIdSchema } from "./objectIdSchema";

export const InitializePaymentSchema = z.object({
    amount: z
        .number({ message: "Price is required and must be a number" })
        .min(0, { message: "Price cannot be negative" }),
    itemId: ObjectIdSchema,
    playerId: z.string(),
    serverId: z.string().optional(),
})

export const InitializeRechargeSchema = z.object({
    amount: z
        .number({ message: "Price is required and must be a number" })
        .min(0, { message: "Price cannot be negative" }),
})