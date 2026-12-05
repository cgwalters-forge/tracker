// Checks that the stage token can do what most scenarios need on an
// existing repository: push a branch, open a pull request, comment on it,
// and clean all of that up again.
import { api, check, scenario, ORG } from './lib.mjs';

const REPO = `repos/${ORG}/board-test`;

await scenario('smoke', async (cleanup) => {
  const repo = api(REPO);
  const base = repo.default_branch;
  const sha = api(`${REPO}/git/ref/heads/${base}`).object.sha;
  const branch = `stage/smoke-${process.env.GITHUB_RUN_ID ?? Date.now()}`;

  api(`${REPO}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${branch}`, sha } });
  cleanup(() => api(`${REPO}/git/refs/heads/${branch}`, { method: 'DELETE' }));
  check(true, `created branch ${branch}`);

  const content = Buffer.from(`smoke ${new Date().toISOString()}\n`).toString('base64');
  api(`${REPO}/contents/stage-smoke.txt`, {
    method: 'PUT',
    body: { message: 'stage: smoke test', content, branch },
  });
  check(true, 'pushed a commit');

  const pr = api(`${REPO}/pulls`, {
    method: 'POST',
    body: { title: 'stage smoke test', head: branch, base, body: 'Opened by stage-scenario smoke.' },
  });
  cleanup(() => api(`${REPO}/pulls/${pr.number}`, { method: 'PATCH', body: { state: 'closed' } }));
  check(pr.state === 'open', `opened pull request #${pr.number}`);

  const marker = `smoke-${Date.now()}`;
  api(`${REPO}/issues/${pr.number}/comments`, { method: 'POST', body: { body: marker } });
  const comments = api(`${REPO}/issues/${pr.number}/comments`);
  check(comments.some((c) => c.body === marker), 'commented and read the comment back');
});
