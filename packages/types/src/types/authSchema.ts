import z from "zod";

export const LoginSchema = z.object({
    email: z.string({ message: "email is required" }).trim().email({
        message: "Invalid Email"
    }),
    password: z.string({ message: "password is required" })
})

export const phoneRegex = new RegExp(
    /^(\+\d{1,3}[ -]?)?\d{9,14}$/
);

export const SignupSchema = z.object({
    name: z.string({ message: "Name is required" }).trim().min(3, { message: "Name Should have atleast 3 character" }),
    email: z.string({ message: "email is required" }).trim().email({
        message: "Invalid Email"
    }),
    mobile: z.string({ message: 'phone number is required' }).trim().regex(phoneRegex, "Invalid phone number"),
    password: z.string({ message: "password is required" }),
})