import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

/** Template-maintenance-only fixture. `$initialize-project` deletes this file; derived projects never run it. */

export const REPO_ROOT = resolve(import.meta.dirname, '../../..')

export const PAGES_WORKFLOW = '.github/workflows/deploy-pages.yml'
export const PAGES_WORKFLOW_TEMPLATE = '.github/workflow-templates/deploy-pages.yml.template'
export const VERCEL_CONFIG = 'vercel.json'
export const VERCEL_CONFIG_TEMPLATE = 'deploy-templates/vercel.json.template'

export const PROJECT_FILES = ['README.md', 'index.html', 'src/App.tsx', 'docs/decision-log.md', 'docs/status.md']

/**
 * Template-maintenance-only test assets. `$initialize-project` removes exactly these paths and nothing else.
 * Keep this list identical to `TEMPLATE_ONLY_TEST_FILES` in `scripts/validate-template.mjs`.
 */
export const TEMPLATE_ONLY_TEST_FILES = [
  'tests/template/initialize-project.test.ts',
  'tests/template/validate-template.test.ts',
  'tests/template/app-shell-placeholders.test.tsx',
  'tests/template/fixtures/template-fixture.ts',
]

/** Removed only when already empty, so app-specific tests added later under `tests/` survive initialization. */
export const TEMPLATE_ONLY_TEST_DIRECTORIES = ['tests/template/fixtures', 'tests/template', 'tests']

/** Test assets an initialized project keeps, so `npm run test` still runs a real test. */
export const INITIALIZED_TEST_FILES = ['src/App.test.tsx', 'src/test/setup.ts', 'vitest.config.ts']

/** Validator sources an initialized project keeps, so `--mode initialized` stays runnable. */
export const RETAINED_VALIDATOR_FILES = ['scripts/validate-template.mjs', 'scripts/validate-template.d.ts']

/** Shared caches that must not be reused across roots when a fixture borrows the repository's `node_modules`. */
const UNSHARED_NODE_MODULES_ENTRIES = new Set(['.tmp', '.cache', '.vite', '.vitest'])

const fixtures: string[] = []

/** Built at runtime so template-maintenance tests never contain a literal placeholder token. */
export const token = (name: string) => `__${name}__`

export type Initialization = {
  profile: string
  agent: string
  statusProfile?: string
  statusAgent?: string
  appName?: string
  slug?: string
  description?: string
  owner?: string
  repository?: string
}

export function fixture() {
  const root = mkdtempSync(resolve(tmpdir(), 'template-validation-'))
  fixtures.push(root)
  cpSync(REPO_ROOT, root, {
    recursive: true,
    filter: (source) => !['.git', 'node_modules', 'dist', 'coverage'].includes(source.split('/').pop() ?? ''),
  })
  return root
}

export function cleanupFixtures() {
  for (const root of fixtures.splice(0)) rmSync(root, { recursive: true, force: true })
}

export function readFile(root: string, path: string) {
  return readFileSync(resolve(root, path), 'utf8')
}

export function edit(root: string, path: string, update: (content: string) => string) {
  writeFileSync(resolve(root, path), update(readFile(root, path)))
}

export function setField(content: string, key: string, value: string) {
  return content.replace(new RegExp(`^- ${key}: .+$`, 'm'), `- ${key}: \`${value}\``)
}

/**
 * Removes the template-maintenance test assets exactly as `$initialize-project` does.
 * Only the explicit paths above are deleted; directories are removed only when empty.
 */
export function removeTemplateOnlyTests(root: string) {
  for (const path of TEMPLATE_ONLY_TEST_FILES) {
    const absolute = resolve(root, path)
    if (existsSync(absolute)) unlinkSync(absolute)
  }
  for (const path of TEMPLATE_ONLY_TEST_DIRECTORIES) {
    const absolute = resolve(root, path)
    if (!existsSync(absolute)) continue
    if (readdirSync(absolute).length) continue
    rmdirSync(absolute)
  }
}

