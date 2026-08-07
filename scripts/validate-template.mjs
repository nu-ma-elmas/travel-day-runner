#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ALLOWED_TOKENS = new Set([
  '__APP_NAME__',
  '__APP_SLUG__',
  '__APP_DESCRIPTION__',
  '__REPOSITORY_NAME__',
  '__GITHUB_OWNER__',
])

const PROJECT_TOKEN_MAP = {
  'README.md': [...ALLOWED_TOKENS],
  'index.html': ['__APP_NAME__'],
  'src/App.tsx': ['__APP_NAME__', '__APP_DESCRIPTION__'],
  'docs/decision-log.md': [...ALLOWED_TOKENS],
  'docs/status.md': ['__APP_NAME__', '__APP_SLUG__', '__REPOSITORY_NAME__', '__GITHUB_OWNER__'],
}

const EXPLANATION_ALLOWLIST = new Set([
  'docs/template-spec.md',
  'docs/template-acceptance-criteria.md',
  '.agents/skills/initialize-project/SKILL.md',
  'scripts/validate-template.mjs',
])

const PAGES_PROFILES = ['static-basic', 'daily-local-app']
const AI_PROFILE = 'on-local-data-use-ai-app'
const ALLOWED_PROFILES = [...PAGES_PROFILES, AI_PROFILE]
const ALLOWED_IMPLEMENTATION_AGENTS = ['codex', 'claude-code']

const PAGES_WORKFLOW = '.github/workflows/deploy-pages.yml'
const PAGES_WORKFLOW_TEMPLATE = '.github/workflow-templates/deploy-pages.yml.template'
const VERCEL_CONFIG = 'vercel.json'
const VERCEL_CONFIG_TEMPLATE = 'deploy-templates/vercel.json.template'
const DEPLOYMENT_TEMPLATES = [PAGES_WORKFLOW_TEMPLATE, VERCEL_CONFIG_TEMPLATE]

const AGENTSHIELD_PACKAGE = 'ecc-agentshield'
const AGENTSHIELD_VERSION = '1.4.0'
const AGENTSHIELD_COMMAND = `npx -y ${AGENTSHIELD_PACKAGE}@${AGENTSHIELD_VERSION} scan --path .`
const AGENTSHIELD_REQUIRED_IN = ['docs/quality-gates.md', 'docs/prompt-templates/publication-goal.md']
// These files define and exercise the pinning rule itself, so they legitimately mention the bare package name.
const AGENTSHIELD_REFERENCE_ALLOWLIST = new Set(['scripts/validate-template.mjs', 'tests/template/validate-template.test.ts'])

// Template-maintenance-only test assets. They assume uninitialized placeholders and both deployment stubs,
// so the Template keeps them and `$initialize-project` removes exactly these paths from a derived project.
const TEMPLATE_ONLY_TEST_DIRECTORY = 'tests/template'
const TEMPLATE_ONLY_TEST_FILES = [
  'tests/template/initialize-project.test.ts',
  'tests/template/validate-template.test.ts',
  'tests/template/app-shell-placeholders.test.tsx',
  'tests/template/fixtures/template-fixture.ts',
]

const README_REQUIRED_SECTIONS = [
  '# Deadline-Driven Lightweight SDD',
  '期限、MVP、独立レビュー、完了条件を実装前に固定し、\nAIコーディングエージェントで小さなWebアプリを作り切るための\n軽量な仕様駆動開発テンプレートです。',
  '## 1. 目的',
  'AIと人間が迷わない仕様を実装前に確定し、品質を落とさず、開始から24時間以内に価値のあるMVPを公開する。',
  '## 2. 最上位原則',
  '### Deadline First',
  '- 開発開始から24時間以内に公開する',
  '- 人間の実作業は3時間以内を目標とする',
  '- 超過が予想された場合は機能を削る',
  '- テスト、レビュー、ビルド、公開確認は削らない',
  '### Scope Before Code',
  '実装前に、MVPの最小完成体験を一つに絞る。',
  '単なる画面や機能一覧ではなく、利用者が最初から最後まで価値を体験できる一連の流れを定義する。',
]

