import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'
import { svg } from './svg.js'; import { contributions } from './github.js'
const input = (k) => (process.env['INPUT_' + k.toUpperCase()] || '').trim(), root = path.join(import.meta.dirname, '..'), uri = (f) => 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'assets', f)).toString('base64')
try {
  const token = input('token'), branch = input('branch'), file = input('file') || 'danchi.svg'; if (path.basename(file) !== file || !file.endsWith('.svg')) throw new Error('"file" must be a plain name ending in .svg'); if (branch && !/^[\w][\w./-]*$/.test(branch)) throw new Error('"branch" is not a usable branch name')
  if (branch && [process.env.GITHUB_DEFAULT_BRANCH, 'main', 'master'].includes(branch)) throw new Error(`"branch" is overwritten on every run, so it cannot be ${branch}`)
  const me = await contributions(input('user'), token), dir = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'danchi-')), out = path.join(dir, file); fs.writeFileSync(out, svg({ ...me, off: uri('off.webp'), on: uri('on.webp') }))
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `file=${out}\n`); console.log(`${me.login}: ${me.days.filter((d) => d.count).length} windows lit, ${Math.round(fs.statSync(out).size / 1024)} KB`)
  if (branch) {
    const git = (...a) => execFileSync('git', a, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }), url = `${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY}.git`, auth = Buffer.from(`x-access-token:${token}`).toString('base64'); console.log(`::add-mask::${auth}`)
    git('init', '-q', '-b', branch); git('config', 'user.name', 'github-actions[bot]'); git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com'); git('add', file); git('commit', '-q', '-m', 'Tonight’s windows')
    try { execFileSync('git', ['push', '-q', '--force', url, `HEAD:refs/heads/${branch}`], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.extraheader', GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${auth}` } }) } catch (e) { throw new Error(`Could not push the "${branch}" branch. The job needs "permissions: contents: write". ${String(e.stderr || '').trim()}`) }
    console.log(`Pushed ${file} to the ${branch} branch`)
  }
} catch (e) { console.log(`::error::${e.message.replace(/\n/g, ' ')}`); process.exitCode = 1 }