/** Reproduces the mechanical mutations `$initialize-project` performs, so the validator sees a realistic state. */
export function initialize(root: string, options: Initialization) {
  const appName = options.appName ?? 'Sample App'
  const slug = options.slug ?? 'sample-app'
  const description = options.description ?? 'A sample app used by the validator tests.'
  const owner = options.owner ?? 'example-owner'
  const repository = options.repository ?? slug

  const replacements: Array<[string, string]> = [
    [token('APP_NAME'), appName],
    [token('APP_SLUG'), slug],
    [token('APP_DESCRIPTION'), description],
    [token('REPOSITORY_NAME'), repository],
    [token('GITHUB_OWNER'), owner],
  ]
  for (const path of PROJECT_FILES) {
    edit(root, path, (content) => replacements.reduce((text, [from, to]) => text.replaceAll(from, to), content))
  }

  edit(root, 'package.json', (content) => {
    const pkg = JSON.parse(content)
    pkg.name = slug
    return `${JSON.stringify(pkg, null, 2)}\n`
  })

  edit(root, 'docs/decision-log.md', (content) => {
    let next = setField(content, 'selected_profile', options.profile)
    next = setField(next, 'primary_implementation_agent', options.agent)
    next = setField(next, 'initialized_at', '2026-08-04T09:00:00+09:00')
    next = setField(next, 'deadline_at', '2026-08-05T09:00:00+09:00')
    next = setField(next, 'deadline_derivation', 'default')
    return setField(next, 'slug_derivation', 'repository_name')
  })

  edit(root, 'docs/status.md', (content) => {
    let next = setField(content, 'initialization_status', 'INITIALIZED_AWAITING_MVP_SPEC')
    next = setField(next, 'selected_profile', options.statusProfile ?? options.profile)
    next = setField(next, 'primary_implementation_agent', options.statusAgent ?? options.agent)
    next = setField(next, 'initialized_at', '2026-08-04T09:00:00+09:00')
    return setField(next, 'deadline_at', '2026-08-05T09:00:00+09:00')
  })

  if (options.profile === 'on-local-data-use-ai-app') {
    cpSync(resolve(root, VERCEL_CONFIG_TEMPLATE), resolve(root, VERCEL_CONFIG))
  } else {
    mkdirSync(resolve(root, '.github/workflows'), { recursive: true })
    cpSync(resolve(root, PAGES_WORKFLOW_TEMPLATE), resolve(root, PAGES_WORKFLOW))
    edit(root, 'vite.config.ts', (content) => content.replace("base: '/'", `base: '/${repository}/'`))
  }

  unlinkSync(resolve(root, PAGES_WORKFLOW_TEMPLATE))
  rmSync(resolve(root, 'deploy-templates'), { recursive: true, force: true })
  removeTemplateOnlyTests(root)
  return root
}

/**
 * Makes the repository's installed packages resolvable from a fixture without copying or reinstalling them.
 * Each top-level entry is linked individually so the fixture keeps its own build and test caches.
 */
export function linkNodeModules(root: string) {
  const source = resolve(REPO_ROOT, 'node_modules')
  const target = resolve(root, 'node_modules')
  mkdirSync(target, { recursive: true })
  for (const entry of readdirSync(source)) {
    if (UNSHARED_NODE_MODULES_ENTRIES.has(entry)) continue
    symlinkSync(resolve(source, entry), resolve(target, entry))
  }
  return target
}

export type CommandResult = {
  command: string
  status: number | null
  stdout: string
  stderr: string
}

/** Runs an npm script inside a fixture, capturing stdout and stderr so failures stay diagnosable. */
export function runInFixture(root: string, args: string[]): CommandResult {
  const env: NodeJS.ProcessEnv = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (!key.startsWith('VITEST')) env[key] = value
  }
  // Plain output keeps both the assertions and the failure reports readable.
  env.NO_COLOR = '1'
  env.FORCE_COLOR = '0'
  const result = spawnSync('npm', args, { cwd: root, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 })
  if (result.error) throw result.error
  return {
    command: `npm ${args.join(' ')}`,
    status: result.status,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  }
}

/** Renders a command result for assertion messages, so a failing gate shows its own output. */
export function describeCommand(result: CommandResult) {
  return [
    `${result.command} exited with ${result.status}`,
    '--- stdout ---',
    result.stdout,
    '--- stderr ---',
    result.stderr,
  ].join('\n')
}
