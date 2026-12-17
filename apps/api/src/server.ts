import { createApp } from "./app.js";
import { env } from "./lib/env.js";

const app = createApp();

app.listen(env.port, () => {
  console.info(`GoFarm starter API on http://localhost:${env.port}`);
});
