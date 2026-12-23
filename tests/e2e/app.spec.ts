import { expect, test, type Page } from "@playwright/test";
import type { Network } from "../../src/domain/types";
async function navigate(page: Page, name: string) {
  await page
    .getByRole("navigation")
    .getByRole("button", { name, exact: true })
    .click();
}
async function mutation(
  page: Page,
  perform: () => Promise<void>,
): Promise<Network> {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/network") && r.request().method() === "POST",
    ),
    perform(),
  ]);
  expect(response.status(), await response.text()).toBe(200);
  await expect(page.locator(".content")).not.toHaveAttribute("inert", "");
  return response.json();
}
/** Ubah data yang dilihat halaman tanpa mengubah data server bersama. */
async function patchNetwork(page: Page, patch: (n: Network) => void) {
  await page.route("**/api/network", async (route) => {
    const response = await route.fetch(),
      n: Network = await response.json();
    patch(n);
    await route.fulfill({ response, json: n });
  });
}
test("semua layar, query invalid, dan navigasi browser", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/aplikasi?page=1.5");
  await expect(
    page.getByRole("heading", { name: "Gambaran jaringan" }),
  ).toBeVisible();
  for (const [name, title] of [
    ["Portal merek", "Ruang kerja merek"],
    ["Portal pembeli", "Retur tanpa repot"],
    ["Titik penerimaan", "Meja penerimaan"],
    ["Perencana batch", "Satu perjalanan, banyak retur."],
    ["Simulator biaya", "Kepadatan menentukan segalanya."],
    ["Evaluasi model", "Apakah bersama lebih hemat?"],
  ]) {
    await navigate(page, name);
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Kepadatan menentukan segalanya." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("alur UI penuh dari pembeli hingga selesai dan persistensi reload", async ({
  page,
}) => {
  await page.goto("/aplikasi?page=2");
  await expect(
    page.getByRole("button", { name: "Buat pesanan demo" }),
  ).toBeVisible();
  await mutation(page, () =>
    page.getByRole("button", { name: "Buat pesanan demo" }).click(),
  );
  let n = await mutation(page, () =>
    page.getByRole("button", { name: "Ajukan ke merek" }).click(),
  );
  const id = n.returns.at(-1)!.id;
  await navigate(page, "Portal merek");
  await page.getByLabel("Cari retur").fill(id);
  n = await mutation(page, () =>
    page.getByRole("button", { name: "Setujui", exact: true }).click(),
  );
  const r = n.returns.find((r) => r.id === id)!;
  await navigate(page, "Titik penerimaan");
  await page.getByLabel("Pilih QR demo").selectOption(id);
  await mutation(page, () =>
    page.getByRole("button", { name: "Terima barang", exact: true }).click(),
  );
  await page.getByLabel("Cari retur").fill(id);
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await mutation(page, () =>
    page.getByRole("button", { name: "Simpan pemeriksaan" }).click(),
  );
  await mutation(page, () =>
    page.getByRole("button", { name: "Masuk antrean batch" }).click(),
  );
  await navigate(page, "Perencana batch");
  await mutation(page, () =>
    page.getByRole("button", { name: "Susun batch berikutnya" }).click(),
  );
  await mutation(page, () =>
    page.getByRole("button", { name: "Kirim batch (simulasi)" }).click(),
  );
  await mutation(page, () =>
    page.getByRole("button", { name: "Terima di merek (simulasi)" }).click(),
  );
  await navigate(page, "Portal merek");
  await page.getByLabel("Cari retur").fill(id);
  n = await mutation(page, () =>
    page.getByRole("button", { name: "Selesaikan (simulasi refund)" }).click(),
  );
  expect(n.returns.find((r) => r.id === id)?.status).toBe("selesai");
  await page.reload();
  await page.getByLabel("Cari retur").fill(id);
  await expect(
    page.getByRole("cell", { name: "Selesai", exact: true }),
  ).toBeVisible();
  await navigate(page, "Titik penerimaan");
  await page.getByLabel("Kode QR", { exact: true }).fill(r.qr);
  await page.getByLabel("ID barang yang diserahkan").fill(r.item.id);
  await page
    .getByRole("button", { name: "Terima barang", exact: true })
    .click();
  await expect(page.locator(".notice[role=alert]")).toContainText("terpakai");
});
test("barang berbeda ditahan, tidak bisa diperiksa, dan keputusan sengketa tersimpan", async ({
  page,
  request,
}) => {
  const n: Network = await (await request.get("/api/network")).json(),
    r = n.returns.find((r) => r.status === "qr_terbit" && r.brandId === "b1")!;
  await page.goto("/aplikasi?page=3");
  await page.getByLabel("Pilih QR demo").selectOption(r.id);
  await page.getByLabel("ID barang yang diserahkan").fill("BARANG-SALAH");
  await mutation(page, () =>
    page.getByRole("button", { name: "Terima barang", exact: true }).click(),
  );
  await page.getByLabel("Cari retur").fill(r.id);
  await mutation(page, () =>
    page.getByRole("button", { name: "Tahan", exact: true }).click(),
  );
  await expect(
    page.getByRole("button", { name: "Periksa", exact: true }),
  ).toHaveCount(0);
  await mutation(page, () =>
    page.getByRole("button", { name: "Eskalasi ke merek" }).click(),
  );
  await navigate(page, "Portal merek");
  await page.getByLabel("Cari retur").fill(r.id);
  await page.getByRole("button", { name: "Detail", exact: true }).click();
  await page
    .getByLabel("Catatan penyelesaian")
    .fill("Barang salah; pengajuan ditolak sesuai kesepakatan.");
  const result = await mutation(page, () =>
    page.getByRole("button", { name: "Simpan penyelesaian sengketa" }).click(),
  );
  expect(result.returns.find((x) => x.id === r.id)?.settlement?.status).toBe(
    "ditolak",
  );
});
test("S1–S7, ekspor CSV, Monte Carlo worker dan pembatalan", async ({
  page,
}) => {
  await page.goto("/aplikasi?page=5");
  await expect(
    page.getByRole("button", { name: "Jalankan simulasi" }),
  ).toBeVisible();
  for (const id of ["S2", "S3", "S4", "S5", "S6", "S7", "S1"]) {
    await page
      .locator(".scenario")
      .filter({ has: page.locator("span", { hasText: id }) })
      .click();
    await expect(
      page.locator(".panel-heading").filter({ hasText: `${id} ·` }),
    ).toBeVisible();
  }
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh hasil CSV" }).click();
  expect((await download).suggestedFilename()).toContain("S1");
  await page.getByRole("button", { name: "Jalankan Monte Carlo" }).click();
  await expect(page.locator(".mc-result")).toBeVisible({ timeout: 60000 });
  // Worker kedua tidak menerima tugas, supaya tidak selesai sebelum dibatalkan.
  await page.evaluate(() => {
    Worker.prototype.postMessage = () => {};
  });
  await page.getByRole("button", { name: "Jalankan Monte Carlo" }).click();
  await page.getByRole("button", { name: "Batalkan perhitungan" }).click();
  await expect(
    page.getByRole("button", { name: "Jalankan Monte Carlo" }),
  ).toBeEnabled();
  await page
    .locator(".scenario")
    .filter({ has: page.locator("span", { hasText: "S2" }) })
    .click();
  await expect(page.locator(".mc-result")).toHaveCount(0);
});
test("evaluasi menerima volume pecahan tanpa crash", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/aplikasi?page=6");
  await page
    .getByRole("spinbutton", { name: "Retur / minggu", exact: true })
    .fill("55.5");
  await expect(page.locator(".comparison-card")).toHaveCount(3);
  expect(errors).toEqual([]);
});
test("volume evaluasi dapat diketik angka demi angka", async ({ page }) => {
  await page.goto("/aplikasi?page=6");
  const input = page.getByRole("spinbutton", {
    name: "Retur / minggu",
    exact: true,
  });
  await input.press("ControlOrMeta+a");
  await input.pressSequentially("100");
  await expect(input).toHaveValue("100");
  await expect(page.getByText("Volume mingguan: 100 retur")).toBeVisible();
  await input.fill("5000");
  await input.blur();
  await expect(input).toHaveValue("1000");
});
test("dasbor mengikuti cut-off tersimpan dan merapikan rerata pecahan", async ({
  page,
}) => {
  await patchNetwork(page, (n) => {
    n.parameters.cutoffHours = 6;
    n.brands[0].weeklyMean = 12.3;
  });
  await page.goto("/aplikasi");
  await expect(page.locator(".schedule-row")).toContainText(
    "cut-off 6 jam sebelumnya",
  );
  const metrics = page.locator(".metrics").first();
  await expect(metrics).toContainText("42,3 retur");
  await expect(metrics).not.toContainText(/\d\.\d{4}/);
});
test("retur dengan keputusan sengketa tidak bisa digugat lagi", async ({
  page,
}) => {
  const id = "RT-0001";
  await patchNetwork(page, (n) => {
    n.returns.find((r) => r.id === id)!.settlement!.resolution =
      "Bukti merek kuat";
  });
  await page.goto("/aplikasi?page=1");
  await page.getByLabel("Cari retur").fill(id);
  await page.getByRole("button", { name: "Detail", exact: true }).click();
  await expect(page.getByText("keputusan final")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Gugat keputusan" }),
  ).toHaveCount(0);
});
test("penyelesaian historis mengecualikan retur yang bersengketa", async ({
  page,
}) => {
  await patchNetwork(page, (n) => {
    n.returns = n.returns.filter((r) => r.settlement?.completedAt).slice(0, 2);
    n.returns.forEach((r, i) => {
      r.approvedAt = "2026-10-01T03:00:00.000Z";
      r.settlement!.completedAt = `2026-10-${i ? 31 : 11}T03:00:00.000Z`;
    });
    n.returns[1].settlement!.resolution = "Refund disepakati";
  });
  await page.goto("/aplikasi");
  await expect(
    page.locator(".metric").filter({ hasText: "Penyelesaian historis" }),
  ).toContainText("historis10 hari");
});
test("sensitivitas upah memakai jadwal yang dipilih", async ({ page }) => {
  await page.goto("/aplikasi?page=5");
  await page.getByLabel("Jadwal / minggu").selectOption("3");
  await page.getByRole("button", { name: "Jalankan simulasi" }).click();
  const cost = (x: number) =>
    page
      .locator(".chart-data tbody tr")
      .filter({ has: page.locator("td:first-child", { hasText: `${x}` }) })
      .first()
      .locator("td")
      .nth(1);
  const expected = await cost(42).textContent();
  await page.getByLabel("Dimensi sensitivitas").selectOption("wage");
  await expect(cost(500)).toHaveText(expected!);
});
test("kebijakan merek memuat biaya terbaru setelah konflik versi", async ({
  page,
  request,
}) => {
  await page.goto("/aplikasi?page=1");
  const cost = page.getByLabel("Biaya saat ini / retur (Rp)");
  await expect(cost).toHaveValue("28000");
  const n: Network = await (await request.get("/api/network")).json(),
    { id, policy } = n.brands[0];
  const saved = await request.post("/api/network", {
    data: {
      version: n.version,
      action: {
        type: "policy",
        id,
        days: policy.days,
        condition: policy.condition,
        currentCost: 28500,
      },
    },
  });
  expect(saved.status()).toBe(200);
  await page.getByRole("button", { name: "Simpan kebijakan" }).click();
  await expect(page.locator(".notice[role=alert]")).toContainText("sesi lain");
  await expect(cost).toHaveValue("28500");
});
test("barang berkeputusan tidak sesuai tidak ditawari antrean batch", async ({
  page,
}) => {
  await patchNetwork(page, (n) => {
    n.returns[0].status = "diperiksa";
    n.returns[0].inspection!.decision = "tidak_sesuai";
  });
  await page.goto("/aplikasi?page=3");
  await page.getByLabel("Cari retur").fill("RT-0001");
  await expect(
    page.getByRole("button", { name: "Tahan", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Masuk antrean batch" }),
  ).toHaveCount(0);
});
test("formulir pemeriksaan tertutup setelah barang dieskalasi", async ({
  page,
  request,
}) => {
  let n: Network = await (await request.get("/api/network")).json();
  const r = n.returns.find((r) => r.status === "qr_terbit")!;
  for (const action of [
    { type: "receive", qr: r.qr, itemId: r.item.id },
    { type: "hold", id: r.id },
  ]) {
    const response = await request.post("/api/network", {
      data: { version: n.version, action },
    });
    expect(response.status()).toBe(200);
    n = await response.json();
  }
  await page.goto("/aplikasi?page=3");
  await page.getByLabel("Cari retur").fill(r.id);
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await expect(page.locator(".inspection-form")).toBeVisible();
  await mutation(page, () =>
    page.getByRole("button", { name: "Eskalasi ke merek" }).click(),
  );
  await expect(page.locator(".inspection-form")).toHaveCount(0);
});
test("tampilan ponsel tidak meluber dan menu dapat ditutup", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/aplikasi");
  await expect(
    page.getByRole("heading", { name: "Gambaran jaringan" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("ponsel.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: "Portal pembeli", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Retur tanpa repot" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Buka navigasi" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("API memvalidasi payload, origin, ukuran, dan konflik versi", async ({
  request,
}) => {
  const n = await (await request.get("/api/network")).json();
  const body = {
    version: n.version,
    action: { type: "parameters", parameters: n.parameters },
  };
  expect((await request.post("/api/network", { data: body })).status()).toBe(
    200,
  );
  expect((await request.post("/api/network", { data: body })).status()).toBe(
    409,
  );
  expect(
    (
      await request.post("/api/network", {
        data: { version: -1, action: { type: "expire" } },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/network", {
        headers: { origin: "https://wrong.invalid" },
        data: body,
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/network", {
        headers: { origin: "null" },
        data: body,
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/network", {
        headers: { "content-type": "application/json" },
        data: "x".repeat(66000),
      })
    ).status(),
  ).toBe(413);
  expect(
    (
      await request.post("/api/network", {
        headers: { "content-type": "text/plain" },
        data: "hello",
      })
    ).status(),
  ).toBe(415);
});
test("profil perusahaan dan aplikasi saling terhubung", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/aplikasi");
  await page.getByRole("link", { name: "Lihat profil perusahaan" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Balikin",
  );
  await page.getByRole("link", { name: "Buka demo" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Gambaran jaringan" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Profil BALIKIN" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(errors).toEqual([]);
});
test("parameter tersimpan tetap tampil di formulir simulator", async ({
  page,
}) => {
  await page.goto("/aplikasi?page=5");
  await page.locator("details.parameters summary").click();
  const wage = page.getByLabel("Upah / menit (Rp)");
  await wage.fill("777");
  const n = await mutation(page, () =>
    page.getByRole("button", { name: "Simpan parameter" }).click(),
  );
  expect(n.parameters.wagePerMinute).toBe(777);
  await expect(wage).toBeVisible();
  await expect(wage).toHaveValue("777");
});
