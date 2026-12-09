import type { Page } from "@playwright/test"

/** Runs the quiz through to the results screen. */
export async function runQuiz(page: Page, opts: { dest?: string; name?: string } = {}) {
  await page.goto("/quiz")
  if (opts.dest) await page.locator(`[data-testid="dest-chip"][data-code="${opts.dest}"]`).click()
  await page.getByTestId("quiz-next").click() // → course
  await page.getByTestId("quiz-next").click() // → marks
  await page.getByTestId("quiz-next").click() // → budget
  await page.getByTestId("quiz-next").click() // → you
  await page.getByTestId("q-name").fill(opts.name ?? "Ananya Rao")
  await page.getByTestId("q-email").fill("ananya@example.com")
  await page.getByTestId("q-phone").fill("+91 00000 00011")
  await page.getByTestId("quiz-finish").click()
  await page.getByTestId("quiz-results").waitFor()
}
