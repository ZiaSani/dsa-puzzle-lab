// Publishes the production build to the `gh-pages` branch, which GitHub Pages
// serves at https://ziasani.github.io/dsa-puzzle-lab/ .
//
// Usage:  npm run deploy
//
// The script builds the app, copies dist/ plus a .nojekyll marker into a clean
// orphan commit on a fresh `gh-pages` branch and force-pushes that branch to
// `origin`. No GitHub Actions, secrets or API keys are involved: push access to
// the repository is the only requirement (git uses your normal credential
// helper / SSH key). Set DEPLOY_REMOTE to push somewhere other than `origin`.
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');

console.log('> Building the production bundle...');
execSync('npm run build', { cwd: root, stdio: 'inherit' });
if (!existsSync(join(dist, 'index.html'))) {
  throw new Error('Build did not produce dist/index.html');
}

let remote = process.env.DEPLOY_REMOTE;
if (!remote) {
  try {
    remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    remote = 'https://github.com/ZiaSani/dsa-puzzle-lab.git';
  }
}

const work = mkdtempSync(join(tmpdir(), 'dsa-puzzle-lab-pages-'));
try {
  cpSync(dist, work, { recursive: true });
  writeFileSync(join(work, '.nojekyll'), '');

  const git = (...args) => execFileSync('git', args, { cwd: work, stdio: 'inherit' });
  git('init', '-b', 'gh-pages');
  git('config', 'user.name', process.env.GIT_AUTHOR_NAME || 'Zia Sani');
  git('config', 'user.email', process.env.GIT_AUTHOR_EMAIL || '113604086+ZiaSani@users.noreply.github.com');
  git('add', '-A');
  git('commit', '-m', `Deploy DSA Puzzle Lab (${new Date().toISOString()})`);
  git('remote', 'add', 'origin', remote);
  git('push', '--force', 'origin', 'gh-pages');
} finally {
  rmSync(work, { recursive: true, force: true });
}

console.log('\nPublished dist/ to the gh-pages branch of ' + remote);
console.log('Live site: https://ziasani.github.io/dsa-puzzle-lab/  (allow a minute for Pages to publish)');
