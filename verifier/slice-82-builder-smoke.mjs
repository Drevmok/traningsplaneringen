// Slice 82 — Builder self-smoke: «Ny vecka» direkt på startsidan. Local preview only.
// S82_BR=<branch preview> [S82_MAIN=<main preview>] node verifier/slice-82-builder-smoke.mjs
import * as pwCore from './tools/pw-netlog.mjs'
import { startMall } from './tools/smoke-start.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BR = process.env.S82_BR ?? (() => { throw new Error('S82_BR saknas') })()
const MAIN = process.env.S82_MAIN
const OUT = process.env.S82_SHOTS ?? join(tmpdir(), 'slice-82-smoke')
mkdirSync(OUT, { recursive: true })
const DRAFT = 'gymnastics-planner-draft-v1'
const MALLAR = 'gymnastics-planner-templates-v1'
const results = []
const check = (id, name, ok, detail = '') => {
  results.push({ id, name, ok: Boolean(ok), detail: String(detail) })
  console.log((ok ? 'PASS' : 'FAIL') + ' [' + id + '] ' + name + (detail ? ' — ' + String(detail).slice(0, 700) : ''))
}
const browser = await pwCore.chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] })
const errors = []
async function page(vp = { width: 390, height: 844 }) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: vp.width < 1000 })
  await ctx.route(/supabase\.co/, (r) => r.abort())
  const p = await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push('pageerror ' + e.message))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  return p
}
async function home(p, ls = {}, base = BR) {
  await p.goto(base)
  await p.evaluate((data) => { localStorage.clear(); for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v) }, ls)
  await p.reload(); await p.locator('.home').waitFor(); await p.waitForTimeout(250)
}
const raw = (p, k = DRAFT) => p.evaluate((key) => localStorage.getItem(key), k)
const get = async (p, k = DRAFT) => JSON.parse((await raw(p, k)) || 'null')
const buttons = (p) => p.locator('.home-start button').evaluateAll((bs) => bs.map((b) => {
  const r = b.getBoundingClientRect()
  return { text: b.innerText.replace(/\s+/g, ' ').trim(), cls: b.className, h: Math.round(r.height), w: Math.round(r.width), color: getComputedStyle(b).color }
}))
const orderOk = (bs) => bs.length === 4 && bs[0].text.startsWith('Fortsätt passet') && bs[0].cls.includes('btn-primary') &&
  bs[1].text === 'Planera pass' && bs[1].cls.includes('btn-secondary') && bs[2].text === 'Ny vecka' &&
  bs[2].cls.includes('btn-text') && bs[3].text === 'Rensa passet'
const nw = (p) => p.locator('.home').getByRole('button', { name: 'Ny vecka från det här passet', exact: true })
const dialog = (p) => p.getByRole('dialog', { name: 'Ny vecka från det här passet?' })
const offer = (p) => p.locator('.builder').getByRole('button', { name: 'Gör Teknik ett steg svårare', exact: true })
const measure = (p) => p.evaluate(() => {
  const foot = document.querySelector('.home-foot-rows')?.getBoundingClientRect()
  const inner = [...document.querySelectorAll('.home, .home-pane, .home-entry-main')].map((e) => ({ cls: e.className, scroll: e.scrollHeight, client: e.clientHeight }))
  return { docHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight), viewport: innerHeight,
    horizontal: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    footerBottom: foot ? Math.round(foot.bottom) : null, inner }
})
const content = (s) => JSON.stringify({
  minutes: s.totalMinutes, hall: s.hallTemplateId,
  items: s.blocks.flatMap((b) => b.items.map((i) => [b.type, i.activityId, i.durationMinutes])),
  places: (s.hallPlacements ?? []).map((pl) => {
    const it = s.blocks.flatMap((b) => b.items).find((i) => i.id === pl.sessionItemId)
    return [it?.activityId, pl.x, pl.y]
  }),
})
async function attempt(id, fn) {
  try { await fn() } catch (e) { check(id, 'error', false, String(e.message).split('\n')[0]) }
}

let saved = null
await attempt('prep', async () => {
  const p = await page()
  await home(p)
  await startMall(p, 'Nybörjare')
  await p.waitForTimeout(1000)
  const d = await get(p)
  const tech = d.blocks.find((b) => b.type === 'techniques')
  if (tech?.items[0]) tech.items[0].activityId = 'tech-flickis-kudde'
  // Add a Teknik station with a harder variant so the Slice 63 offer is exercised.
  if (tech) tech.items.push({ id: 's82-harder', activityId: 'tech-flickis-kudde', durationMinutes: 5, note: '', order: tech.items.length })
  if (tech) d.totalMinutes += 5
  const placed = tech?.items[0]
  if (placed) d.hallPlacements = [{ sessionItemId: placed.id, x: 0.3, y: 0.4 }]
  saved = JSON.stringify(d)
  await p.context().close()
})

