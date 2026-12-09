/**
 * Screenshots, walkthrough video and cover images.
 *   BASE_URL=https://pathabroad-study-abroad-crm.vercel.app pnpm shots
 *   pnpm shots compose   (re-compose covers from existing screenshots)
 */
import { chromium, type Browser, type Page } from "@playwright/test"
import { copyFile, mkdir, readdir, rename, rm } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { execFileSync } from "node:child_process"

const BASE = process.env.BASE_URL ?? "http://localhost:3800"
const ROOT = process.cwd()
const OUT = path.join(ROOT, "screenshots")
const UPWORK = path.join(ROOT, "upwork")

async function go(page: Page, url: string) {
  for (let i = 1; ; i++) {
    try { await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 }); return } catch (e) { if (i >= 3) throw e; await page.waitForTimeout(1500) }
  }
}
async function prep(page: Page, scroll = true) {
  await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {})
  await page.addStyleTag({ content: "nextjs-portal,[class*=mantine-Notifications]{display:none!important} *{caret-color:transparent!important}" })
  await page.evaluate(() => document.fonts.ready)
  if (scroll) {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)) }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState("networkidle").catch(() => {})
  }
  await page.waitForTimeout(600)
}
const shot = async (page: Page, name: string, full = false) => { await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full }); console.log("  ✓", name) }

/** Walks the quiz to a named step so each screenshot shows what it is named after. */
type Step = "destination" | "course" | "marks" | "budget" | "you" | "results"
const ORDER: Step[] = ["destination", "course", "marks", "budget", "you", "results"]
async function quiz(page: Page, stop: Step, dest = "ie") {
  const want = ORDER.indexOf(stop)
  await go(page, `${BASE}/quiz`)
  await prep(page, false)
  await page.locator(`[data-testid="dest-chip"][data-code="${dest}"]`).click()
  await page.locator('[data-testid="dest-chip"][data-code="uk"]').click()
  if (want === 0) return
  await page.getByTestId("quiz-next").click()
  if (want === 1) return
  await page.getByTestId("quiz-next").click()
  await page.getByTestId("gpa-input").fill("7.8")
  if (want === 2) return
  await page.getByTestId("quiz-next").click()
  await page.getByTestId("budget-input").fill("32")
  if (want === 3) return
  await page.getByTestId("quiz-next").click()
  await page.getByTestId("q-name").fill("Ananya Rao")
  await page.getByTestId("q-email").fill("ananya@example.com")
  await page.getByTestId("q-phone").fill("+91 00000 00011")
  if (want === 4) return
  await page.getByTestId("quiz-finish").click()
  await page.getByTestId("quiz-results").waitFor()
  await page.waitForTimeout(700)
}

async function desktop(browser: Browser) {
  console.log("desktop")
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const page = await ctx.newPage()
  for (const [name, url] of [["desktop-home", "/"], ["desktop-destinations", "/destinations"], ["desktop-counselling", "/counselling"]] as const) {
    await go(page, BASE + url)
    await prep(page)
    await shot(page, name)
    if (name === "desktop-home") await shot(page, "desktop-home-full", true)
  }

  await quiz(page, "marks")
  await shot(page, "desktop-quiz-step")
  await quiz(page, "results")
  await shot(page, "desktop-quiz-results")
  await page.evaluate(() => window.scrollTo(0, 560))
  await page.waitForTimeout(400)
  await shot(page, "desktop-quiz-reasoning")

  await go(page, BASE + "/crm")
  await prep(page, false)
  await shot(page, "desktop-crm-kanban")
  await page.locator('[data-testid="lead-row"][data-lead="L-2044"]').getByTestId("open-lead").click()
  // The Drawer root is a zero-size wrapper, so wait for content inside it.
  await page.getByTestId("lead-drawer").getByRole("tab", { name: "Timeline" }).waitFor()
  await page.waitForTimeout(700)
  await shot(page, "desktop-crm-lead")
  await page.getByTestId("lead-drawer").getByRole("tab", { name: "Templates" }).click()
  await page.waitForTimeout(500)
  await shot(page, "desktop-crm-templates")
  await page.keyboard.press("Escape")
  await page.waitForTimeout(400)
  await page.getByTestId("tab-report").click()
  await page.waitForTimeout(900)
  await shot(page, "desktop-crm-report")
  await page.getByTestId("tab-today").click()
  await page.waitForTimeout(500)
  await shot(page, "desktop-crm-today")
  await ctx.close()
}

async function mobile(browser: Browser) {
  console.log("mobile")
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: "reduce",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  })
  const page = await ctx.newPage()
  for (const [name, url] of [["mobile-home", "/"], ["mobile-destinations", "/destinations"]] as const) {
    await go(page, BASE + url)
    await prep(page, false)
    await shot(page, name)
  }
  await quiz(page, "destination")
  await shot(page, "mobile-quiz-destination")
  await quiz(page, "marks")
  await shot(page, "mobile-quiz-marks")
  await quiz(page, "results")
  await shot(page, "mobile-quiz-results")
  await go(page, BASE + "/crm")
  await prep(page, false)
  await shot(page, "mobile-crm")
  await ctx.close()
}

