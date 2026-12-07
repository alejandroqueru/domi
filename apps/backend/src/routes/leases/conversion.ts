import { Hono } from "hono";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { readJson } from "../request";
import { leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";

const conversionRequest = z.object({ usdcAmount: z.number().int().positive() });

export function createConversionRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>().use(requireUser(deps)).post("/:id/conversions", async (context) => {
    const parsed = conversionRequest.safeParse(await readJson(context.req));

    if (!parsed.success) {
      return context.json({ error: "invalid_conversion" }, 400);
    }

    const user = context.get("user");
    const view = await leaseViewFor(deps, context.req.param("id"), user.id);

    if (!view) {
      return context.json({ error: "lease_not_found" }, 404);
    }

    if (view.lease.currency !== "USDC") {
      return context.json({ error: "lease_not_in_usdc" }, 409);
    }

    if (parsed.data.usdcAmount > view.lease.depositAmount + view.lease.rentAmount) {
      return context.json({ error: "amount_above_lease_needs" }, 409);
    }

    let conversion;

    try {
      conversion = await deps.chain.conversions.buildXlmToUsdc({ wallet: user.walletAddress, usdcAmount: parsed.data.usdcAmount });
    } catch (error) {
      console.error(`Preparing a USDC conversion for lease ${view.lease.id} failed`, error);

      return context.json({ error: "conversion_unavailable" }, 502);
    }

    const pending = await deps.pendingTransactions.replace({ leaseId: view.lease.id, signerId: user.id, kind: "convert_to_usdc", transaction: conversion });

    return context.json({ ...pendingResponse(pending), xlmQuote: conversion.xlmQuote, xlmMax: conversion.xlmMax }, 201);
  });
}
