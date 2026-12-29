import { expect, type Page } from "@playwright/test";

/** Fails a test on script errors. Photo CDN failures are ignored so tests run offline. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text());
  });
  return () => expect(errors).toEqual([]);
}

/** Checks pages fit the screen and every internal link leads somewhere. */
export async function checkPages(page: Page, paths: string[], baseURL: string) {
  const links = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeAttached();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(1);
    for (const href of await page.locator("a[href]").evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href)))
      if (href.startsWith(baseURL)) links.add(href.split("#")[0]);
  }
  for (const link of links) {
    const response = await page.request.get(link);
    expect(response.status(), link).toBe(200);
  }
}