const REQUIRED_FILES = [
  'AGENTS.md', 'CLAUDE.md', 'README.md', 'LICENSE', 'TEMPLATE_CHANGELOG.md', 'package.json',
  'package-lock.json', 'index.html', 'vite.config.ts', 'vitest.config.ts',
  'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'eslint.config.js',
  '.devcontainer/devcontainer.json', ...DEPLOYMENT_TEMPLATES,
  '.agents/skills/initialize-project/SKILL.md', '.agents/skills/prepare-mvp/SKILL.md',
  '.agents/skills/review-mvp-spec/SKILL.md',
  ...ALLOWED_PROFILES.map((profile) => `profiles/${profile}/PROFILE.md`),
  'docs/method.md', 'docs/quality-gates.md', 'docs/mvp-spec.md',
  'docs/implementation-plan.md', 'docs/decision-log.md', 'docs/status.md',
  'docs/development-retrospective.md', 'src/App.tsx', 'src/App.test.tsx',
  'src/main.tsx', 'src/styles.css', 'src/test/setup.ts',
  ...['implementation-goal', 'merge-readiness-review', 'blocker-fix-goal',
    'blocker-resolution-review', 'conditional-content-review', 'publication-goal',
    'retrospective-goal'].map((name) => `docs/prompt-templates/${name}.md`),
]

const TEXT_EXTENSIONS = new Set(['.md', '.json', '.js', '.mjs', '.ts', '.tsx', '.css', '.html', '.yml', '.yaml', '.template', '.toml'])
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage'])

function ext(path) {
  const name = path.split('/').pop() ?? ''
  const dot = name.lastIndexOf('.')
  return dot < 0 ? '' : name.slice(dot)
}

function listTextFiles(root, dir = root) {
  const result = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const absolute = resolve(dir, entry.name)
    if (entry.isDirectory()) result.push(...listTextFiles(root, absolute))
    else if (TEXT_EXTENSIONS.has(ext(entry.name))) result.push(relative(root, absolute).replaceAll('\\', '/'))
  }
  return result
}

function read(root, path) {
  return readFileSync(resolve(root, path), 'utf8')
}

function has(root, path) {
  return existsSync(resolve(root, path))
}

function isDirectory(root, path) {
  const absolute = resolve(root, path)
  return existsSync(absolute) && statSync(absolute).isDirectory()
}

function parseField(text, key) {
  const value = text.match(new RegExp(`^- ${key}: (.+)$`, 'm'))?.[1]?.trim()
  return value?.replace(/^`|`$/g, '')
}

function checkAgentShieldContract(root, files, errors) {
  for (const path of files) {
    if (AGENTSHIELD_REFERENCE_ALLOWLIST.has(path)) continue
    for (const match of read(root, path).matchAll(new RegExp(`${AGENTSHIELD_PACKAGE}(@[0-9A-Za-z.-]+)?`, 'g'))) {
      if (match[1] !== `@${AGENTSHIELD_VERSION}`) {
        errors.push(`AgentShield reference is not pinned to ${AGENTSHIELD_VERSION} in ${path}: ${match[0]}`)
      }
    }
  }
  for (const path of AGENTSHIELD_REQUIRED_IN) {
    if (!has(root, path)) continue
    if (!read(root, path).includes(AGENTSHIELD_COMMAND)) {
      errors.push(`Missing pinned AgentShield command in ${path}`)
    }
  }
}

function checkVercelConfig(root, errors) {
  let config
  try {
    config = JSON.parse(read(root, VERCEL_CONFIG))
  } catch {
    errors.push(`${VERCEL_CONFIG} is not valid JSON`)
    return
  }
  const expected = { framework: 'vite', buildCommand: 'npm run build', outputDirectory: 'dist' }
  for (const [key, value] of Object.entries(expected)) {
    if (config[key] !== value) errors.push(`${VERCEL_CONFIG} ${key} must be ${JSON.stringify(value)}`)
  }
  for (const key of ['functions', 'rewrites', 'routes', 'redirects', 'env']) {
    if (key in config) errors.push(`${VERCEL_CONFIG} must not declare app-specific ${key} at initialization`)
  }
}

