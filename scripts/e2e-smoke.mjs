// End-to-end smoke test for the storefront + admin flows.
//
// Requires a running server and a local Chrome/Edge:
//   npm i -D puppeteer-core
//   npm run build && npm start
//   node scripts/e2e-smoke.mjs
//
// Environment overrides: E2E_BASE_URL, CHROME_PATH, E2E_SHOTS.

import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100";
const CHROME =
  process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SHOTS =
  process.env.E2E_SHOTS ?? path.join(process.env.TEMP ?? ".", "bazarbd-e2e");
fs.mkdirSync(SHOTS, { recursive: true });

const problems = [];
const log = (message) => console.log(`• ${message}`);

function watch(page, label) {
  page.on("pageerror", (error) =>
    problems.push(`${label} pageerror @ ${page.url()}: ${error.message}`),
  );
  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();
      if (!text.includes("favicon")) {
        problems.push(`${label} console @ ${page.url()}: ${text}`);
      }
    }
  });
}

async function waitPath(page, fragment, timeout = 30000) {
  await page.waitForFunction(
    (value) => window.location.pathname.includes(value),
    { timeout },
    fragment,
  );
}

async function clickButton(page, text) {
  await page.evaluate((label) => {
    const button = [...document.querySelectorAll("button")].find((element) =>
      element.textContent?.trim().toLowerCase().includes(label.toLowerCase()),
    );
    if (!button) throw new Error(`No button containing "${label}"`);
    button.click();
  }, text);
}

async function login(page, email, password, expectedPath) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#email");
  await page.type("#email", email);
  await page.type("#password", password);
  await page.evaluate(() => {
    document.querySelector("#password").closest("form").querySelector("button[type=submit]").click();
  });
  await waitPath(page, expectedPath);
  log(`logged in as ${email} → ${new URL(page.url()).pathname}`);
}

