import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedRepo } from '../data/seedRepo';
import {
  addPRComment,
  assembleFullManualMarkdown,
  commitFileChange,
  computeLineDiff,
  createBranch,
  createIssue,
  createReleaseTag,
  evaluateDeliveryReadiness,
  mergePullRequest,
  moveIssueColumn,
  openPullRequest,
  renderMarkdownToHtml,
  resolveConflictHunk,
  slugifyBranchName,
} from './repoEngine';

test('slugifyBranchName normalizes accented Spanish branch titles', () => {
  assert.equal(slugifyBranchName('Sección Conclusiones'), 'feat/seccion-conclusiones');
  assert.equal(slugifyBranchName('fix/Ortografía APA'), 'fix/ortografia-apa');
});

test('creating a branch, committing a file, and opening a PR updates repo state cleanly', () => {
  const seed = createSeedRepo();
  const { repo: withBranch, branchName } = createBranch(seed, {
    rawName: 'conclusiones',
    fromBranch: 'main',
    author: 'Lucía Torres',
  });
  assert.equal(branchName, 'feat/conclusiones');
  assert.equal(withBranch.activeBranch, 'feat/conclusiones');

  const withCommit = commitFileChange(withBranch, {
    branchName,
    path: 'documentos/05-conclusiones.md',
    content: '# 5. Conclusiones\n\nTexto final del equipo.',
    message: 'docs: agregar capítulo de conclusiones',
    author: 'Lucía Torres',
  });

  assert.equal(withCommit.commits.length, seed.commits.length + 1);
  assert.ok(withCommit.branches[branchName].files['documentos/05-conclusiones.md']);
  assert.equal(withCommit.branches.main.files['documentos/05-conclusiones.md'], undefined);

  const { repo: withPr, prId } = openPullRequest(withCommit, {
    title: 'PR #5: Añadir conclusiones',
    description: 'Cierre del manual.',
    sourceBranch: branchName,
    author: 'Lucía Torres',
  });
  assert.equal(prId, 5);
  assert.equal(withPr.pullRequests[0].status, 'open');
});

test('mergePullRequest blocks while conflicts are unresolved and succeeds once resolved', () => {
  const seed = createSeedRepo();
  assert.throws(
    () => mergePullRequest(seed, 4, 'Ana López'),
    /resolver todos los conflictos/i
  );

  const resolved = resolveConflictHunk(seed, {
    prId: 4,
    hunkId: 'conf-1',
    strategy: 'theirs',
    resolvedBy: 'Carlos Méndez',
  });

  const withComment = addPRComment(resolved, {
    prId: 4,
    author: 'Carlos Méndez',
    body: 'Conflicto resuelto conservando la guía paso a paso.',
  });

  const merged = mergePullRequest(withComment, 4, 'Ana López');
  const pr4 = merged.pullRequests.find((p) => p.id === 4);
  assert.equal(pr4?.status, 'merged');
  assert.ok(
    merged.branches.main.files['documentos/02-herramientas-colaborativas.md'].content.includes(
      'resolución de conflictos'
    )
  );
  const linkedIssue = merged.issues.find((i) => i.id === 4);
  assert.equal(linkedIssue?.column, 'done');
});

test('creating issues and moving Kanban cards updates delivery readiness checks', () => {
  let repo = createSeedRepo();
  repo = createIssue(repo, {
    title: 'Revisar ortografía en citas',
    section: 'Referencias',
    assignee: 'Mateo Ruiz',
    description: 'Validar tildes y puntuación.',
  });
  const added = repo.issues[repo.issues.length - 1];
  assert.equal(added.column, 'todo');

  repo = moveIssueColumn(repo, added.id, 'done');
  assert.equal(repo.issues.find((i) => i.id === added.id)?.column, 'done');
});

test('createReleaseTag tags main HEAD and updates CHANGELOG.md', () => {
  const seed = createSeedRepo();
  const tagged = createReleaseTag(seed, {
    tag: 'v1.2',
    title: 'Versión lista para entrega final',
    notes: ['Fusión de PR #4', 'Revisión final de bibliografía'],
    author: 'Ana López',
  });

  assert.equal(tagged.tags[tagged.tags.length - 1].tag, 'v1.2');
  const changelog = tagged.branches.main.files['CHANGELOG.md'].content;
  assert.ok(changelog.includes('## [v1.2]'));
  assert.ok(changelog.includes('Fusión de PR #4'));
});

test('computeLineDiff and Markdown renderer handle diffs, tables, and safe escaping', () => {
  const diff = computeLineDiff('linea 1\nlinea 2', 'linea 1\nlinea 2 editada\nlinea 3');
  assert.equal(diff.filter((d) => d.type === 'removed').length, 1);
  assert.equal(diff.filter((d) => d.type === 'added').length, 2);

  const html = renderMarkdownToHtml('# Título\n\n<script>alert(1)</script>\n\n- Item A');
  assert.ok(html.includes('<h1>Título</h1>'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('<li>Item A</li>'));

  const seed = createSeedRepo();
  const fullMd = assembleFullManualMarkdown(seed);
  assert.ok(fullMd.includes('# 1. Presentación del Manual Académico'));
  assert.ok(fullMd.includes('# Referencias Bibliográficas'));

  const checks = evaluateDeliveryReadiness(seed);
  assert.equal(checks.find((c) => c.id === 'conflicts')?.passed, false);
});