for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
  await attempt('layout-' + vp.width, async () => {
    const p = await page(vp)
    await home(p)
    const none = await buttons(p)
    if (vp.width === 390) check('AC1', 'no draft: only «Planera pass», no «Ny vecka»', none.length === 1 && none[0].text === 'Planera pass' && none[0].cls.includes('btn-primary'), JSON.stringify(none))
    await home(p, { [DRAFT]: saved })
    const bs = await buttons(p)
    const m = await measure(p)
    const color = await p.locator('.home-start').evaluate((e) => getComputedStyle(e).color)
    check(vp.width === 390 ? 'AC2' : 'AC5-' + vp.width, vp.width + '×' + vp.height + ': order, emphasis, color and height with draft',
      orderOk(bs) && bs[2].h >= 44 && bs[2].color === color && bs[2].color !== bs[3].color, JSON.stringify(bs))
    await p.screenshot({ path: join(OUT, 'slice82_home_draft_' + vp.width + '.png'), fullPage: true })
    if (vp.width === 390) {
      let main = null
      if (MAIN) { const mp = await page(vp); await home(mp, { [DRAFT]: saved }, MAIN); main = await measure(mp); await mp.context().close() }
      check('AC4-fit', '390×844 with draft: start page fits without scrolling', m.docHeight <= 844 && m.footerBottom <= 844 && m.inner.every((e) => e.scroll <= e.client + 1 || !['home', 'home-entry'].includes(e.cls)), JSON.stringify({ branch: m, main }))
    }
    check('AC4-horizontal-' + vp.width, vp.width + '×' + vp.height + ': no horizontal scroll', m.horizontal <= 0, JSON.stringify(m))
    if (vp.width === 390) {
      const empty = JSON.parse(saved)
      empty.blocks = empty.blocks.map((b) => ({ ...b, items: [] }))
      empty.hallPlacements = []
      await home(p, { [DRAFT]: JSON.stringify(empty) })
      const eb = await buttons(p)
      check('AC3', 'empty draft: no «Ny vecka»', eb.length === 3 && !eb.some((b) => b.text === 'Ny vecka'), JSON.stringify(eb.map((b) => b.text)))
    }
    await p.context().close()
  })
}

