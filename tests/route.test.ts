import { mkdtempSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
const dir = mkdtempSync(path.join(tmpdir(), "returrukun-route-")),
  file = path.join(dir, "network.json");
vi.stubEnv("RETURRUKUN_DATA_DIR", dir);
const { GET, POST } = await import("../src/app/api/network/route");
const post = (body: string, headers: Record<string, string> = {}) =>
  POST(
    new Request("http://localhost/api/network", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body,
    }),
  );
const order = (version: number) =>
  JSON.stringify({
    version,
    action: { type: "demoOrder", id: "b1", initials: "AA" },
  });
beforeEach(() => rm(file, { force: true }));
afterAll(() => rm(dir, { recursive: true, force: true }));
it("menyimpan aksi dan menolak versi lama", async () => {
  const { version } = await (await GET()).json();
  const saved = await post(order(version));
  expect(saved.status).toBe(200);
  expect((await saved.json()).version).toBe(version + 1);
  expect((await post(order(version))).status).toBe(409);
});
it("menolak origin asing, tipe konten, JSON rusak, dan isi terlalu besar", async () => {
  expect((await post("{}", { Origin: "https://lain.test" })).status).toBe(403);
  expect((await post("{}", { "Content-Type": "text/plain" })).status).toBe(415);
  expect((await post("{rusak")).status).toBe(400);
  expect((await post("{}")).status).toBe(400);
  expect((await post(" ".repeat(65537))).status).toBe(413);
});
it("penyimpanan rusak dibalas 500 dan berkas tidak ditimpa", async () => {
  await writeFile(file, "{broken");
  expect((await GET()).status).toBe(500);
  const failed = await post(order(0));
  expect(failed.status).toBe(500);
  expect((await failed.json()).error).toContain("belum tersimpan");
  expect(await readFile(file, "utf8")).toBe("{broken");
});
