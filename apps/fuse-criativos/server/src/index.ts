import { createHttpServer } from "./http.js";

const port = Number(process.env.PORT ?? 3000);

createHttpServer().listen(port, () => {
  console.info(JSON.stringify({ event: "server_started", port }));
});
