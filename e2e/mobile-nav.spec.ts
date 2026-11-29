import { expect, test, type Page } from "@playwright/test";

/**
 * CLAUDE.md → App shell: "Every mobile screen must have an exit: either the bottom
 * nav or a back/close button in the header."
 *
 * Below laptop every route must show a visible <header> at the top of the viewport
 * and either a back button in it or the bottom tab bar. From laptop the PNG chrome
 * is unchanged: the 3-row site header, no app headers, no tab bar, no auth sheet.
 *
 * With Cache Components, visited routes stay in the DOM hidden (`display: none`),
 * so every locator here is visibility-aware.
 */

const isAppShell = (name: string) => name !== "laptop-1024";

// `next dev`'s indicator badge sits over the bottom-left tab and swallows taps.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "nextjs-portal { display: none !important; }";
      document.head.append(style);
    });
  });
});

/** Adds the first directly addable product (the empty cart's Popular Products). */
async function addSomethingToCart(page: Page) {
  await page.goto("/cart");
  const add = page.getByRole("button", { name: /^add .* to cart$/i }).filter({ visible: true }).first();
  // The add is optimistic and its server write debounced: wait for the action POST
  // so the next navigation finds the item in the cart.
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.request().headers()["next-action"] !== undefined);
  await add.click();
  await saved;
  // On /cart the mini-cart bar is hidden, so the mini-cart sheet opens instead.
  const sheet = page.getByRole("dialog", { name: /shopping cart/i });
  await expect(sheet.or(bottomNav(page).getByRole("link", { name: /^Cart, \d+ items?$/ }))).toBeVisible();
  if (await sheet.isVisible()) {
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
  }
}

/** The Account tab, once the session is known (it links to /sign-in when signed out). */
async function accountTab(page: Page) {
  const tab = bottomNav(page).getByRole("link", { name: "Account" });
  await expect(tab).toHaveAttribute("href", "/sign-in");
  return tab;
}

/** First product / post link on a listing, for the dynamic routes. */
async function firstHref(page: Page, listing: string, prefix: string): Promise<string | null> {
  await page.goto(listing);
  const href = await page.locator(`main a[href^="${prefix}"]:visible`).first().getAttribute("href").catch(() => null);
  return href;
}

const visibleHeader = (page: Page) => page.locator("header:visible").first();
const bottomNav = (page: Page) => page.locator('[data-slot="bottom-nav"]');
const headerBack = (page: Page) =>
  page.locator('header:visible button[aria-label^="Back"]:visible, header:visible button[aria-label="Close"]:visible, header:visible a[aria-label^="Back"]:visible');

async function expectExit(page: Page, route: string) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const header = visibleHeader(page);
  await expect(header, `${route}: no visible <header>`).toBeVisible();
  const box = await header.boundingBox();
  expect(box?.y ?? 99, `${route}: header isn't at the top`).toBeLessThanOrEqual(1);

  const hasBack = (await headerBack(page).count()) > 0;
  const hasNav = await bottomNav(page).isVisible();
  expect(hasBack || hasNav, `${route}: dead end (no back button, no bottom nav)`).toBe(true);
  if (route !== "/") expect(hasBack, `${route}: no back button in the header`).toBe(true);
}

const STATIC_ROUTES = [
  "/",
  "/shop",
  "/cart",
  "/wishlist",
  "/search",
  "/blog",
  "/about",
  "/contact",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/checkout/failed",
  "/checkout/success",
  "/account", // signed out → /sign-in?callbackUrl=…
  "/account/orders",
  "/account/orders/does-not-exist",
  "/this-page-does-not-exist",
];

test.describe("every mobile route has an exit", () => {
  test.beforeEach(({}, info) => test.skip(!isAppShell(info.project.name), "app shell only"));

  for (const route of STATIC_ROUTES) {
    test(route, async ({ page }) => {
      await page.goto(route);
      await expectExit(page, route);
    });
  }

  test("/product/[slug]", async ({ page }) => {
    const href = await firstHref(page, "/shop", "/product/");
    test.skip(!href, "no products seeded");
    await page.goto(href!);
    await expectExit(page, href!);
  });

  test("/blog/[slug]", async ({ page }) => {
    const href = await firstHref(page, "/blog", "/blog/");
    test.skip(!href, "no posts seeded");
    await page.goto(href!);
    await expectExit(page, href!);
  });

  test("/checkout (with an item in the cart)", async ({ page }) => {
    await addSomethingToCart(page);
    await page.goto("/checkout");
    await expectExit(page, "/checkout");
    await expect(bottomNav(page)).toHaveCount(0);
  });
});

