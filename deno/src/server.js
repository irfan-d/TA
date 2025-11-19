import { Application } from "@oak/oak";
import router from "./route.js";

const PORT = 3030;

const app = new Application();
app.use(router.routes());
app.use(router.allowedMethods());

console.log(`Deno Oak API running on port ${PORT}`);
await app.listen({ port: PORT });
