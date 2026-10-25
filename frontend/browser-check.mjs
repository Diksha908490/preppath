import { chromium } from 'playwright'
import fs from 'node:fs/promises'

const base = process.env.PREPPATH_URL || 'http://127.0.0.1:5173'
const out = 'screenshots'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', error => errors.push(error.message))

try {
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByText('Your learning overview').waitFor()
  await page.getByText('4', { exact: true }).first().waitFor()
  await page.screenshot({ path: `${out}/01-dashboard.png`, fullPage: true })

  await page.getByRole('button', { name: 'Question Bank' }).click()
  await page.getByText('Which keyword defines a function in Python?').waitFor()
  await page.screenshot({ path: `${out}/02-question-bank.png`, fullPage: true })

  await page.getByRole('button', { name: 'Practice Quiz' }).click()
  await page.getByText('Which keyword defines a function in Python?').waitFor()
  await page.screenshot({ path: `${out}/03-quiz.png`, fullPage: true })

  // Four actual choices are selected in the running browser and sent to Django.
  for (const option of ['A', 'B', 'C', 'D']) {
    await page.locator('.option').filter({ has: page.locator('.option-letter', { hasText: option }) }).click()
    if (option !== 'D') await page.getByRole('button', { name: 'Next question' }).click()
  }
  await page.getByRole('button', { name: 'Submit quiz' }).click()
  await page.getByText('100%', { exact: true }).waitFor({ timeout: 15000 })
  await page.getByText('4', { exact: true }).first().waitFor()
  await page.screenshot({ path: `${out}/04-results.png`, fullPage: true })
  if (errors.length) throw new Error('Browser errors: ' + errors.join('; '))
  console.log('PASS: selected 4 answers, submitted quiz to Django and received 100% result.')
  console.log('Saved dashboard, question bank, quiz and result screenshots.')
} finally {
  await browser.close()
}
