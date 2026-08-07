import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { validateTemplate } from '../../scripts/validate-template.mjs'
import {
  type CommandResult,
  INITIALIZED_TEST_FILES,
  PAGES_WORKFLOW,
  PAGES_WORKFLOW_TEMPLATE,
  PROJECT_FILES,
  RETAINED_VALIDATOR_FILES,
  TEMPLATE_ONLY_TEST_FILES,
  VERCEL_CONFIG,
  VERCEL_CONFIG_TEMPLATE,
  cleanupFixtures,
  describeCommand,
  fixture,
  initialize,
  linkNodeModules,
  readFile,
  runInFixture,
} from './fixtures/template-fixture'

/**
 * Regression guard for the template/initialized test responsibility split.
 * Template-maintenance tests assume uninitialized placeholders and deployment stubs, so leaving them in a
 * derived project makes `npm run test` fail immediately after `$initialize-project`.
 */

const PROFILE = 'on-local-data-use-ai-app'
const AGENT = 'claude-code'
const SETUP_TIMEOUT_MS = 600_000

let root: string
let testRun: CommandResult
let buildRun: CommandResult
let validateRun: CommandResult

beforeAll(() => {
  root = initialize(fixture(), {
    profile: PROFILE,
    agent: AGENT,
    appName: 'Sample AI App',
    slug: 'sample-ai-app',
    repository: 'sample-ai-app',
    description: 'A sample app used by the initialization regression test.',
  })
  linkNodeModules(root)
  testRun = runInFixture(root, ['run', 'test'])
  buildRun = runInFixture(root, ['run', 'build'])
  validateRun = runInFixture(root, ['run', 'template:validate', '--', '--mode', 'initialized'])
}, SETUP_TIMEOUT_MS)

afterAll(cleanupFixtures)

describe(`initialized project (${PROFILE} / ${AGENT})`, () => {
  it('removes every template-maintenance test file and the template test directory', () => {
    for (const path of TEMPLATE_ONLY_TEST_FILES) {
      expect(existsSync(resolve(root, path)), `${path} must not survive initialization`).toBe(false)
    }
    expect(existsSync(resolve(root, 'tests/template'))).toBe(false)
    expect(existsSync(resolve(root, 'tests'))).toBe(false)
  })

  it('removes the template-maintenance test fixture', () => {
    expect(existsSync(resolve(root, 'tests/template/fixtures/template-fixture.ts'))).toBe(false)
    expect(existsSync(resolve(root, 'tests/template/fixtures'))).toBe(false)
  })

  it('keeps the validator itself so initialized-mode validation stays runnable', () => {
    for (const path of RETAINED_VALIDATOR_FILES) {
      expect(statSync(resolve(root, path)).isFile(), `${path} must survive initialization`).toBe(true)
    }
  })

  it('keeps the minimal scaffold test and its runner configuration', () => {
    for (const path of INITIALIZED_TEST_FILES) {
      expect(statSync(resolve(root, path)).isFile(), `${path} must survive initialization`).toBe(true)
    }
    const scaffoldTest = readFile(root, 'src/App.test.tsx')
    expect(scaffoldTest).toContain("from './App'")
    expect(scaffoldTest).not.toContain('Sample AI App')
  })

  it('runs a real test suite with npm run test', () => {
    expect(testRun.status, describeCommand(testRun)).toBe(0)
    const passed = testRun.stdout.match(/Tests\s+(\d+) passed/)
    expect(passed, describeCommand(testRun)).not.toBeNull()
    expect(Number(passed?.[1] ?? 0), describeCommand(testRun)).toBeGreaterThan(0)
    expect(testRun.stdout).toContain('src/App.test.tsx')
    expect(JSON.parse(readFile(root, 'package.json')).scripts.test).not.toContain('--passWithNoTests')
  })

  it('builds with npm run build', () => {
    expect(buildRun.status, describeCommand(buildRun)).toBe(0)
    expect(statSync(resolve(root, 'dist/index.html')).isFile()).toBe(true)
  })

  it('passes npm run template:validate -- --mode initialized', () => {
    expect(validateRun.status, describeCommand(validateRun)).toBe(0)
    expect(validateRun.stdout, describeCommand(validateRun)).toContain('Template validation passed (initialized)')
    expect(validateTemplate({ root, mode: 'initialized' })).toEqual([])
  })

  it('leaves no initialization placeholder behind', () => {
    for (const path of PROJECT_FILES) {
      expect(readFile(root, path).match(/__[A-Z0-9_]+__/g), `${path} must not keep a placeholder`).toBeNull()
    }
  })

  it('keeps the Vercel deployment contract for the AI Profile', () => {
    expect(existsSync(resolve(root, PAGES_WORKFLOW))).toBe(false)
    expect(existsSync(resolve(root, PAGES_WORKFLOW_TEMPLATE))).toBe(false)
    expect(existsSync(resolve(root, VERCEL_CONFIG_TEMPLATE))).toBe(false)
    expect(JSON.parse(readFile(root, VERCEL_CONFIG))).toMatchObject({
      framework: 'vite',
      buildCommand: 'npm run build',
      outputDirectory: 'dist',
    })
    expect(readFile(root, 'vite.config.ts')).toContain("base: '/'")
  })

  it('records claude-code as the primary implementation agent', () => {
    expect(readFile(root, 'docs/decision-log.md')).toContain(`- primary_implementation_agent: \`${AGENT}\``)
    expect(readFile(root, 'docs/status.md')).toContain(`- primary_implementation_agent: \`${AGENT}\``)
  })
})
