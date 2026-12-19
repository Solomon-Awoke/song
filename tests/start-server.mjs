// Starts the production server for end-to-end tests.
// Uses MONGODB_URI when it is set (CI runs a MongoDB service);
// otherwise starts an in-memory MongoDB with mongodb-memory-server.
import { spawn } from "node:child_process";

let memoryServer;
if (!process.env.MONGODB_URI) {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = memoryServer.getUri("song-e2e");
  console.log(`[e2e] in-memory MongoDB at ${process.env.MONGODB_URI}`);
}

process.env.AUTH_SECRET ??= "e2e-test-secret-not-for-production";
process.env.AUTH_TRUST_HOST ??= "true";

const port = process.env.PORT ?? "3100";
const server = spawn("npx", ["next", "start", "-p", port], {
  stdio: "inherit",
  env: process.env,
});

const shutdown = async () => {
  server.kill("SIGTERM");
  if (memoryServer) await memoryServer.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
server.on("exit", async (code) => {
  if (memoryServer) await memoryServer.stop();
  process.exit(code ?? 0);
});
