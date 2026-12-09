import { expect, test } from "@playwright/test"
import { runQuiz } from "./helpers"

test("home: noindex, honest claims, sample-content footer", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("actually get in")
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/)
  await expect(page.getByTestId("reviews-widget")).toContainText("Not connected")
  await expect(page.getByText("PathAbroad is a Boolean Works product")).toBeVisible()
  await expect(page.getByText("Business details shown are sample content.")).toBeVisible()
  // No invented success rates anywhere on the page.
  const body = await page.locator("body").innerText()
  expect(body).not.toMatch(/\d+%\s*(visa )?success/i)
})

test("destinations: comparison table and per-country courses", async ({ page }) => {
  await page.goto("/destinations")
  const table = page.getByTestId("compare-table")
  await expect(table).toContainText("United Kingdom")
  await expect(table).toContainText("36 months")
  await expect(page.locator("#de")).toContainText("No tuition")
})

test("quiz: steps, live preview and transparent results", async ({ page }) => {
  await page.goto("/quiz")
  await expect(page.getByTestId("quiz-stepper")).toBeVisible()
  await page.locator('[data-testid="dest-chip"][data-code="ca"]').click()
  await page.getByTestId("quiz-next").click()
  await page.getByTestId("quiz-next").click()
  // Marks step: dropping the CGPA should reduce the number of realistic matches.
  await page.getByTestId("quiz-next").click()
  const before = Number(await page.getByTestId("preview-count").textContent())
  await page.getByTestId("quiz-back").click()
  await page.getByTestId("gpa-input").fill("5")
  await page.getByTestId("quiz-next").click()
  const after = Number(await page.getByTestId("preview-count").textContent())
  expect(after).toBeLessThan(before)

  await page.getByTestId("quiz-next").click()
  await page.getByTestId("q-name").fill("Ananya Rao")
  await page.getByTestId("q-email").fill("not-an-email")
  await page.getByTestId("q-phone").fill("+91 00000 00011")
  await page.getByTestId("quiz-finish").click()
  await expect(page.getByText("Enter a valid email address")).toBeVisible()
  await page.getByTestId("q-email").fill("ananya@example.com")
  await page.getByTestId("quiz-finish").click()

  const results = page.getByTestId("quiz-results")
  await expect(results).toBeVisible()
  await expect(results).toContainText("Saved as L-")
  await expect(page.getByTestId("country-card").first()).toContainText("Canada")
  // Scores are spread, not all pinned to 100.
  const scores = await page.getByTestId("score").allTextContents()
  expect(scores.length).toBeGreaterThan(3)
  expect(new Set(scores).size).toBeGreaterThan(1)
  expect(Math.max(...scores.map(Number))).toBeLessThanOrEqual(100)
  // The first row explains itself, including what fails.
  const reasons = page.getByTestId("reasons").first()
  await expect(reasons).toContainText("CGPA")
  await expect(page.getByText("How this ranking works")).toBeVisible()
})

test("quiz lead lands in the CRM pipeline", async ({ page }) => {
  await runQuiz(page, { dest: "uk", name: "Test Student" })
  await page.goto("/crm")
  await expect(page.getByTestId("lead-table")).toContainText("Test Student")
  await expect(page.getByTestId("kanban")).toContainText("Test Student")
})

test("counselling form captures a lead", async ({ page }) => {
  await page.goto("/counselling")
  await page.getByTestId("c-submit").click()
  await expect(page.getByText("Enter your name")).toBeVisible()
  await page.getByTestId("c-name").fill("Rhea Kapoor")
  await page.getByTestId("c-email").fill("rhea@example.com")
  await page.getByTestId("c-phone").fill("+91 00000 00022")
  await page.getByTestId("c-submit").click()
  await expect(page.getByTestId("counselling-done")).toContainText("Session requested")
  await page.goto("/crm")
  await expect(page.getByTestId("lead-table")).toContainText("Rhea Kapoor")
})

test("CRM: stage change, documents, notes and tasks", async ({ page }) => {
  await page.goto("/crm")
  await page.locator('[data-testid="lead-row"][data-lead="L-2041"]').getByTestId("open-lead").click()
  const drawer = page.getByTestId("lead-drawer")
  await expect(drawer).toContainText("Ananya Deshmukh")
  await drawer.locator('[data-testid="stage-button"][data-stage="counselled"]').click()
  await expect(page.locator('[data-testid="lead-row"][data-lead="L-2041"]')).toContainText("Counselled")

  // The document checklist follows the stage.
  await drawer.getByRole("tab", { name: /Documents/ }).click()
  await expect(drawer.getByTestId("doc-check")).toHaveCount(2)
  await drawer.locator('[data-testid="doc-check"][data-doc="transcripts"]').check()

  await drawer.getByRole("tab", { name: "Timeline" }).click()
  await drawer.getByTestId("note-input").fill("Called, wants a January start.")
  await drawer.getByTestId("add-note").click()
  await expect(drawer.getByTestId("timeline")).toContainText("Called, wants a January start.")
  await expect(drawer.getByTestId("timeline")).toContainText("Academic transcripts received")

  await drawer.getByRole("tab", { name: /Tasks/ }).click()
  await drawer.getByTestId("task-input").fill("Send UK shortlist")
  await drawer.getByTestId("add-task").click()
  await expect(drawer).toContainText("Send UK shortlist")
})

test("CRM: templates fill in the lead's details", async ({ page }) => {
  await page.goto("/crm")
  await page.locator('[data-testid="lead-row"][data-lead="L-2042"]').getByTestId("open-lead").click()
  const drawer = page.getByTestId("lead-drawer")
  await drawer.getByRole("tab", { name: "Templates" }).click()
  const first = drawer.getByTestId("template").first()
  await expect(first).toContainText("Rohan")
  await expect(first).toContainText("Arjun R.")
  await expect(first).not.toContainText("{{")
})

test("CRM: due today and the source report", async ({ page }) => {
  await page.goto("/crm")
  await page.getByTestId("tab-today").click()
  const list = page.getByTestId("due-list")
  await expect(list).toBeVisible()
  // Ticking a task removes it from the list, so target one by name and check it is gone.
  const task = "Collect IELTS scorecard"
  const before = await page.getByTestId("due-check").count()
  // click(), not check(): completing the task unmounts the row, so there is no checked state to await.
  await page.getByRole("checkbox", { name: `Mark "${task}" done` }).click()
  await expect(list).not.toContainText(task)
  await expect(page.getByTestId("due-check")).toHaveCount(before - 1)
  await page.getByTestId("tab-report").click()
  await expect(page.getByTestId("quiz-bands")).toContainText("80–100")
  await expect(page.getByText("Where leads come from")).toBeVisible()
  await expect(page.getByText("Pipeline by stage")).toBeVisible()
})

test("API validates leads and honours the honeypot", async ({ request }) => {
  const base = { id: "L-9001", name: "Test Person", email: "t@example.com", phone: "+91 00000 00099", source: "quiz" }
  const ok = await request.post("/api/leads", { data: base })
  expect(await ok.json()).toMatchObject({ mode: "demo", id: "L-9001" })
  const bad = await request.post("/api/leads", { data: { ...base, email: "nope" } })
  expect(bad.status()).toBe(422)
  const bot = await request.post("/api/leads", { data: { ...base, website: "spam" } })
  expect(await bot.json()).toMatchObject({ mode: "demo" })
})

test("unknown pages 404", async ({ page }) => {
  const res = await page.goto("/not-a-page")
  expect(res?.status()).toBe(404)
  await expect(page.getByText("That page has moved on.")).toBeVisible()
})