await attempt('flow', async () => {
  const p = await page()
  await home(p, { [DRAFT]: saved })
  const before = await raw(p)
  const original = JSON.parse(before)
  await nw(p).click()
  await dialog(p).waitFor()
  const dt = await dialog(p).innerText()
  const expected = 'Förra passet sparas som mall om det inte redan finns. Du jobbar i en kopia och kan byta stationer. Utkastet här ersätts av kopian.'
  const dbs = await dialog(p).getByRole('button').allInnerTexts()
  // Template button text is read from the same dialog opened later in Passbyggaren.
  check('AC6', 'dialog shows the same title, text and «Skapa kopia»', dt.includes('Ny vecka från det här passet?') && dt.includes(expected) && dbs.includes('Skapa kopia'), JSON.stringify(dbs))

  await dialog(p).getByRole('button').first().click()
  await dialog(p).waitFor({ state: 'hidden' })
  check('AC7-cancel', 'cancel (' + dbs[0] + ') leaves start page and draft unchanged', (await p.locator('.home').count()) === 1 && (await raw(p)) === before && !(await raw(p, MALLAR)))
  await nw(p).click(); await dialog(p).waitFor()
  await dialog(p).click({ position: { x: 5, y: 5 } })
  await dialog(p).waitFor({ state: 'hidden' })
  check('AC7-backdrop', 'backdrop click leaves start page and draft unchanged', (await p.locator('.home').count()) === 1 && (await raw(p)) === before && !(await raw(p, MALLAR)))

  await nw(p).click()
  await dialog(p).getByRole('button', { name: 'Skapa kopia', exact: true }).click()
  await p.locator('.builder').waitFor(); await p.waitForTimeout(500)
  const copy = await get(p)
  const title = await p.getByRole('textbox', { name: 'Passets titel' }).inputValue()
  check('AC8', '«Skapa kopia» opens Passbyggaren with the copy; exercises, minutes, hall and placements kept',
    title.startsWith('Ny vecka — ') && copy.id !== original.id && copy.title === title && content(copy) === content(original),
    JSON.stringify({ title, same: content(copy) === content(original) }))
  check('AC11', 'two taps from start page to the copy', title.startsWith('Ny vecka — '))
  const templates = (await get(p, MALLAR)) ?? []
  check('AC9', 'previous pass saved once in «Mina mallar»', templates.length === 1 && templates[0].title === original.title, JSON.stringify(templates.map((t) => t.title)))
  check('AC10', 'Slice 63 offer shown on the copy', await offer(p).isVisible())
  await p.screenshot({ path: join(OUT, 'slice82_builder_copy_390.png') })
  check('AC17', 'footer «Träningsplaneraren · Slice 82»', (await p.locator('body').innerText()).includes('Träningsplaneraren · Slice 82'))

  await p.reload(); await p.locator('.home').waitFor(); await p.waitForTimeout(300)
  const cont = (await buttons(p))[0]?.text ?? ''
  check('AC12', 'reload: «Fortsätt passet» shows the copy title', cont.includes(copy.title), cont)

  await nw(p).click()
  await dialog(p).getByRole('button', { name: 'Skapa kopia', exact: true }).click()
  await p.locator('.builder').waitFor(); await p.waitForTimeout(500)
  const templates2 = (await get(p, MALLAR)) ?? []
  check('AC9-repeat', 'second «Ny vecka» adds no duplicate template', templates2.length === 1, JSON.stringify(templates2.map((t) => t.title)))

  const beforeBuilder = await get(p)
  const direct = p.locator('.builder').getByRole('button', { name: 'Ny vecka från det här passet', exact: true })
  if (await direct.isVisible()) await direct.click()
  else {
    await p.getByRole('button', { name: 'Fler saker med passet' }).click()
    const menuItem = p.locator('.more-menu-panel').getByRole('button', { name: /Ny vecka/ })
    await menuItem.click()
  }
  await dialog(p).waitFor()
  const builderDialog = await dialog(p).innerText()
  await dialog(p).getByRole('button', { name: 'Skapa kopia', exact: true }).click()
  await p.waitForTimeout(500)
  const afterBuilder = await get(p)
  check('AC14', 'Passbyggaren «Ny vecka»: same dialog, new copy and Slice 63 offer', builderDialog === dt && afterBuilder.id !== beforeBuilder.id && afterBuilder.title.startsWith('Ny vecka') && await offer(p).isVisible())

  const empty = JSON.parse(saved)
  empty.blocks = empty.blocks.map((b) => ({ ...b, items: [] })); empty.hallPlacements = []
  await home(p, { [DRAFT]: JSON.stringify(empty) })
  await p.getByRole('button', { name: /^Fortsätt passet/ }).click(); await p.locator('.builder').waitFor()
  check('AC14-empty', 'Passbyggaren «Ny vecka» disabled for an empty pass', await p.locator('.builder').getByRole('button', { name: 'Ny vecka från det här passet', exact: true, includeHidden: true }).isDisabled())
  await p.context().close()
})

await attempt('existing', async () => {
  const p = await page()
  for (const withDraft of [false, true]) {
    await home(p, withDraft ? { [DRAFT]: saved } : {})
    await p.getByRole('button', { name: 'Planera pass', exact: true }).click()
    const open = await p.locator('.home-wizard-sheet').waitFor().then(() => true, () => false)
    if (!open) throw new Error('Planera pass did not open')
  }
  await home(p, { [DRAFT]: saved })
  await p.getByRole('button', { name: /^Fortsätt passet/ }).click(); await p.locator('.builder').waitFor()
  const continued = await p.getByRole('textbox', { name: 'Passets titel' }).inputValue()
  await home(p, { [DRAFT]: saved })
  await p.getByRole('button', { name: 'Rensa passet', exact: true }).click()
  await p.getByRole('dialog', { name: 'Rensa passet?' }).getByRole('button', { name: 'Rensa', exact: true }).click()
  await p.waitForTimeout(300)
  const after = await buttons(p)
  check('AC13', 'existing «Fortsätt passet», «Planera pass» and «Rensa passet» still work',
    continued === JSON.parse(saved).title && (await raw(p)) === null && after.length === 1 && after[0].text === 'Planera pass')
  await p.context().close()
})

check('console', 'no console/page errors', errors.length === 0, errors.join(' || '))
await browser.close()
const pass = results.filter((r) => r.ok).length
writeFileSync(join(OUT, 'slice-82-smoke-results.json'), JSON.stringify({ when: new Date().toISOString(), results }, null, 2))
console.log('TOTAL PASS ' + pass + ' FAIL ' + (results.length - pass))
process.exitCode = pass === results.length ? 0 : 1
