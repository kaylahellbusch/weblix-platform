import path from "node:path";
import type { Page, TestInfo } from "@playwright/test";
export async function captureDemo(page: Page, info: TestInfo, name: string) {
  await page.screenshot({ path: process.env.PLAYWRIGHT_SCREENSHOT_DIR ? path.join(process.env.PLAYWRIGHT_SCREENSHOT_DIR, name) : info.outputPath(name), fullPage: true });
}
