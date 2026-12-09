import { z } from "zod";

const file = z.instanceof(File);
const fileList = z.union([file, z.array(file)]);

export const photoForm = z.object({ file });

export const receiptForm = z.object({ file });

export const rentReceiptForm = z.object({ file, paidAt: z.string() });

export const inventoryPhotoForm = z.object({ file, space: z.string(), note: z.string().optional() });

export const deliveryClaimForm = z.object({ description: z.string(), files: fileList });

export const repairClaimForm = z.object({ description: z.string(), amount: z.string(), itemId: z.string(), files: fileList, invoice: file.optional() });
export const reportClaimForm = z.object({ description: z.string(), files: fileList });
