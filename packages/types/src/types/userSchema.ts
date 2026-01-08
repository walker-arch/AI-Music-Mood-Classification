import z from "zod";
import { phoneRegex } from "./authSchema";

export const ChangePasswordSchema = z.object({
    oldPassword: z.string({ message: "password is required" }),
    newPassword: z.string({ message: "password is required" })
})

export const UpdateUserSchema = z.object({
    name: z.string().trim().min(3, { message: "Name Should have atleast 3 character" }).optional(),
    mobile: z.string().trim().regex(phoneRegex, "Invalid phone number").optional(),
})

export const roleSchema = z.enum(["user", "admin"]);