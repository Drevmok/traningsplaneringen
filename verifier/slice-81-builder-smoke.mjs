// Slice 81 — Builder self-smoke: Erfaren-varning + «Lättare» på Delat pass (local preview only).
//   S81_BR=<branch preview> node verifier/slice-81-builder-smoke.mjs
const { chromium } = await import(new URL('./tools/pw-netlog.mjs', import.meta.url).href)
import { startMall } from './tools/smoke-start.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const BR = process.env.S81_BR ?? (() => { throw new Error('S81_BR saknas') })()
const OUT = process.env.S81_SHOTS ?? '/workspace/tp-slice-81-assets/shots'
mkdirSync(OUT, { recursive: true })
const OLD = JSON.parse(readFileSync(new URL('./fixtures/old-share-links.json', import.meta.url), 'utf8'))
// Tokens made with the app's own encodeShare (Slice 81 format v1): Erfaren pass = Rondat–flickis, Handstående falla till rygg, Salto från höjd.
const EXP = 'z.jZFNS8NAEIb_isx5I22wFXJX6EEQ7E1KGbOTZOxmtu5OWkPpf5c0rUQa0dPC7vux88wBdpBNDSirI8hgydFiefMQCgwkYEC8UoQMwECFzi2p3jpUWljIoPCBhKVMdqzn95fK7x-d30OmoaH-7tlhTjWJRsheDxApRvayUKpPKazJBAx8Qja5TQ203Tk7mlHh9CK8m_2hTC_K-2_hysCb8_mm_4a2227gErWiwFKCAdsEVPbyxNKcpp4bYKW6M6y6nrNnj6FutmOG6WTcoZRXwh8NxTFXOnAdgAdQMFfesbanqbqQJHixqEnhON_waNq8X1q_Mx8sBcgm3V94APE6uEKxUZHEUlKgc5iEtvyNylXBdFjQsb8uiOjUJ0VASSr_bv-bnB6HIKMGklKrUfizcfhFI2sUuy6xHuf_c2ur4xc'
const PLAIN = 'z.jVFNSwMxEP0rMues7BbrIXeFHgTB3qSU6WZ2N5qdrMmkdSn975J-SMUVPAUm72Pemz1sQVcKxIoj0LC00WB78xAaDMSggL1QBA2goEPnltQPDoUWBjQ0PhBbboutlfP_S-d3j87vQEtIdJo9O6ypJ5YI-nUPkWK0nhdC_VHFSlGCgk_Q5e1MwZjf-UFNAqsL8G7-jVwp2Dhfv5_UZRxyjhalo2C5BQUmBRTr-clyOoa5V2CF-kxYZaMzZ4ehT8MUoSqnGUJ1x_YjUZxiza5Ye7BXWbEWu7UyHmNlkaJDNlGQ2FDRoHNYhLH9a_l8k9NJfDAUQJd5p4tB7ui3gXtLsfPDUESUuAlo8L_i1eE6cpRA3Eo3WdN8uqYm8RrZrFvsp5v62e_q8AU'
const results = []
const check = (id, name, ok, detail = '') => { results.push({ id, name, ok: Boolean(ok), detail: String(detail).slice(0, 400) }); console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${name}${detail ? ' — ' + String(detail).slice(0, 300) : ''}`) }
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] })
const errors = []
const live = []
async function page(vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] })
  const p = await ctx.newPage()
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  p.on('pageerror', (e) => errors.push('pageerror ' + String(e.message).slice(0, 200)))
  p.on('request', (r) => { if (/fhzqwbdlejzohetdoluw/.test(r.url())) live.push(r.url()) })
  await p.addInitScript(() => { window.print = () => { window.__printed = (window.__printed ?? 0) + 1 } })
  return p
}
const ls = (p) => p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))
const draft = (p) => p.evaluate(() => localStorage.getItem('gymnastics-planner-draft-v1'))
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true })
const txt = async (p, sel) => (await p.locator(sel).first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
async function open(p, token) { await p.goto(BR + '#dela=' + token); await p.reload(); await p.locator('.share-pass').waitFor(); await p.waitForTimeout(400) }
async function fresh(p) { await p.goto(BR); await p.evaluate(() => localStorage.clear()) }
const blockRows = async (p) => (await p.locator('.share-experienced li').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim())
const timeline = (p) => txt(p, '.pass-timeline')
async function confirmReplace(p) { const c = p.getByRole('button', { name: 'Ersätt utkast' }); if (await c.count()) { await c.click(); await p.waitForTimeout(500) } }

// 1. Block placement and rows, three viewports (AC1, AC2, AC9)
for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
  const p = await page(vp); await fresh(p); await open(p, EXP)
  const n = await p.locator('.share-experienced').count()
  const rows = await blockRows(p)
  const geo = await p.evaluate(() => {
    const b = document.querySelector('.share-experienced'); const run = document.querySelector('.share-actions .btn-primary'); const head = document.querySelector('.share-head')
    if (!b || !run || !head) return null
    const bb = b.getBoundingClientRect(), rb = run.getBoundingClientRect(), hb = head.getBoundingClientRect()
    const btns = [...b.querySelectorAll('button')].map((x) => { const r = x.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) } })
    return { belowHead: bb.top >= hb.bottom - 1, aboveRun: bb.bottom <= rb.top + 1, btns, vw: innerWidth }
  })
  const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  const heading = await txt(p, '.share-experienced h2')
  check(`AC1-${vp.width}`, `${vp.width}×${vp.height}: «Erfaren ledare» block between heading and buttons, 2 rows, above «Kör passet», no horizontal scroll`,
    n === 1 && heading === 'Erfaren ledare' && rows.length === 2 && /^1\. Rondat/.test(rows[0]) && /^3\. Salto från höjd/.test(rows[1]) && geo && geo.belowHead && geo.aboveRun && scroll <= 0 && geo.btns.every((b) => b.h >= 44 && b.right <= geo.vw),
    `rows=${rows.join(' | ')} geo=${JSON.stringify(geo)} scroll=${scroll}`)
  await shot(p, `01_delat_pass_erfaren_${vp.width}`)
  await p.context().close()
}

// 2. Pass without Erfaren (AC3) and «Till vikarien» (AC4)
{
  const p = await page(); await fresh(p); await open(p, PLAIN)
  check('AC3', 'pass without Erfaren station shows no block', (await p.locator('.share-experienced').count()) === 0)
  await p.context().close()
}

// 3. Lättare, memory only, own draft untouched (AC5–AC7, AC10–AC13)
{
  const p = await page(); await fresh(p)
  await startMall(p, 'Nybörjare'); await p.waitForTimeout(1200)
  const own = await draft(p)
  check('prep-own-draft', 'recipient has an own saved draft', !!own)
  await open(p, EXP)
  const before = await ls(p)
  const hash0 = await p.evaluate(() => location.hash)
  const handover0 = await txt(p, '.handover')
  const minutes0 = await txt(p, '.share-head p')
  check('AC4', '«Till vikarien» still lists Erfaren ledare', handover0.includes('Erfaren ledare'), handover0.slice(0, 200))
  const t0 = await timeline(p)
  await p.getByRole('button', { name: 'Lättare: Rondat–flickis' }).click(); await p.waitForTimeout(400)
  const t1 = await timeline(p)
  const rows1 = await blockRows(p)
  check('AC5', 'Lättare on Rondat–flickis → timeline shows «Flickis med flickiskudde», row gone from block', t1.includes('Flickis med flickiskudde') && !t1.includes('Rondat–flickis') && rows1.length === 1 && /Salto/.test(rows1[0]), `rows=${rows1.join('|')}`)
  check('AC7-min', 'total minutes unchanged after swap', (await txt(p, '.share-head p')) === minutes0, minutes0)
  await shot(p, '02_efter_lattare_rondat')
  await p.getByRole('button', { name: 'Lättare: Salto från höjd' }).click(); await p.waitForTimeout(400)
  const t2 = await timeline(p)
  check('AC6', 'Lättare on Salto från höjd → «Falla bakåt från höjd till rygg», block gone', t2.includes('Falla bakåt från höjd till rygg') && (await p.locator('.share-experienced').count()) === 0)
  const handover2 = await txt(p, '.handover')
  check('AC4-after', '«Till vikarien» no longer lists Erfaren ledare after both swaps', !handover2.includes('Erfaren ledare'), handover2.slice(0, 160))
  check('AC10', 'no replace-draft question after Lättare', (await p.getByRole('button', { name: 'Ersätt utkast' }).count()) === 0)
  check('AC10-storage', 'localStorage identical before/after Lättare', before === (await ls(p)))
  check('AC11-draft', 'own draft unchanged after Lättare', (await draft(p)) === own)
  check('AC12-hash', '#dela= unchanged after Lättare', (await p.evaluate(() => location.hash)) === hash0)

  // Golvklart guest (AC7 marker, AC13)
  await p.locator('.share-actions').getByRole('button', { name: 'Golvklart', exact: true }).click(); await p.waitForTimeout(600)
  const chips = (await p.locator('.hall-board--floor .hall-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim())
  const chipTitles = await p.locator('.hall-board--floor .hall-chip').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent || '').join(' | '))
  await shot(p, '03_golvklart_efter_lattare')
  await p.locator('.hall-board--floor .hall-chip').first().click(); await p.waitForTimeout(500)
  const detail = await txt(p, '[role=dialog]')
  check('AC13-golv', 'guest Golvklart shows swapped station, detail without «Redigera redskap»', (await p.locator('.hall-board--floor .hall-chip').count()) === 3 && /Flickis/.test(chipTitles + detail) && !detail.includes('Redigera redskap'), `chips=${chipTitles.slice(0, 200)} detail=${detail.slice(0, 120)}`)
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  const cb = p.locator('[role=dialog]').getByRole('button', { name: /Stäng/ }).first()
  if ((await p.locator('[role=dialog]').count()) && (await cb.count())) { await cb.click(); await p.waitForTimeout(300) }
  await p.locator('.hall-floor-actions').getByRole('button', { name: 'Avsluta golvklart' }).click(); await p.waitForTimeout(500)
  check('AC13-back', '«Avsluta golvklart» → Delat pass with swap kept', (await p.locator('.share-pass').count()) === 1 && (await timeline(p)).includes('Flickis med flickiskudde'))
  await p.locator('.share-actions').getByRole('button', { name: 'Förrådslista' }).click(); await p.waitForTimeout(400)
  const f = await p.locator('.forradslista-sheet').count()
  await p.locator('.forradslista-sheet').getByRole('button', { name: 'Stäng' }).click(); await p.waitForTimeout(300)
  check('AC13-forrad', 'Förrådslista from Delat pass opens and closes', f === 1 && (await p.locator('.forradslista-sheet').count()) === 0 && (await p.locator('.share-pass').count()) === 1)

  // print (AC18)
  await p.locator('.share-actions').getByRole('button', { name: 'Skriv ut passet' }).click(); await p.waitForTimeout(800)
  const printText = await p.evaluate(() => [...document.querySelectorAll('.print-host')].map((e) => e.textContent).join(' ').replace(/\s+/g, ' '))
  check('AC18', 'print from Delat pass shows swapped drill and no Erfaren ledare in «Till vikarien»', (await p.evaluate(() => window.__printed ?? 0)) >= 1 && printText.includes('Flickis med flickiskudde') && !printText.includes('Rondat–flickis') && !printText.includes('Erfaren ledare'), printText.slice(0, 200))

  // Kör passet (AC14)
  await p.locator('.share-actions').getByRole('button', { name: 'Kör passet' }).click(); await p.waitForTimeout(600)
  const run = p.locator('.run-pass').first()
  await run.waitFor()
  let seen = []
  for (let i = 0; i < 30; i++) {
    const h = await txt(p, '.run-pass h1')
    const exp = await p.locator('.run-pass .run-experienced').count()
    seen.push(h + (exp ? ' [Erfaren]' : ''))
    if (/Rondat/.test(h)) break
    const nx = p.locator('.run-pass').getByRole('button', { name: /Nästa/ }).first()
    if (!(await nx.count()) || (await nx.isDisabled())) break
    await nx.click(); await p.waitForTimeout(250)
  }
  await shot(p, '04_kor_passet_efter_lattare')
  check('AC14-run', 'Kör passet shows swapped drills, never Rondat–flickis/Salto or «Erfaren ledare»', seen.some((s) => s.includes('Flickis med flickiskudde')) && !seen.some((s) => /Rondat|Salto från höjd|\[Erfaren\]/.test(s)), seen.join(' > ').slice(0, 300))
  await p.locator('.run-pass .run-exit').first().click(); await p.waitForTimeout(500)
  check('AC14-close', 'closing Kör passet → Delat pass with swap kept', (await p.locator('.share-pass').count()) === 1 && (await timeline(p)).includes('Flickis med flickiskudde'))
  check('AC11-storage2', 'localStorage still identical after Golvklart, print and Kör passet', before === (await ls(p)))

  // reload restores original (AC12, D1)
  await p.reload(); await p.locator('.share-pass').waitFor(); await p.waitForTimeout(500)
  check('AC12-reload', 'reload shows original with both Erfaren rows', (await blockRows(p)).length === 2 && (await timeline(p)).includes('Rondat–flickis'))

  // Till planeringen keeps own draft (AC11)
  await p.getByRole('button', { name: 'Lättare: Rondat–flickis' }).click(); await p.waitForTimeout(300)
  await p.locator('.share-actions').getByRole('button', { name: 'Till planeringen' }).click(); await p.waitForTimeout(800)
  check('AC11-home', '«Till planeringen» → own draft unchanged', (await draft(p)) === own)
  await p.context().close()
}

// 4. Spara på den här enheten after Lättare (AC15)
{
  const p = await page(); await fresh(p); await open(p, EXP)
  await p.getByRole('button', { name: 'Lättare: Rondat–flickis' }).click(); await p.waitForTimeout(300)
  await p.locator('.share-actions').getByRole('button', { name: 'Spara på den här enheten' }).click(); await p.waitForTimeout(500)
  await confirmReplace(p); await p.waitForTimeout(800)
  const d = await draft(p)
  const body = await txt(p, 'body')
  check('AC15', '«Spara på den här enheten» saves the swapped pass', !!d && d.includes('tech-flickis-kudde') && !d.includes('tech-rondat-flickis') && body.includes('Flickis med flickiskudde'), `draft has kudde=${d?.includes('tech-flickis-kudde')}`)
  await p.context().close()
}

// 5. Spara och kör after Lättare (AC16)
{
  const p = await page(); await fresh(p); await open(p, EXP)
  await p.getByRole('button', { name: 'Lättare: Salto från höjd' }).click(); await p.waitForTimeout(300)
  await p.locator('.share-actions').getByRole('button', { name: 'Spara och kör' }).click(); await p.waitForTimeout(500)
  await confirmReplace(p); await p.waitForTimeout(800)
  const d = await draft(p)
  const chips = await p.locator('.hall-board--floor .hall-chip').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent || '').join(' | '))
  check('AC16', '«Spara och kör» opens Golvklart with the swapped drill and saves it', !!d && d.includes('tech-falla-bakat-hojd') && !d.includes('tech-salto-fran-hojd') && (await p.locator('.hall-board--floor').count()) === 1 && /Falla bak/.test(chips), `floor=${await p.locator('.hall-board--floor').count()} chips=${chips.slice(0, 200)}`)
  await p.context().close()
}

// 6. Without swap, buttons as before (AC17)
{
  const p = await page(); await fresh(p); await open(p, EXP)
  const labels = (await p.locator('.share-actions button:visible').allInnerTexts()).map((x) => x.trim())
  check('AC17-buttons', 'Delat pass buttons unchanged', JSON.stringify(labels) === JSON.stringify(['Kör passet', 'Spara och kör', 'Spara på den här enheten', 'Skriv ut passet', 'Golvklart', 'Förrådslista', 'Till planeringen']), labels.join('|'))
  await p.locator('.share-actions').getByRole('button', { name: 'Kör passet' }).click(); await p.waitForTimeout(600)
  let seen = []
  for (let i = 0; i < 30; i++) {
    seen.push(await txt(p, '.run-pass h1'))
    const nx = p.locator('.run-pass').getByRole('button', { name: /Nästa/ }).first()
    if (!(await nx.count()) || (await nx.isDisabled())) break
    await nx.click(); await p.waitForTimeout(250)
  }
  check('AC17-run', 'without Lättare, Kör passet runs the original Rondat–flickis', seen.some((s) => s.includes('Rondat')), seen.join(' > ').slice(0, 300))
  await p.locator('.run-pass .run-exit').first().click(); await p.waitForTimeout(400)
  await p.locator('.share-actions').getByRole('button', { name: 'Spara på den här enheten' }).click(); await p.waitForTimeout(800)
  const d = await draft(p)
  check('AC17-save', 'without Lättare, save stores the original', !!d && d.includes('tech-rondat-flickis'), '')
  await p.context().close()
}

// 7. Old links (AC19)
for (const key of ['s44', 's45']) {
  const tok = OLD[key]?.token
  if (!tok) continue
  const p = await page(); await fresh(p)
  const before = errors.length
  await p.goto(BR + '#dela=' + tok); await p.reload(); await p.waitForTimeout(900)
  const ok = (await p.locator('.share-pass').count()) === 1
  const rows = await blockRows(p)
  check(`AC19-${key}`, `old link ${key} opens without error`, ok && errors.length === before, `block rows=${rows.join(' | ') || 'none'}`)
  await p.context().close()
}

// 8. Footer (AC22)
{
  const p = await page(); await fresh(p); await startMall(p, 'Nybörjare'); await p.waitForTimeout(500)
  check('AC22', 'footer «Träningsplaneraren · Slice 81»', (await txt(p, 'body')).includes('Träningsplaneraren · Slice 81'))
  await p.context().close()
}

check('console', 'no console/page errors', errors.length === 0, errors.join(' || '))
check('live', '0 requests to live project', live.length === 0, String(live.length))
await browser.close()
const pass = results.filter((r) => r.ok).length
console.log(`TOTAL PASS ${pass} FAIL ${results.length - pass}`)
writeFileSync(`${OUT}/../slice-81-smoke-results.json`, JSON.stringify({ when: new Date().toISOString(), results }, null, 2))
process.exitCode = pass === results.length ? 0 : 1
