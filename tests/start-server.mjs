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

// Give the tests one approved mezmur to open. Local databases only, never a real one.
if (["localhost", "127.0.0.1"].includes(new URL(process.env.MONGODB_URI).hostname)) {
  const { MongoClient } = await import("mongodb");
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db();
  const now = new Date();
  await db.collection("categories").updateOne(
    { slug: "e2e-category" },
    { $setOnInsert: { nameAm: "ምስጋና", nameEn: "Praise", order: 1, createdAt: now, updatedAt: now } },
    { upsert: true },
  );
  const category = await db.collection("categories").findOne({ slug: "e2e-category" });
  await db.collection("songs").updateOne(
    { slug: "e2e-song" },
    {
      $setOnInsert: {
        titleAm: "አምላኬ ድንቅ ነህ",
        titleEn: "My God You Are Wonderful",
        lyricsAm: "አምላኬ ድንቅ ነህ በቅድስናህ\nክብርህ ምስጋናህ ለዘላለም ይሁን",
        lyricsEn: "My God You are wonderful in Your holiness\nYour glory and praise be forever",
        category: category._id,
        tags: [],
        biblicalRefs: [],
        isApproved: true,
        likesCount: 0,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true },
  );
  await client.close();
}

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
