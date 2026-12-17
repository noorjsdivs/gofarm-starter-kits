import { coupon, order, reviews, seller, sellerSales, sellerWallet } from "@gofarm/sample-data";
import { Router } from "express";
import { HttpError, ok } from "../lib/http.js";

/** Read-only views of the sample order, coupon, reviews and seller (no auth in the starter). */
export const commerceRouter = Router();

commerceRouter.get("/coupons/public", (_req, res) => ok(res, coupon.isPublic ? [coupon] : []));

commerceRouter.get("/orders/:id", (req, res) => {
  if (req.params.id !== order._id) throw new HttpError(404, "NOT_FOUND", "Order not found");
  ok(res, order);
});

commerceRouter.get("/reviews", (_req, res) => ok(res, reviews));

commerceRouter.get("/sellers/me", (_req, res) =>
  ok(res, { seller, wallet: sellerWallet, sales: sellerSales }),
);
