import { cpSync, existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { validateTemplate } from '../../scripts/validate-template.mjs'
import {
  PAGES_WORKFLOW,
  PAGES_WORKFLOW_TEMPLATE,
  TEMPLATE_ONLY_TEST_FILES,
  VERCEL_CONFIG,
  VERCEL_CONFIG_TEMPLATE,
  cleanupFixtures,
  edit,
  fixture,
  initialize,
  readFile,
  setField,
  token,
} from './fixtures/template-fixture'

afterEach(cleanupFixtures)

describe('template validator: template mode', () => {
  it('accepts the repository in template mode', () => {
    expect(validateTemplate({ root: fixture(), mode: 'template' })).toEqual([])
  })

  it('rejects an unknown mode', () => {
    expect(validateTemplate({ root: fixture(), mode: 'future' })).toContain('Unknown mode: future')
  })

  it('rejects an active Pages workflow in template mode', () => {
    const root = fixture()
    mkdirSync(resolve(root, '.github/workflows'), { recursive: true })
    writeFileSync(resolve(root, PAGES_WORKFLOW), 'name: deploy\n')
    expect(validateTemplate({ root, mode: 'template' })).toContain('Template mode forbids an active Pages workflow')
  })

  it('rejects an active Vercel configuration in template mode', () => {
    const root = fixture()
    cpSync(resolve(root, VERCEL_CONFIG_TEMPLATE), resolve(root, VERCEL_CONFIG))
    expect(validateTemplate({ root, mode: 'template' })).toContain('Template mode forbids an active Vercel configuration')
  })

  it('rejects a missing Pages workflow template', () => {
    const root = fixture()
    unlinkSync(resolve(root, PAGES_WORKFLOW_TEMPLATE))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain(`Template mode requires the deployment template: ${PAGES_WORKFLOW_TEMPLATE}`)
  })

  it('rejects a missing Vercel configuration template', () => {
    const root = fixture()
    unlinkSync(resolve(root, VERCEL_CONFIG_TEMPLATE))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain(`Template mode requires the deployment template: ${VERCEL_CONFIG_TEMPLATE}`)
  })

  it('rejects an invalid placeholder in a project-facing file', () => {
    const root = fixture()
    const invalidToken = ['__PRODUCT', 'KIND__'].join('_')
    writeFileSync(resolve(root, 'src/App.tsx'), `export default function App() { return <main>${invalidToken}</main> }\n`)
    expect(validateTemplate({ root, mode: 'template' }).some((error) => error.includes(invalidToken))).toBe(true)
  })

  it('requires every allowed placeholder to remain in README in template mode', () => {
    const root = fixture()
    edit(root, 'README.md', (content) => content.replaceAll(token('APP_SLUG'), 'sample-app'))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain(`Required placeholder ${token('APP_SLUG')} missing from README.md`)
  })

  it('rejects a README missing a required Japanese section', () => {
    const root = fixture()
    edit(root, 'README.md', (content) => content.replace('## 1. 目的', '## 1. Purpose'))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain('README is missing the required Japanese section: ## 1. 目的')
  })

  it('rejects a README that drops a required principle', () => {
    const root = fixture()
    edit(root, 'README.md', (content) => content.replace('- テスト、レビュー、ビルド、公開確認は削らない\n', ''))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain('README is missing the required Japanese section: - テスト、レビュー、ビルド、公開確認は削らない')
  })

  it('rejects an unpinned AgentShield reference', () => {
    const root = fixture()
    edit(root, 'docs/quality-gates.md', (content) => content.replaceAll('ecc-agentshield@1.4.0', 'ecc-agentshield'))
    const errors = validateTemplate({ root, mode: 'template' })
    expect(errors).toContain('AgentShield reference is not pinned to 1.4.0 in docs/quality-gates.md: ecc-agentshield')
    expect(errors).toContain('Missing pinned AgentShield command in docs/quality-gates.md')
  })

  it('requires the pinned AgentShield command in the publication goal', () => {
    const root = fixture()
    edit(root, 'docs/prompt-templates/publication-goal.md', (content) =>
      content.replace('npx -y ecc-agentshield@1.4.0 scan --path .', 'run the security scan'))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain('Missing pinned AgentShield command in docs/prompt-templates/publication-goal.md')
  })

  it('rejects AgentShield as a dependency', () => {
    const root = fixture()
    edit(root, 'package.json', (content) => {
      const pkg = JSON.parse(content)
      pkg.devDependencies['ecc-agentshield'] = '1.4.0'
      return `${JSON.stringify(pkg, null, 2)}\n`
    })
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain('ecc-agentshield must be run with npx, not added as a dependency')
  })

  it('requires every Profile to be documented', () => {
    const root = fixture()
    edit(root, 'README.md', (content) => content.replaceAll('on-local-data-use-ai-app', 'local-ai'))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain('README does not document the Profile: on-local-data-use-ai-app')
  })

  it.each(TEMPLATE_ONLY_TEST_FILES)('requires the template-maintenance test %s', (path) => {
    const root = fixture()
    unlinkSync(resolve(root, path))
    expect(validateTemplate({ root, mode: 'template' }))
      .toContain(`Template mode requires the template-maintenance test: ${path}`)
  })
})

describe('template validator: initialized mode', () => {
  it.each(['static-basic', 'daily-local-app', 'on-local-data-use-ai-app'])('accepts the %s Profile', (profile) => {
    expect(validateTemplate({ root: initialize(fixture(), { profile, agent: 'codex' }), mode: 'initialized' })).toEqual([])
  })

  it.each(['codex', 'claude-code'])('accepts the %s implementation agent', (agent) => {
    expect(validateTemplate({ root: initialize(fixture(), { profile: 'static-basic', agent }), mode: 'initialized' })).toEqual([])
  })

  it('accepts claude-code with the AI Profile', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'claude-code' })
    expect(validateTemplate({ root, mode: 'initialized' })).toEqual([])
  })

  it('rejects an unknown Profile', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    edit(root, 'docs/decision-log.md', (content) => setField(content, 'selected_profile', 'server-app'))
    edit(root, 'docs/status.md', (content) => setField(content, 'selected_profile', 'server-app'))
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('Invalid selected_profile')
  })

  it('rejects an unknown implementation agent', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    edit(root, 'docs/decision-log.md', (content) => setField(content, 'primary_implementation_agent', 'Claude Code'))
    edit(root, 'docs/status.md', (content) => setField(content, 'primary_implementation_agent', 'Claude Code'))
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('Invalid primary_implementation_agent')
  })

  it('rejects a Profile recorded inconsistently between the decision log and status', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex', statusProfile: 'daily-local-app' })
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('selected_profile differs between the decision log and status')
  })

  it('rejects an implementation agent recorded inconsistently between the decision log and status', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex', statusAgent: 'claude-code' })
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('primary_implementation_agent differs between the decision log and status')
  })

  it('rejects a remaining project placeholder', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    edit(root, 'index.html', (content) => content.replace('<title>', `<title>${token('APP_NAME')}`))
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain(`Project placeholder remains in index.html: ${token('APP_NAME')}`)
  })

  it('rejects a package name that does not match the recorded slug', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    edit(root, 'package.json', (content) => {
      const pkg = JSON.parse(content)
      pkg.name = 'other-name'
      return `${JSON.stringify(pkg, null, 2)}\n`
    })
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('Package name does not match the recorded app_slug')
  })

  it.each(TEMPLATE_ONLY_TEST_FILES)('rejects the leftover template-maintenance test %s', (path) => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    mkdirSync(resolve(root, path, '..'), { recursive: true })
    writeFileSync(resolve(root, path), 'export const leftover = true\n')
    const errors = validateTemplate({ root, mode: 'initialized' })
    expect(errors).toContain(`Initialized mode forbids the template-maintenance test: ${path}`)
    expect(errors).toContain('Initialized mode forbids the template-maintenance test directory: tests/template')
  })

  it('rejects an initialized project without the minimal scaffold test', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    unlinkSync(resolve(root, 'src/App.test.tsx'))
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('Missing required file: src/App.test.tsx')
  })
})

