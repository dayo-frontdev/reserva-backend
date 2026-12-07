import { env } from "./env.ts";
import server from "./server.js";

server.listen(env.PORT, () => console.log(`listen on ${env.PORT}`));
