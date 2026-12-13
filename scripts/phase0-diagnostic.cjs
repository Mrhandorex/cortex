// TEMPORARY (Phase 0): runs before `vite build` on the preview build only.
// It prints the exact versions npm installed and a compact, checksummed lockfile
// for a package.json whose versions are pinned to exactly those versions.
// It prints no environment variables. It never fails the build.
const { execSync } = require('child_process')
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), crypto = require('crypto')
const run = (cmd, opts = {}) => execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20, ...opts })

try {
  let out
  try { out = run('npm ls --depth=0 --json') } catch (e) { out = e.stdout } // npm ls exits 1 on extraneous packages
  const tree = JSON.parse(out).dependencies || {}
  const ver = {}
  for (const [name, info] of Object.entries(tree)) ver[name] = info.version
  console.log('PHASE0-NODE ' + process.version + ' npm ' + run('npm -v').trim())
  console.log('PHASE0-VERSIONS ' + JSON.stringify(ver))

  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
  for (const sec of ['dependencies', 'devDependencies']) {
    for (const name of Object.keys(pkg[sec] || {})) {
      if (!ver[name]) throw new Error('not installed: ' + name)
      pkg[sec][name] = ver[name]
    }
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-'))
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  run('npm install --package-lock-only --ignore-scripts --no-audit --no-fund', { cwd: dir })
  const lock = fs.readFileSync(path.join(dir, 'package-lock.json'))
  const gz = zlib.gzipSync(lock, { level: 9 }).toString('base64')
  console.log('PHASE0-LOCK-SHA256 ' + crypto.createHash('sha256').update(lock).digest('hex'))
  console.log('PHASE0-LOCK-BYTES ' + lock.length + ' GZ-BASE64-CHARS ' + gz.length)
  for (let i = 0, n = 0; i < gz.length; i += 800, n++) console.log('PHASE0-LOCK-' + String(n).padStart(3, '0') + ' ' + gz.slice(i, i + 800))
  console.log('PHASE0-LOCK-END')
} catch (e) {
  console.log('PHASE0-DIAGNOSTIC-ERROR ' + String(e && e.message || e).split('\n')[0])
}