describe('template validator: GitHub Pages Profiles', () => {
  it.each(['static-basic', 'daily-local-app'])('keeps the active Pages workflow and repository base for %s', (profile) => {
    const root = initialize(fixture(), { profile, agent: 'codex', repository: 'sample-app' })
    expect(existsSync(resolve(root, PAGES_WORKFLOW))).toBe(true)
    expect(existsSync(resolve(root, VERCEL_CONFIG))).toBe(false)
    expect(readFile(root, 'vite.config.ts')).toContain("base: '/sample-app/'")
    expect(validateTemplate({ root, mode: 'initialized' })).toEqual([])
  })

  it('rejects a missing Pages workflow for a Pages Profile', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex' })
    unlinkSync(resolve(root, PAGES_WORKFLOW))
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('Initialized mode requires an active Pages workflow for a GitHub Pages Profile')
  })

  it('rejects a Vercel configuration for a Pages Profile', () => {
    const root = initialize(fixture(), { profile: 'daily-local-app', agent: 'codex' })
    writeFileSync(resolve(root, VERCEL_CONFIG), '{"framework":"vite"}\n')
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('A GitHub Pages Profile must not produce a Vercel configuration')
  })

  it('rejects a Vite base that does not match the repository name', () => {
    const root = initialize(fixture(), { profile: 'static-basic', agent: 'codex', repository: 'sample-app' })
    edit(root, 'vite.config.ts', (content) => content.replace("base: '/sample-app/'", "base: '/'"))
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('Vite base does not match repository_name')
  })
})

