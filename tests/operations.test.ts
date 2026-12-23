import { describe, expect, it } from "vitest";
import { assumptions } from "../src/config/assumptions";
import { applyAction, type Action } from "../src/domain/operations";
import { seedNetwork } from "../src/domain/seed";
const now = new Date("2026-10-18T03:00:00Z"),
  pending = "RT-0061",
  approved = "RT-0071";
const find = (n: ReturnType<typeof seedNetwork>, id: string) =>
  n.returns.find((r) => r.id === id)!;
describe("Aksi operasi", () => {
  it("retur yang ditolak dapat diajukan ulang", () => {
    let n = applyAction(seedNetwork(now), { type: "reject", id: pending }, now);
    const r = find(n, pending);
    expect(r.status).toBe("ditolak_merek");
    n = applyAction(
      n,
      {
        type: "submit",
        orderId: r.orderId,
        itemId: r.item.id,
        reason: "Ukuran",
      },
      now,
    );
    expect(n.returns.at(-1)!.status).toBe("diajukan");
  });
  it("expire hanya menutup QR yang sudah lewat batas", () => {
    const n = seedNetwork(now),
      later = new Date(now.getTime() + 8 * 86400000);
    find(n, "RT-0072").qrExpiresAt = "2026-12-01T00:00:00Z";
    find(n, "RT-0072").deadline = "2026-12-01T00:00:00Z";
    const next = applyAction(n, { type: "expire" }, later);
    expect(find(next, approved).status).toBe("qr_kedaluwarsa");
    expect(find(next, "RT-0072").status).toBe("qr_terbit");
    expect(find(next, pending).status).toBe("diajukan");
  });
  it("barang ditahan lalu dieskalasi menjadi sengketa", () => {
    let n = seedNetwork(now);
    const { qr } = find(n, approved);
    n = applyAction(n, { type: "receive", qr, itemId: "salah" }, now);
    n = applyAction(n, { type: "hold", id: approved }, now);
    expect(find(n, approved).status).toBe("ditahan");
    n = applyAction(
      n,
      { type: "escalate", id: approved, reason: "Barang berbeda" },
      now,
    );
    expect(find(n, approved).status).toBe("sengketa");
    expect(find(n, approved).settlement?.status).toBe("sengketa");
  });
  it("kebijakan, rerata, dan parameter tersimpan tanpa mengubah masukan", () => {
    const before = seedNetwork(now),
      copy = structuredClone(before);
    let n = applyAction(
      before,
      {
        type: "policy",
        id: "b1",
        days: 10,
        condition: "Utuh",
        currentCost: 1234,
      },
      now,
    );
    n = applyAction(n, { type: "means", means: { b2: 3.5 } }, now);
    n = applyAction(
      n,
      {
        type: "parameters",
        parameters: { ...assumptions, wagePerMinute: 777 },
      },
      now,
    );
    expect(n.brands[0].policy).toMatchObject({ days: 10, condition: "Utuh" });
    expect(n.brands[0].currentCost).toBe(1234);
    expect(n.brands[1].weeklyMean).toBe(3.5);
    expect(n.brands[0].weeklyMean).toBe(before.brands[0].weeklyMean);
    expect(n.parameters.wagePerMinute).toBe(777);
    expect(n.version).toBe(before.version + 3);
    expect(before).toEqual(copy);
  });
  const rejected: [Action, string][] = [
    [{ type: "tidak-ada" }, "Aksi tidak dikenal"],
    [{ type: "policy", id: "x" }, "Merek tidak ditemukan"],
    [{ type: "demoOrder", id: "x" }, "Merek tidak ditemukan"],
    [{ type: "submit", orderId: "x" }, "Kode pesanan"],
    [
      { type: "submit", orderId: "ORD-1060", itemId: "x" },
      "tidak ada pada pesanan",
    ],
    [{ type: "ship", id: "x" }, "Batch tidak ditemukan"],
    [{ type: "resolve", id: approved }, "Sengketa tidak ditemukan"],
    [{ type: "incident", id: approved }, "Insiden hanya"],
    [{ type: "escalate", id: approved }, "Hanya barang tidak sesuai"],
    ...[
      "approve",
      "reject",
      "inspect",
      "queue",
      "hold",
      "finish",
      "dispute",
      "incident",
      "escalate",
    ].map((type): [Action, string] => [
      { type, id: "x" },
      "Retur tidak ditemukan",
    ]),
  ];
  it.each(rejected)("menolak %o", (action, message) => {
    expect(() => applyAction(seedNetwork(now), action, now)).toThrow(message);
  });
});
