import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

const PLUGIN = 'pzero-progress'
const PROGRESS = 'mcp__pzero-progress__progress'
const BAND = { component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 100 } as never } as const
const pane = { title: '', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} } as const

// `auto` picks French as it picks Russian or Hebrew: from Claude Code's `language`
// setting first, then from the process locale.
async function session($: Engine, on: On, settings: Record<string, unknown>, locale: string) {
  mock.clock(on, { now: Date.parse('2026-10-10T02:00:00Z') })
  mock.env(on, { LANG: locale })
  on('settings.read', async () => ({ value: settings }) as never)
  on('session.start', async () => ({ cwd: '/repo' }) as never)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ source: 'startup', cwd: '/repo', surface: 'terminal', isInteractive: true } as never)
}

const cases: readonly (readonly [name: string, settings: Record<string, unknown>, locale: string])[] = [
  ['the language setting', { language: 'français' }, 'en_US.UTF-8'],
  ['the system locale', {}, 'fr_FR.UTF-8'],
]

for (const [name, settings, locale] of cases) {
  test(`locale: French from ${name}`, async ($, on) => {
    await session($, on, settings, locale)
    const reported = await $.tool.call({
      tool: PROGRESS,
      title: 'Livrer',
      phase: 'delegate',
      total: 4,
      done: 1,
      tasks: [{ title: 'Renommer', tier: 'light' }],
    } as never)
    expect(reported).toMatchObject({ result: 'ok: Tâches 1/4' })

    const band = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', ...BAND })
    expect(await band.find({ type: 'Text', text: /^Tâches 1\/4$/ })).toBeDefined()
    await band.unmount()

    // The planned Light task reads in French, on Sonnet at medium effort.
    const ui = await $.ui.mount({ plugin: PLUGIN, surface: 'terminal', component: 'Pane', requestId: 'pzero-agents', props: pane })
    expect(await ui.find({ text: /Prévus · 1/ })).toBeDefined()
    expect(await ui.find({ text: /léger · Sonnet · moyen/ })).toBeDefined()
  })
}

test('locale: English stays the default', async ($, on) => {
  await session($, on, {}, 'en_US.UTF-8')
  expect(await $.tool.call({ tool: PROGRESS, title: 'Ship', phase: 'delegate', total: 2 } as never)).toMatchObject({ result: 'ok: Tasks 0/2' })
})
