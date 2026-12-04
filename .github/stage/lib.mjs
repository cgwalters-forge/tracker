// Helpers for stage scenarios. Every call goes through gh with the stage
// token, and refuses any path outside the stage org.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

export const ORG = 'cgwalters-forge-stage';

const STAGE_PATH = new RegExp(`^/?(repos|orgs)/${ORG}(/|$)`);

export function api(path, { method = 'GET', body } = {}) {
  if (!STAGE_PATH.test(path)) {
    throw new Error(`refusing ${method} ${path}: not under ${ORG}`);
  }
  const args = ['api', '--method', method, path];
  if (body !== undefined) args.push('--input', '-');
  const out = execFileSync('gh', args, {
    input: body === undefined ? undefined : JSON.stringify(body),
    encoding: 'utf8',
  });
  return out.trim() ? JSON.parse(out) : null;
}

export function check(cond, what) {
  if (!cond) throw new Error(`check failed: ${what}`);
  console.log(`ok: ${what}`);
  summary(`- ok: ${what}`);
}

export function summary(line) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
  }
}

// Runs body, then every registered cleanup in reverse order even on failure.
export async function scenario(name, body) {
  const cleanups = [];
  summary(`## Stage scenario: ${name}\n`);
  try {
    await body((fn) => cleanups.push(fn));
    summary('\nPassed.');
  } catch (e) {
    summary(`\nFailed: ${e.message}`);
    throw e;
  } finally {
    for (const fn of cleanups.reverse()) {
      try {
        fn();
      } catch (e) {
        console.error(`cleanup failed: ${e.message}`);
      }
    }
  }
}
