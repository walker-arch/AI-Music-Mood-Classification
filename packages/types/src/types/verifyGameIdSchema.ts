import z from "zod";
import { ObjectIdSchema } from "./objectIdSchema";

export const VerifyGameIdSchema = z.object({
    playerId: z.string().trim().min(3, { message: "Name Should have atleast 3 character" }),
    serverId: z.string().trim().min(3, { message: "Name Should have atleast 3 character" }),
    gameId: ObjectIdSchema,
})