export function validateTemplate({ root, mode = 'template' }) {
  const errors = []
  if (!['template', 'initialized'].includes(mode)) return [`Unknown mode: ${mode}`]

  const decisions = has(root, 'docs/decision-log.md') ? read(root, 'docs/decision-log.md') : ''
  const profile = parseField(decisions, 'selected_profile')
  const usesPages = mode === 'initialized' && PAGES_PROFILES.includes(profile ?? '')
  const usesVercel = mode === 'initialized' && profile === AI_PROFILE

  for (const path of REQUIRED_FILES) {
    if (mode === 'initialized' && DEPLOYMENT_TEMPLATES.includes(path)) continue
    if (!has(root, path)) errors.push(`Missing required file: ${path}`)
  }

  for (const skill of REQUIRED_FILES.filter((path) => path.endsWith('/SKILL.md'))) {
    if (!has(root, skill)) continue
    const content = read(root, skill)
    if (!/^---\n[\s\S]*?^name: [a-z0-9-]+$[\s\S]*?^description: .+$[\s\S]*?^---$/m.test(content)) {
      errors.push(`Invalid Skill frontmatter: ${skill}`)
    }
  }

  if (mode === 'template') {
    if (has(root, PAGES_WORKFLOW)) errors.push('Template mode forbids an active Pages workflow')
    if (has(root, VERCEL_CONFIG)) errors.push('Template mode forbids an active Vercel configuration')
    for (const path of DEPLOYMENT_TEMPLATES) {
      if (!has(root, path)) errors.push(`Template mode requires the deployment template: ${path}`)
    }
    const readme = has(root, 'README.md') ? read(root, 'README.md') : ''
    for (const section of README_REQUIRED_SECTIONS) {
      if (!readme.includes(section)) errors.push(`README is missing the required Japanese section: ${section.split('\n')[0]}`)
    }
    const spec = has(root, 'docs/template-spec.md') ? read(root, 'docs/template-spec.md') : ''
    for (const allowed of ALLOWED_PROFILES) {
      if (!spec.includes(allowed)) errors.push(`Template specification does not document the Profile: ${allowed}`)
      if (!readme.includes(allowed)) errors.push(`README does not document the Profile: ${allowed}`)
    }
    for (const agent of ALLOWED_IMPLEMENTATION_AGENTS) {
      if (!spec.includes(agent)) errors.push(`Template specification does not document the implementation agent: ${agent}`)
    }
    for (const path of TEMPLATE_ONLY_TEST_FILES) {
      if (!has(root, path)) errors.push(`Template mode requires the template-maintenance test: ${path}`)
    }
  } else {
    for (const path of DEPLOYMENT_TEMPLATES) {
      if (has(root, path)) errors.push(`Initialized mode forbids the deployment template: ${path}`)
    }
    for (const path of TEMPLATE_ONLY_TEST_FILES) {
      if (has(root, path)) errors.push(`Initialized mode forbids the template-maintenance test: ${path}`)
    }
    if (isDirectory(root, TEMPLATE_ONLY_TEST_DIRECTORY)) {
      errors.push(`Initialized mode forbids the template-maintenance test directory: ${TEMPLATE_ONLY_TEST_DIRECTORY}`)
    }
    if (usesPages) {
      if (!has(root, PAGES_WORKFLOW)) errors.push('Initialized mode requires an active Pages workflow for a GitHub Pages Profile')
      if (has(root, VERCEL_CONFIG)) errors.push('A GitHub Pages Profile must not produce a Vercel configuration')
    }
    if (usesVercel) {
      if (has(root, PAGES_WORKFLOW)) errors.push(`${AI_PROFILE} must not produce an active Pages workflow`)
      if (!has(root, VERCEL_CONFIG)) errors.push(`${AI_PROFILE} requires a Vercel configuration`)
      else checkVercelConfig(root, errors)
      if (isDirectory(root, 'api')) errors.push(`${AI_PROFILE} must not create an app-specific server API during initialization`)
    }
  }

  const files = listTextFiles(root)
  for (const path of files) {
    const content = read(root, path)
    const tokens = content.match(/__[A-Z0-9_]+__/g) ?? []
    for (const token of tokens) {
      if (!ALLOWED_TOKENS.has(token)) errors.push(`Unknown placeholder ${token} in ${path}`)
      const allowedHere = PROJECT_TOKEN_MAP[path]?.includes(token) || EXPLANATION_ALLOWLIST.has(path)
      if (!allowedHere) errors.push(`Placeholder ${token} is not allowed in ${path}`)
      if (mode === 'initialized' && PROJECT_TOKEN_MAP[path]?.includes(token)) {
        errors.push(`Project placeholder remains in ${path}: ${token}`)
      }
    }
  }

  checkAgentShieldContract(root, files, errors)

  if (mode === 'template') {
    for (const [path, required] of Object.entries(PROJECT_TOKEN_MAP)) {
      if (!has(root, path)) continue
      const content = read(root, path)
      for (const token of required) if (!content.includes(token)) errors.push(`Required placeholder ${token} missing from ${path}`)
    }
  }

  if (has(root, 'package.json')) {
    try {
      const pkg = JSON.parse(read(root, 'package.json'))
      const npmName = /^[a-z0-9][a-z0-9._-]*$/
      if (!npmName.test(pkg.name ?? '')) errors.push('package.json name is not a valid lowercase npm package name')
      const deps = Object.keys(pkg.dependencies ?? {})
      if (deps.some((name) => !['react', 'react-dom'].includes(name))) errors.push(`Unexpected production dependencies: ${deps.join(', ')}`)
      const allDeps = [...deps, ...Object.keys(pkg.devDependencies ?? {})]
      if (allDeps.includes(AGENTSHIELD_PACKAGE)) errors.push(`${AGENTSHIELD_PACKAGE} must be run with npx, not added as a dependency`)
      if (mode === 'initialized') {
        const slug = parseField(decisions, 'app_slug')
        if (!slug || pkg.name !== slug) errors.push('Package name does not match the recorded app_slug')
      }
    } catch { errors.push('package.json is not valid JSON') }
  }

  const runtimeFiles = files.filter((path) => path.startsWith('src/') || path.startsWith('api/')
    || path.startsWith('.github/') || path.startsWith('deploy-templates/')
    || ['index.html', 'package.json', 'vite.config.ts', VERCEL_CONFIG].includes(path))
  const domainRuntimePattern = /accepted-hands|handId|Asia\/Tokyo|yokosawa|ヨコサワ/i
  const secretPattern = /(?:ghp|github_pat|sk)-[A-Za-z0-9_-]{16,}|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----/
  for (const path of files) {
    const content = read(root, path)
    if (secretPattern.test(content)) errors.push(`Possible secret found in ${path}`)
    if (!runtimeFiles.includes(path)) continue
    if (domainRuntimePattern.test(content)) errors.push(`Domain-specific runtime content found in ${path}`)
    if (/\/(?:home|Users)\/[A-Za-z0-9._-]+\//.test(content)) errors.push(`Environment-specific absolute path found in ${path}`)
    if (/approval_policy|sandbox_mode\s*[=:]\s*(?:danger|danger-full-access)/i.test(content)) errors.push(`Dangerous Codex setting found in ${path}`)
  }
  for (const path of readdirSync(root)) {
    if (path === '.env' || path.startsWith('.env.')) errors.push(`Environment file must not be tracked: ${path}`)
  }

  if (mode === 'initialized') {
    const status = has(root, 'docs/status.md') ? read(root, 'docs/status.md') : ''
    const repo = parseField(decisions, 'repository_name')
    const agent = parseField(decisions, 'primary_implementation_agent')
    const requiredDecisions = ['app_name', 'app_slug', 'app_description', 'github_owner', 'repository_name',
      'selected_profile', 'primary_implementation_agent', 'initialized_at', 'deadline_at', 'deadline_derivation',
      'slug_derivation', 'human_work_budget_hours', 'max_monthly_fixed_cost_jpy']
    for (const key of requiredDecisions) {
      const value = parseField(decisions, key)
      if (!value || value.startsWith('NOT_')) errors.push(`Missing initialized decision: ${key}`)
    }
    if (!ALLOWED_PROFILES.includes(profile ?? '')) errors.push('Invalid selected_profile')
    if (!ALLOWED_IMPLEMENTATION_AGENTS.includes(agent ?? '')) errors.push('Invalid primary_implementation_agent')
    if (parseField(status, 'selected_profile') !== profile) errors.push('selected_profile differs between the decision log and status')
    if (parseField(status, 'primary_implementation_agent') !== agent) errors.push('primary_implementation_agent differs between the decision log and status')
    if (!status.includes('INITIALIZED_AWAITING_MVP_SPEC')) errors.push('Initialized status is incorrect')
    if (has(root, 'docs/mvp-spec.md') && !read(root, 'docs/mvp-spec.md').includes('NOT_PREPARED')) {
      errors.push('MVP specification must remain NOT_PREPARED')
    }
    const viteConfig = has(root, 'vite.config.ts') ? read(root, 'vite.config.ts') : ''
    if (usesPages && (!repo || !viteConfig.includes(`base: '/${repo}/'`))) errors.push('Vite base does not match repository_name')
    if (usesVercel && !viteConfig.includes("base: '/'")) errors.push(`Vite base must remain '/' for ${AI_PROFILE}`)
  }

  return [...new Set(errors)]
}

function main() {
  const args = process.argv.slice(2)
  let mode = 'template'
  if (args.length) {
    if (args.length !== 2 || args[0] !== '--mode') mode = '__invalid__'
    else mode = args[1]
  }
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
  const errors = validateTemplate({ root, mode })
  if (errors.length) {
    console.error(`Template validation failed (${mode}):`)
    for (const error of errors) console.error(`- ${error}`)
    process.exitCode = 1
  } else console.log(`Template validation passed (${mode}).`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
