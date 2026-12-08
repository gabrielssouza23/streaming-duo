import { createApp } from "./app.js";
import { PORT } from "./config.js";

const { server } = createApp();
server.on("error", (err) => console.error("erro no servidor:", err.message));
server.listen(PORT, () => console.log("rodando na porta", PORT));