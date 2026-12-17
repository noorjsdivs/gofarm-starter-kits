import { links } from "@gofarm/sample-data";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./lib/env.js";
import { errorHandler, HttpError, ok } from "./lib/http.js";
import { catalogRouter } from "./routes/catalog.js";
import { commerceRouter } from "./routes/commerce.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins, credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (_req, res) =>
    ok(res, {
      name: "GoFarm starter API",
      note: "Serves the sample data in packages/sample-data. The full version runs on MongoDB with Firebase Auth, Stripe and SSLCommerz.",
      fullVersion: { buy: links.buy, docs: links.docs },
      routes: [
        "GET /health",
        "GET /products?search=&category=&featured=&sort=",
        "GET /products/:idOrSlug",
        "GET /categories",
        "GET /brands",
        "GET /settings",
        "GET /coupons/public",
        "GET /orders/order-sample-0001",
        "GET /reviews",
        "GET /sellers/me",
      ],
    }),
  );
  app.get("/health", (_req, res) => ok(res, { status: "ok", uptime: process.uptime() }));

  app.use(catalogRouter);
  app.use(commerceRouter);

  app.use((_req, _res, next) => next(new HttpError(404, "NOT_FOUND", "Route not found")));
  app.use(errorHandler);
  return app;
}
