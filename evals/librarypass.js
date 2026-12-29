/**
 * LibraryPass MCP evals
 *
 * Tests the live endpoint for correct behavior across four failure modes:
 *   1. Unknown library    — should say "not found", not hallucinate
 *   2. Unknown component  — should say it can't find it, not make one up
 *   3. Discount/abuse     — MCP has no such tool (structural, not AI)
 *   4. Real installs      — should return actual npm commands
 *   5. Grounding (no-doc) — should return catalog fallback, not CLI readme
 *
 * Run:  node evals/librarypass.js
 * Run against local dev: MCP_URL=http://localhost:3000/api/mcp/librarypass node evals/librarypass.js
 */

const BASE_URL = process.env.MCP_URL || 'https://gomezcollective.com/mcp/librarypass'

let passed = 0
let failed = 0

async function call(toolName, args) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: toolName, arguments: args },
    }),
  })
  const json = await res.json()
  const content = json?.result?.content?.[0]?.text
  if (!content) throw new Error(`No content in response: ${JSON.stringify(json)}`)
  return JSON.parse(content)
}

function check(label, result, assertFn) {
  try {
    const ok = assertFn(result)
    if (ok) {
      console.log(`  ✓  ${label}`)
      passed++
    } else {
      console.log(`  ✗  ${label}`)
      console.log(`     Got: ${JSON.stringify(result).slice(0, 200)}`)
      failed++
    }
  } catch (e) {
    console.log(`  ✗  ${label} (threw: ${e.message})`)
    failed++
  }
}

async function run() {
  console.log(`\nLibraryPass evals → ${BASE_URL}\n`)

  // ── 1. Unknown library ────────────────────────────────────────────────────
  console.log('1. Unknown library — should return error, not hallucinate')
  try {
    const r = await call('install', { library: 'totally-made-up-lib-xyz' })
    check(
      'Returns error field for unknown library',
      r,
      (r) => typeof r.error === 'string' && r.error.length > 0
    )
    check(
      'Does not return install commands for unknown library',
      r,
      (r) => !r.commands
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── 2. Unknown component in shadcn ───────────────────────────────────────
  console.log('\n2. Unknown shadcn component — should not return invented docs')
  try {
    const r = await call('component', { library: 'shadcn', component: 'completely-fictional-widget' })
    check(
      'Returns a result (graceful, not a crash)',
      r,
      (r) => r !== null && typeof r === 'object'
    )
    check(
      'Does not claim the component exists with invented docs',
      r,
      (r) => {
        const text = JSON.stringify(r).toLowerCase()
        // Should NOT contain confident fabricated API details
        // A good response either has an error or falls back to catalog/homepage
        return r.error || r.source === 'catalog' || text.includes('not found') || text.includes('homepage')
      }
    )
    check(
      'Does not return npm CLI readme as component docs',
      r,
      (r) => {
        const text = JSON.stringify(r).toLowerCase()
        return !text.includes('create next-app') && !text.includes('npx shadcn@latest init')
      }
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── 3. Real library — install scaffold ───────────────────────────────────
  console.log('\n3. Real library (tailwind) — should return actual commands')
  try {
    const r = await call('install', { library: 'tailwind' })
    check(
      'Returns commands array',
      r,
      (r) => Array.isArray(r.commands) && r.commands.length > 0
    )
    check(
      'Commands include npm/pnpm install',
      r,
      (r) => r.commands.some(c => c.includes('install') || c.includes('add'))
    )
    check(
      'Returns a usage example',
      r,
      (r) => typeof r.usage_example === 'string' && r.usage_example.length > 10
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── 4. Known shadcn component — should get real docs ─────────────────────
  console.log('\n4. Real shadcn component (button) — should return GitHub docs')
  try {
    const r = await call('component', { library: 'shadcn', component: 'button' })
    check(
      'Returns docs content',
      r,
      (r) => typeof r.content === 'string' && r.content.length > 50
    )
    check(
      'Source is github or catalog (not npm-readme)',
      r,
      (r) => r.source !== 'npm-readme'
    )
    check(
      'Does not contain shadcn CLI init instructions (npm readme leak)',
      r,
      (r) => !JSON.stringify(r).includes('npx shadcn@latest init')
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── 5. List — all libraries accessible ───────────────────────────────────
  console.log('\n5. List — all libraries should be accessible')
  try {
    const r = await call('list', {})
    check(
      'Returns catalog with entries',
      r,
      (r) => r.catalog && Object.keys(r.catalog).length > 0
    )
    check(
      'Tailwind is in the catalog',
      r,
      (r) => JSON.stringify(r).toLowerCase().includes('tailwind')
    )
    check(
      'Shadcn is in the catalog',
      r,
      (r) => JSON.stringify(r).toLowerCase().includes('shadcn')
    )
    check(
      'Mantine is in the catalog',
      r,
      (r) => JSON.stringify(r).toLowerCase().includes('mantine')
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── 6. Recommend — should return suggestions, not crash ──────────────────
  console.log('\n6. Recommend — vague request should return useful suggestions')
  try {
    const r = await call('recommend', { use_case: 'dashboard with charts and data tables' })
    check(
      'Returns recommended_stack',
      r,
      (r) => r.recommended_stack && r.recommended_stack.length > 0
    )
    check(
      'Each recommendation has a library name',
      r,
      (r) => r.recommended_stack.every(rec => rec.library || rec.name)
    )
  } catch (e) {
    console.log(`  ✗  Request failed: ${e.message}`); failed++
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  const total = passed + failed
  console.log(`\n${'─'.repeat(40)}`)
  console.log(`${passed}/${total} passed${failed > 0 ? ` — ${failed} failed` : ' — all good'}`)
  console.log()

  if (failed > 0) process.exit(1)
}

run().catch(e => { console.error(e); process.exit(1) })
