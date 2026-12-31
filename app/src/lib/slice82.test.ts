import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { UI } from '../data/blockMeta.ts'
import { seedTemplates } from '../data/seedTemplates.ts'
import { Home } from '../components/Home.tsx'
import type { Session } from '../types.ts'
import { cloneTemplate, createBlankSession, loadDraft, saveDraft } from './session.ts'
import { loadSavedTemplates, startNewWeek } from './savedTemplates.ts'

class MemoryStorage implements Storage {
  private data = new Map<string, string>()
  get length() { return this.data.size }
  clear() { this.data.clear() }
  getItem(key: string) { return this.data.get(key) ?? null }
  key(index: number) { return [...this.data.keys()][index] ?? null }
  removeItem(key: string) { this.data.delete(key) }
  setItem(key: string, value: string) { this.data.set(key, String(value)) }
}

function filled(): Session {
  const first = seedTemplates[0]
  assert.ok(first)
  return cloneTemplate(first)
}

describe('Slice 82 — Ny vecka på startsidan', () => {
  let original: PropertyDescriptor | undefined
  beforeEach(() => {
    original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', { value: new MemoryStorage(), configurable: true, writable: true })
  })
  afterEach(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })

  const noop = () => {}
  function startButtons() {
    const html = renderToStaticMarkup(
      createElement(Home, { onContinue: noop, onPlan: noop, onReceive: noop, onNewWeek: noop, foot: null }),
    )
    const start = html.slice(html.indexOf('<div class="home-start">'), html.indexOf('<div class="home-entry-foot">'))
    return [...start.matchAll(/<button[^>]*class="([^"]*)"[^>]*>(.*?)<\/button>/g)].map((m) => ({
      cls: m[1] ?? '',
      text: (m[2] ?? '').replace(/<[^>]+>/g, ''),
    }))
  }

  it('Utan utkast: bara Planera pass, ingen Ny vecka', () => {
    const b = startButtons()
    assert.equal(b.length, 1)
    assert.equal(b[0]?.text, UI.homeWizardPrimary)
    assert.equal(b.some((x) => x.text === UI.newWeek), false)
  })

  it('med utkast med övningar: Fortsätt passet, Planera pass, Ny vecka, Rensa passet', () => {
    saveDraft(filled())
    const b = startButtons()
    assert.equal(b.length, 4)
    assert.ok(b[0]?.text.startsWith(UI.continuePass))
    assert.match(b[0]?.cls ?? '', /\bbtn-primary\b/)
    assert.equal(b[1]?.text, UI.homeWizardPrimary)
    assert.match(b[1]?.cls ?? '', /\bbtn-secondary\b/)
    assert.equal(b[2]?.text, UI.newWeek)
    assert.equal(b[2]?.cls, 'btn-text home-new-week')
    assert.equal(b[3]?.text, UI.clearPass)
  })

  it('tomt utkast visar ingen Ny vecka', () => {
    const empty = createBlankSession()
    saveDraft({ ...empty, blocks: empty.blocks.map((b) => ({ ...b, items: [] })) })
    const texts = startButtons().map((x) => x.text)
    assert.equal(texts.includes(UI.newWeek), false)
    assert.ok(texts.includes(UI.clearPass))
  })

  it('startNewWeek ger en kopia med ny titel och nya id och sparar originalet som mall bara en gång', () => {
    saveDraft(filled())
    const before = loadDraft()
    assert.ok(before)
    const first = startNewWeek(before)
    assert.equal(first.archived, true)
    assert.equal(first.session.title, `Ny vecka — ${before.title}`)
    assert.notEqual(first.session.id, before.id)
    const oldIds = new Set(before.blocks.flatMap((b) => [b.id, ...b.items.map((i) => i.id)]))
    assert.equal(first.session.blocks.flatMap((b) => [b.id, ...b.items.map((i) => i.id)]).some((id) => oldIds.has(id)), false)
    assert.equal(loadSavedTemplates().length, 1)
    saveDraft(first.session)
    const second = startNewWeek(first.session)
    assert.equal(second.archived, false)
    assert.equal(loadSavedTemplates().length, 1)
  })
})
