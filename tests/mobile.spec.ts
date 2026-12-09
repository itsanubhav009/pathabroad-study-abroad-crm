import { expect, test } from "@playwright/test"
import { runQuiz } from "./helpers"

const pages = ["/", "/quiz", "/destinations", "/counselling", "/crm"]

for (const width of [360, 390]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const p of pages) {
      await page.goto(p)
      await page.waitForLoadState("networkidle")
      const sw = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(sw, `${p} at ${width}px`).toBeLessThanOrEqual(width)
    }
  })
}

test("tap targets are at least 44px", async ({ page }) => {
  for (const p of ["/", "/quiz", "/counselling"]) {
    await page.goto(p)
    await page.waitForLoadState("networkidle")
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("main a, main button, main input, header a, header button")]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          const cs = getComputedStyle(el)
          if (r.width === 0 || cs.visibility === "hidden" || cs.opacity === "0" || el.closest("[aria-hidden='true']")) return false
          if ((el as HTMLInputElement).type === "checkbox" || (el as HTMLInputElement).type === "hidden") return false
          const block = el.closest("p, li, dd")
          if (el.tagName === "A" && block && block.textContent !== el.textContent) return false
          return r.height < 43.5 && r.width < 43.5
        })
        .map((el) => `${el.tagName} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`),
    )
    expect(small, p).toEqual([])
  }
})

test("mobile: menu, quiz and CRM all work", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Open menu" }).click()
  await page.getByRole("dialog").getByRole("link", { name: "Destinations" }).click()
  await expect(page).toHaveURL(/\/destinations$/)
  await runQuiz(page, { dest: "ie", name: "Mobile Student" })
  await expect(page.getByTestId("quiz-results")).toBeVisible()
  await page.goto("/crm")
  await expect(page.getByTestId("lead-table")).toContainText("Mobile Student")
})