async function bodyText(page) {
  await page.waitForFunction(() => Boolean(document.body) && document.body.innerText.length > 0, {
    timeout: 60000,
  });
  return page.evaluate(() => document.body.innerText);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  // -------------------------------------------------------------------------
  // Customer journey
  // -------------------------------------------------------------------------
  const shop = await browser.createBrowserContext();
  const page = await shop.newPage();
  watch(page, "shop");
  await page.setViewport({ width: 1440, height: 1000 });
  page.setDefaultNavigationTimeout(120000);
  page.setDefaultTimeout(60000);

  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("header");
  const home = await bodyText(page);
  for (const marker of ["BazarBD", "Flash Sale", "Just for you", "Shop by category"]) {
    if (!home.includes(marker)) problems.push(`home missing marker: ${marker}`);
  }
  await page.screenshot({ path: path.join(SHOTS, "01-home.png") });
  log("home rendered");

  // Category dropdown → subcategory page.
  await page.waitForSelector('button[aria-label="Show Mobiles & Tablets subcategories"]');
  await page.click('button[aria-label="Show Mobiles & Tablets subcategories"]');
  await page.waitForSelector('a[href="/c/smartphones"]', { visible: true, timeout: 10000 });
  const dropdownText = await bodyText(page);
  if (!dropdownText.includes("Smartphones")) problems.push("category dropdown missing subcategory");
  await page.click('a[href="/c/smartphones"]');
  await waitPath(page, "/c/smartphones");
  const subcategoryPage = await bodyText(page);
  if (!subcategoryPage.includes("Smartphones")) problems.push("subcategory page missing title");
  if (!subcategoryPage.includes("Xiaomi Redmi Note 14")) {
    problems.push("subcategory page missing filtered products");
  }
  await page.screenshot({ path: path.join(SHOTS, "01b-subcategory.png") });
  log("category dropdown → subcategory page OK");

  await login(page, "shopper@bazar.bd", "shopper123", "/account");
  if (!(await bodyText(page)).includes("Order history")) problems.push("account page missing order history");
  log("account page OK");

  await page.goto(`${BASE}/p/xiaomi-redmi-note-14-pro-8gb256gb`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("button");
  await page.screenshot({ path: path.join(SHOTS, "02-product.png") });
  await new Promise((resolve) => setTimeout(resolve, 1500));
  let added = false;
  for (let attempt = 0; attempt < 3 && !added; attempt++) {
    await clickButton(page, "Add to Cart");
    try {
      await page.waitForFunction(() => document.body.innerText.includes("Added to cart"), {
        timeout: 6000,
      });
      added = true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }
  if (!added) problems.push("add to cart did not register after 3 attempts");
  log("added product to cart");

  await page.goto(`${BASE}/cart`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => document.body.innerText.includes("Proceed to checkout"),
    { timeout: 15000 },
  );
  const cart = await bodyText(page);
  if (!cart.includes("Xiaomi Redmi Note 14")) problems.push("cart missing product");
  if (!cart.includes("Proceed to checkout")) problems.push("cart missing checkout CTA");
  await page.screenshot({ path: path.join(SHOTS, "03-cart.png") });
  log("cart shows item");

  await page.goto(`${BASE}/checkout`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#phone");
  await page.click("#phone", { clickCount: 3 });
  await page.keyboard.press("Backspace");
  await page.type("#phone", "01712345678");
  await page.type("#city", "Dhanmondi");
  await page.type("#address", "House 12, Road 5, Block C");
  await page.screenshot({ path: path.join(SHOTS, "04-checkout.png") });
  // Let React hydrate so the submit handler is attached before clicking.
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await clickButton(page, "Place order");
  try {
    await waitPath(page, "/account/orders/");
  } catch {
    const message = await bodyText(page);
    problems.push(`checkout did not navigate. Page text: ${message.slice(0, 400)}`);
    throw new Error("checkout failed");
  }
  const confirmation = await bodyText(page);
  if (!confirmation.includes("Order placed successfully")) {
    problems.push("order confirmation banner missing");
  }
  const orderNumber = confirmation.match(/BZ-\d{4}-\d{4}/)?.[0];
  if (!orderNumber) problems.push("order number not shown");
  log(`order placed: ${orderNumber}`);
  await page.screenshot({ path: path.join(SHOTS, "05-order.png") });

  // -------------------------------------------------------------------------
  // Admin journey
  // -------------------------------------------------------------------------
  const adminContext = await browser.createBrowserContext();
  const admin = await adminContext.newPage();
  watch(admin, "admin");
  await admin.setViewport({ width: 1440, height: 1000 });
  admin.setDefaultNavigationTimeout(120000);
  admin.setDefaultTimeout(60000);

  await login(admin, "admin@bazar.bd", "admin123", "/admin");
  const dashboard = await bodyText(admin);
  for (const marker of ["Dashboard", "Revenue", "Recent orders", "Low stock"]) {
    if (!dashboard.toLowerCase().includes(marker.toLowerCase())) {
      problems.push(`admin dashboard missing: ${marker}`);
    }
  }
  await admin.screenshot({ path: path.join(SHOTS, "06-admin.png") });
  log("admin dashboard OK");

  await admin.goto(`${BASE}/admin/orders`, { waitUntil: "domcontentloaded" });
  const orders = await bodyText(admin);
  if (orderNumber && !orders.includes(orderNumber)) problems.push("admin order list missing new order");
  await admin.screenshot({ path: path.join(SHOTS, "07-admin-orders.png") });

  await admin.evaluate(() => {
    const form = document.querySelector("tbody tr form");
    const select = form.querySelector("select[name=status]");
    select.value = "shipped";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    form.querySelector("button").click();
  });
  await waitPath(admin, "/admin/orders/");
  const detail = await bodyText(admin);
  if (!detail.includes("Status timeline")) problems.push("admin order detail missing timeline");
  if (!detail.toLowerCase().includes("shipped")) problems.push("order status not updated to shipped");
  log("order status updated to shipped");

  await admin.goto(`${BASE}/admin/products/new`, { waitUntil: "domcontentloaded" });
  await admin.waitForSelector("#name");
  if (!(await admin.$("#subcategorySlug"))) problems.push("product form missing subcategory select");
  const productName = `E2E Test Product ${Date.now()}`;
  await admin.type("#name", productName);
  await admin.type("#price", "1234");
  await admin.type("#stock", "5");
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await clickButton(admin, "Publish product");
  await waitPath(admin, "/admin/products");
  await admin.waitForFunction(
    (name) => document.body.innerText.includes(name),
    { timeout: 15000 },
    productName,
  );
  log("admin created a product");

  await admin.goto(`${BASE}/admin/customers`, { waitUntil: "domcontentloaded" });
  if (!(await bodyText(admin)).includes("Rahim Ahmed")) problems.push("customer list missing shopper");
  log("customers list OK");

  // -------------------------------------------------------------------------
  // Admin subcategory create + edit
  // -------------------------------------------------------------------------
  await admin.goto(`${BASE}/admin/categories`, { waitUntil: "domcontentloaded" });
  await admin.waitForSelector("#parentSlug");
  const subName = `E2E Subcat ${Date.now()}`;
  await admin.type("#name", subName);
  await admin.select("#parentSlug", "fashion");
  await admin.evaluate(() => {
    document.querySelector('form.card button[type="submit"], form.card button').click();
  });
  await waitPath(admin, "/admin/categories");
  await admin.waitForFunction(
    (name) => document.body.innerText.includes(name),
    { timeout: 20000 },
    subName,
  );
  log("admin created a subcategory");

  await admin.click(`a[aria-label="Edit ${subName}"]`);
  await waitPath(admin, "/admin/categories/");
  await admin.waitForSelector("#name");
  const editedName = `${subName} Edited`;
  await admin.click("#name", { clickCount: 3 });
  await admin.keyboard.press("Backspace");
  await admin.type("#name", editedName);
  await admin.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find((element) =>
      element.textContent?.includes("Save changes"),
    );
    if (!button) throw new Error("No Save changes button");
    button.click();
  });
  await admin.waitForFunction(
    (name) => document.body.innerText.includes(name),
    { timeout: 20000 },
    editedName,
  );
  log("admin edited the subcategory");

  await admin.goto(`${BASE}/c/fashion`, { waitUntil: "domcontentloaded" });
  const fashion = await bodyText(admin);
  if (!fashion.includes(editedName)) problems.push("storefront category page missing new subcategory");
  log("new subcategory visible on storefront");
} catch (error) {
  problems.push(`fatal: ${error.message}`);
  console.error(error);
} finally {
  await browser.close();
}

console.log(`\nScreenshots: ${SHOTS}`);
if (problems.length) {
  console.error("\nPROBLEMS:");
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log("\nAll smoke checks passed.");