describe('template validator: on-local-data-use-ai-app Profile', () => {
  it('generates a Vercel configuration and no Pages workflow', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'claude-code' })
    expect(existsSync(resolve(root, PAGES_WORKFLOW))).toBe(false)
    expect(existsSync(resolve(root, PAGES_WORKFLOW_TEMPLATE))).toBe(false)
    expect(existsSync(resolve(root, VERCEL_CONFIG))).toBe(true)
    expect(JSON.parse(readFile(root, VERCEL_CONFIG))).toMatchObject({
      framework: 'vite',
      buildCommand: 'npm run build',
      outputDirectory: 'dist',
    })
    expect(validateTemplate({ root, mode: 'initialized' })).toEqual([])
  })

  it('keeps the Vite base at the site root', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    expect(readFile(root, 'vite.config.ts')).toContain("base: '/'")
    expect(validateTemplate({ root, mode: 'initialized' })).toEqual([])
  })

  it('rejects a repository-scoped Vite base', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    edit(root, 'vite.config.ts', (content) => content.replace("base: '/'", "base: '/sample-app/'"))
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain("Vite base must remain '/' for on-local-data-use-ai-app")
  })

  it('rejects an active Pages workflow', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    mkdirSync(resolve(root, '.github/workflows'), { recursive: true })
    writeFileSync(resolve(root, PAGES_WORKFLOW), 'name: deploy\n')
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('on-local-data-use-ai-app must not produce an active Pages workflow')
  })

  it('rejects a leftover Pages workflow template', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    writeFileSync(resolve(root, PAGES_WORKFLOW_TEMPLATE), 'name: deploy\n')
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain(`Initialized mode forbids the deployment template: ${PAGES_WORKFLOW_TEMPLATE}`)
  })

  it('rejects a missing Vercel configuration', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    unlinkSync(resolve(root, VERCEL_CONFIG))
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('on-local-data-use-ai-app requires a Vercel configuration')
  })

  it('rejects a Vercel configuration with a different output directory', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    edit(root, VERCEL_CONFIG, (content) => content.replace('"dist"', '"build"'))
    expect(validateTemplate({ root, mode: 'initialized' })).toContain('vercel.json outputDirectory must be "dist"')
  })

  it('rejects app-specific Vercel configuration created at initialization', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    edit(root, VERCEL_CONFIG, (content) => {
      const config = JSON.parse(content)
      config.env = { SOME_PROVIDER_KEY: 'from-dashboard' }
      return `${JSON.stringify(config, null, 2)}\n`
    })
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('vercel.json must not declare app-specific env at initialization')
  })

  it('rejects a server API created during initialization', () => {
    const root = initialize(fixture(), { profile: 'on-local-data-use-ai-app', agent: 'codex' })
    mkdirSync(resolve(root, 'api'), { recursive: true })
    writeFileSync(resolve(root, 'api/generate.ts'), 'export default function handler() {}\n')
    expect(validateTemplate({ root, mode: 'initialized' }))
      .toContain('on-local-data-use-ai-app must not create an app-specific server API during initialization')
  })
})