async function video(browser: Browser) {
  console.log("video")
  for (const u of ["/", "/quiz", "/crm", "/destinations"]) await fetch(BASE + u).catch(() => {})
  const dir = path.join(OUT, "_video")
  await rm(dir, { recursive: true, force: true })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, recordVideo: { dir, size: { width: 780, height: 1688 } } })
  const page = await ctx.newPage()
  const pause = (ms: number) => page.waitForTimeout(ms)
  const smooth = (y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y)
  await page.goto(BASE + "/", { waitUntil: "load" })
  await pause(2000)
  await smooth(700)
  await pause(1500)
  await page.goto(BASE + "/quiz", { waitUntil: "load" })
  await pause(1100)
  await page.locator('[data-testid="dest-chip"][data-code="ie"]').tap()
  await pause(500)
  await page.locator('[data-testid="dest-chip"][data-code="uk"]').tap()
  await pause(700)
  await page.getByTestId("quiz-next").tap()
  await pause(900)
  await page.getByTestId("quiz-next").tap()
  await pause(700)
  await page.getByTestId("gpa-input").fill("7.8")
  await pause(800)
  await page.getByTestId("quiz-next").tap()
  await pause(700)
  await page.getByTestId("budget-input").fill("32")
  await pause(1000)
  await page.getByTestId("quiz-next").tap()
  await pause(600)
  await page.getByTestId("q-name").pressSequentially("Ananya Rao", { delay: 35 })
  await page.getByTestId("q-email").fill("ananya@example.com")
  await page.getByTestId("q-phone").fill("+91 00000 00011")
  await pause(600)
  await page.getByTestId("quiz-finish").tap()
  await page.getByTestId("quiz-results").waitFor()
  await pause(1800)
  await smooth(700)
  await pause(1800)
  await page.goto(BASE + "/crm", { waitUntil: "load" })
  await pause(1500)
  await page.getByTestId("open-lead").first().tap()
  await page.getByTestId("lead-drawer").getByRole("tab", { name: "Timeline" }).waitFor()
  await pause(2400)
  await ctx.close()
  const file = (await readdir(dir)).find((f) => f.endsWith(".webm"))
  if (file) await rename(path.join(dir, file), path.join(OUT, "walkthrough.webm"))
  await rm(dir, { recursive: true, force: true })
  console.log("  ✓ walkthrough.webm")
  fitVideo(path.join(OUT, "walkthrough.webm"), 29)
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(OUT, "walkthrough.webm"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(OUT, "walkthrough.mp4")])
    console.log("  ✓ walkthrough.mp4")
  } catch { console.log("  - ffmpeg not found, skipped mp4") }
}

function fitVideo(file: string, maxSeconds: number) {
  try {
    const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())
    console.log(`  · raw length ${d.toFixed(1)}s`)
    if (!(d > maxSeconds)) return
    const tmp = file.replace(/\.webm$/, ".fit.webm")
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-filter:v", `setpts=PTS*${(maxSeconds / d).toFixed(4)}`, "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", tmp])
    execFileSync("mv", [tmp, file])
    console.log(`  ✓ walkthrough sped up ${d.toFixed(1)}s → ${maxSeconds}s`)
  } catch { console.log("  - ffmpeg/ffprobe not found, video length not adjusted") }
}

async function compose(browser: Browser) {
  console.log("compose")
  const html = pathToFileURL(path.join(ROOT, "scripts", "cover.html")).href
  const jobs: { mode: string; out: string; w: number; h: number; q?: Record<string, string> }[] = [
    { mode: "cover", out: path.join(OUT, "cover.png"), w: 1600, h: 1200 },
    { mode: "fiverr", out: path.join(OUT, "fiverr.png"), w: 1280, h: 769 },
    { mode: "og", out: path.join(ROOT, "public", "og.png"), w: 1200, h: 630 },
    { mode: "dribbble", out: path.join(OUT, "dribbble.png"), w: 1600, h: 1200 },
    { mode: "frame", out: path.join(UPWORK, "02-eligibility-quiz.png"), w: 1600, h: 1200, q: { shot: "desktop-quiz-step", code: "02", title: "An eligibility quiz that counts as a lead form", sub: "Five steps with a running summary and a live count of realistic matches, so students finish it." } },
    { mode: "frame", out: path.join(UPWORK, "03-transparent-results.png"), w: 1600, h: 1200, q: { shot: "desktop-quiz-reasoning", code: "03", title: "Results that show their working", sub: "Every course lists what the student clears and what they don't, with the yearly cost and the scoring explained." } },
    { mode: "frame", out: path.join(UPWORK, "04-crm-kanban.png"), w: 1600, h: 1200, q: { shot: "desktop-crm-kanban", code: "04", title: "A pipeline counsellors can drag", sub: "New to Enrolled on a dnd-kit board, with quiz and form leads landing in New automatically." } },
    { mode: "frame", out: path.join(UPWORK, "05-lead-detail.png"), w: 1600, h: 1200, q: { shot: "desktop-crm-lead", code: "05", title: "Lead detail with documents and tasks", sub: "A timeline, a document checklist that follows the stage, tasks, notes and ready-filled WhatsApp and email templates." } },
    { mode: "frame", out: path.join(UPWORK, "06-source-report.png"), w: 1600, h: 1200, q: { shot: "desktop-crm-report", code: "06", title: "Which quiz paths actually convert", sub: "Lead sources, pipeline by stage and conversion grouped by the student's top quiz score." } },
  ]
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${html}?${new URLSearchParams({ mode: j.mode, ...(j.q ?? {}) })}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))
    await page.waitForTimeout(400)
    await page.screenshot({ path: j.out })
    await ctx.close()
    console.log("  ✓", path.relative(ROOT, j.out))
  }
  await copyFile(path.join(OUT, "cover.png"), path.join(UPWORK, "01-cover.png"))
}

async function main() {
  const only = process.argv[2]
  const browser = await chromium.launch()
  await mkdir(OUT, { recursive: true })
  await mkdir(UPWORK, { recursive: true })
  if (!only || only === "screens") { await desktop(browser); await mobile(browser) }
  if (!only || only === "video") await video(browser)
  if (!only || only === "compose") await compose(browser)
  await browser.close()
}
main().catch((e) => { console.error(e); process.exit(1) })