test.describe("app shell", () => {
  test.beforeEach(({}, info) => test.skip(!isAppShell(info.project.name), "app shell only"));

  test("Home keeps its header after visiting the Shop (hidden-route :has() regression)", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.locator("[data-app-header]:visible")).toBeVisible();
    await bottomNav(page).getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL("/");
    const siteHeader = page.locator('[data-slot="site-header"]');
    await expect(siteHeader).toBeVisible();
    await expect(page.locator('[data-slot="header-search"]')).toBeVisible();
    // Sticky: still on screen after scrolling, and it doesn't cover the first banner at rest.
    await page.evaluate(() => window.scrollTo(0, 0));
    const header = await siteHeader.boundingBox();
    const hero = await page.locator("main section, main [data-slot]").first().boundingBox();
    if (header && hero) expect(hero.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    await page.mouse.wheel(0, 1500);
    await expect(siteHeader).toBeInViewport();
  });

  test("Account (signed out) opens the Sign In sheet over the page; Esc and back close it", async ({ page }) => {
    await page.goto("/shop");
    await page.evaluate(() => window.scrollTo(0, 400));
    const scrolled = await page.evaluate(() => window.scrollY);
    const account = await accountTab(page);
    // The Shop's infinite scroll may write ?page= at any time; compare the path.
    const shopUrl = /\/shop(\?page=\d+)?$/;

    await account.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(sheet.getByRole("heading", { name: "Sign In" })).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Login" })).toBeVisible();

    // Register swaps the content inside the same sheet.
    await sheet.getByRole("link", { name: "Register" }).click();
    await expect(page).toHaveURL(/\/sign-up$/);
    await expect(sheet.getByRole("heading", { name: "Create Account" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(shopUrl);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);

    // Browser back closes it too.
    await account.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(shopUrl);
  });

  test("X, overlay tap and swipe down close the sheet", async ({ page }) => {
    await page.goto("/cart");
    const tab = await accountTab(page);
    const sheet = page.getByRole("dialog");

    await tab.click();
    await expect(sheet).toBeVisible();
    await sheet.getByRole("button", { name: "Close" }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/cart$/);

    await tab.click();
    await expect(sheet).toBeVisible();
    await page.mouse.click(10, 10); // the overlay above the sheet
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/cart$/);

    await tab.click();
    await expect(sheet).toBeVisible();
    await page.waitForTimeout(600); // let the open animation settle
    const handle = await page.locator("[data-vaul-handle]").boundingBox();
    if (!handle) throw new Error("no drag handle");
    const x = handle.x + handle.width / 2;
    const y = handle.y + handle.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(x, y + i * 50);
    await page.mouse.up();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/cart$/);
  });

  test("the signed-out bell (/account/orders) still has an exit", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Order updates" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/sign-in\?callbackUrl=%2Faccount%2Forders/);
    const sheet = page.getByRole("dialog");
    if (await sheet.isVisible()) {
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();
    } else {
      await expectExit(page, "/sign-in (from the bell)");
    }
  });

  test("direct /sign-in is the full page with a back button and the tab bar", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(headerBack(page)).toBeVisible();
    await expect(bottomNav(page)).toBeVisible();
    await headerBack(page).click(); // no history → parent route (/)
    await expect(page).toHaveURL("/");
  });
});

test.describe("laptop+ is unchanged", () => {
  test.beforeEach(({}, info) => test.skip(isAppShell(info.project.name), "laptop only"));

  for (const route of ["/", "/shop", "/cart", "/sign-in", "/about", "/blog"]) {
    test(route, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('nav[aria-label="Main"]')).toBeVisible();
      await expect(page.locator("[data-app-header]:visible")).toHaveCount(0);
      await expect(bottomNav(page)).toBeHidden();
    });
  }

  test("the header's Sign In link opens the full page, not a sheet", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("link", { name: "Sign In", exact: true }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.getByRole("heading", { name: "Sign In", level: 1 })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

/**
 * Signing in from the sheet. Needs a seeded customer, so it only runs with
 * E2E_CUSTOMER_EMAIL + E2E_CUSTOMER_PASSWORD set (e.g. a seed customer and
 * CUSTOMER_PASSWORD from .env). It adds an item to that customer's cart.
 */
test.describe("sign in from the sheet", () => {
  test.describe.configure({ mode: "serial", timeout: 120_000 });
  const email = process.env.E2E_CUSTOMER_EMAIL;
  const password = process.env.E2E_CUSTOMER_PASSWORD;
  test.beforeEach(({}, info) => {
    test.skip(!isAppShell(info.project.name), "app shell only");
    test.skip(!email || !password, "set E2E_CUSTOMER_EMAIL / E2E_CUSTOMER_PASSWORD");
  });

  async function signIn(page: Page) {
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await sheet.getByPlaceholder("Email").fill(email!);
    await sheet.getByPlaceholder("Password").fill(password!);
    await sheet.getByRole("button", { name: "Login" }).click();
    // The action can be slow on a busy `next dev`.
    await expect(sheet).toBeHidden({ timeout: 45_000 });
  }

  test("stays on the same page, cart merged, signed in", async ({ page }) => {
    await addSomethingToCart(page);
    await page.goto("/shop");
    const tab = await accountTab(page);
    await tab.click();
    await signIn(page);
    await expect(page).toHaveURL(/\/shop(\?page=\d+)?$/);
    await expect(page.getByText(/signed in/i)).toBeVisible();
    await expect(bottomNav(page).getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
    await expect(bottomNav(page).getByRole("link", { name: /^Cart, \d+ items?$/ })).toBeVisible();
  });

  test("checkout → Sign in → back on checkout", async ({ page }) => {
    await addSomethingToCart(page);
    await page.goto("/checkout");
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await signIn(page);
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.getByRole("link", { name: "Sign in", exact: true })).toHaveCount(0);
  });
});
