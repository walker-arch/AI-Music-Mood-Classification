import { z } from "zod";

export const AmountSchema = z.string().regex(/^[+-]?\d+$/, 'Invalid Amount');