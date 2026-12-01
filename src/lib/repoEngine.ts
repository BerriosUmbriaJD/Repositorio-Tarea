import {
  ConflictHunk,
  DeliveryCheck,
  DiffLine,
  GitCommit,
  Issue,
  KanbanColumn,
  PullRequest,
  ReleaseTag,
  RepoFile,
  RepoState,
} from '../types/repo';

function nowFormatted(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeShortHash(seedNum: number): string {
  const base = (seedNum * 2654435761) >>> 0;
  return base.toString(16).padStart(7, '0').slice(0, 7);
}

export function slugifyBranchName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-/]+|[-/]+$/g, '');
  if (!cleaned) return '';
  return cleaned.includes('/') ? cleaned : `feat/${cleaned}`;
}

export function getBranchFiles(repo: RepoState, branchName: string): Record<string, RepoFile> {
  const branch = repo.branches[branchName];
  if (!branch) return repo.branches.main.files;
  return branch.files;
}

export function inferFileKind(path: string): RepoFile['kind'] {
  const lower = path.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.webp')) {
    return 'image';
  }
  if (lower.endsWith('.bib')) return 'bib';
  if (lower.endsWith('.md')) {
    return lower.startsWith('.github/') ? 'config' : 'markdown';
  }
  return 'config';
}

export function commitFileChange(
  repo: RepoState,
  input: {
    branchName: string;
    path: string;
    content: string;
    message: string;
    author: string;
    imageUrl?: string;
  }
): RepoState {
  const branch = repo.branches[input.branchName];
  if (!branch) {
    throw new Error(`La rama "${input.branchName}" no existe.`);
  }
  const cleanPath = input.path.trim().replace(/^\/+/, '');
  if (!cleanPath) {
    throw new Error('La ruta del archivo no puede estar vacía.');
  }
  if (!input.message.trim()) {
    throw new Error('El mensaje del commit es obligatorio.');
  }

  const timestamp = nowFormatted();
  const nextIdx = repo.commits.length + 1;
  const commitId = `c${nextIdx}`;
  const commit: GitCommit = {
    id: commitId,
    shortHash: makeShortHash(nextIdx + 17),
    message: input.message.trim(),
    author: input.author,
    branch: input.branchName,
    parentIds: [branch.headCommitId],
    timestamp,
    filesChanged: [cleanPath],
  };

  const existing = branch.files[cleanPath];
  const updatedFile: RepoFile = {
    path: cleanPath,
    content: input.content,
    kind: existing ? existing.kind : inferFileKind(cleanPath),
    imageUrl: input.imageUrl ?? existing?.imageUrl,
    updatedAt: timestamp,
    updatedBy: input.author,
  };

  const updatedBranch = {
    ...branch,
    headCommitId: commitId,
    isMerged: false,
    files: {
      ...branch.files,
      [cleanPath]: updatedFile,
    },
  };

  return {
    ...repo,
    branches: {
      ...repo.branches,
      [input.branchName]: updatedBranch,
    },
    commits: [...repo.commits, commit],
  };
}

export function createBranch(
  repo: RepoState,
  input: { rawName: string; fromBranch: string; author: string }
): { repo: RepoState; branchName: string } {
  const branchName = slugifyBranchName(input.rawName);
  if (!branchName) {
    throw new Error('Ingresa un nombre válido para la rama (ej. feat/conclusiones).');
  }
  if (repo.branches[branchName]) {
    throw new Error(`La rama "${branchName}" ya existe.`);
  }
  const baseBranch = repo.branches[input.fromBranch] ?? repo.branches.main;
  const clonedFiles: Record<string, RepoFile> = {};
  for (const [p, file] of Object.entries(baseBranch.files)) {
    clonedFiles[p] = { ...file };
  }

  const nextRepo: RepoState = {
    ...repo,
    activeBranch: branchName,
    branches: {
      ...repo.branches,
      [branchName]: {
        name: branchName,
        headCommitId: baseBranch.headCommitId,
        author: input.author,
        isMerged: false,
        files: clonedFiles,
      },
    },
  };

  return { repo: nextRepo, branchName };
}

export function createIssue(
  repo: RepoState,
  input: {
    title: string;
    section: string;
    assignee: string;
    description: string;
    column?: KanbanColumn;
    linkedBranch?: string;
  }
): RepoState {
  if (!input.title.trim()) {
    throw new Error('El título del Issue es obligatorio.');
  }
  const nextId = repo.issues.reduce((max, i) => Math.max(max, i.id), 0) + 1;
  const issue: Issue = {
    id: nextId,
    title: input.title.trim(),
    section: input.section.trim() || 'General',
    assignee: input.assignee,
    description: input.description.trim() || 'Sin descripción adicional.',
    column: input.column ?? 'todo',
    linkedBranch: input.linkedBranch || undefined,
    createdAt: todayIso(),
  };
  return {
    ...repo,
    issues: [...repo.issues, issue],
  };
}

export function moveIssueColumn(repo: RepoState, issueId: number, column: KanbanColumn): RepoState {
  return {
    ...repo,
    issues: repo.issues.map((item) => (item.id === issueId ? { ...item, column } : item)),
  };
}

export function computeLineDiff(baseText: string, headText: string): DiffLine[] {
  const baseLines = baseText.split('\n');
  const headLines = headText.split('\n');
  const m = baseLines.length;
  const n = headLines.length;

  // LCS dynamic programming for accurate small-document diffs
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (baseLines[i] === headLines[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const diff: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldLn = 1;
  let newLn = 1;

  while (i < m && j < n) {
    if (baseLines[i] === headLines[j]) {
      diff.push({ type: 'unchanged', text: baseLines[i], oldLine: oldLn++, newLine: newLn++ });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ type: 'removed', text: baseLines[i], oldLine: oldLn++ });
      i++;
    } else {
      diff.push({ type: 'added', text: headLines[j], newLine: newLn++ });
      j++;
    }
  }
  while (i < m) {
    diff.push({ type: 'removed', text: baseLines[i], oldLine: oldLn++ });
    i++;
  }
  while (j < n) {
    diff.push({ type: 'added', text: headLines[j], newLine: newLn++ });
    j++;
  }

  return diff;
}

export function getBranchChangedPaths(
  repo: RepoState,
  sourceBranchName: string,
  targetBranchName = 'main'
): string[] {
  const source = repo.branches[sourceBranchName];
  const target = repo.branches[targetBranchName];
  if (!source || !target) return [];

  const allPaths = new Set([...Object.keys(source.files), ...Object.keys(target.files)]);
  const changed: string[] = [];
  for (const path of allPaths) {
    const sContent = source.files[path]?.content ?? '';
    const tContent = target.files[path]?.content ?? '';
    if (sContent !== tContent) {
      changed.push(path);
    }
  }
  return changed.sort();
}

export function openPullRequest(
  repo: RepoState,
  input: {
    title: string;
    description: string;
    sourceBranch: string;
    targetBranch?: string;
    author: string;
    linkedIssueId?: number;
  }
): { repo: RepoState; prId: number } {
  const targetBranch = input.targetBranch ?? 'main';
  if (input.sourceBranch === targetBranch) {
    throw new Error('La rama origen y la rama destino deben ser distintas.');
  }
  if (!input.title.trim()) {
    throw new Error('El título del Pull Request es obligatorio.');
  }
  const changed = getBranchChangedPaths(repo, input.sourceBranch, targetBranch);
  if (changed.length === 0) {
    throw new Error(`No hay diferencias entre "${input.sourceBranch}" y "${targetBranch}". Realiza un commit primero.`);
  }

  const nextId = repo.pullRequests.reduce((max, pr) => Math.max(max, pr.id), 0) + 1;
  const newPr: PullRequest = {
    id: nextId,
    title: input.title.trim(),
    description: input.description.trim() || 'Actualización de sección del manual.',
    sourceBranch: input.sourceBranch,
    targetBranch,
    author: input.author,
    status: 'open',
    createdAt: nowFormatted(),
    linkedIssueId: input.linkedIssueId,
    approvals: [],
    comments: [],
    conflicts: [],
  };

  let nextIssues = repo.issues;
  if (input.linkedIssueId) {
    nextIssues = repo.issues.map((issue) =>
      issue.id === input.linkedIssueId ? { ...issue, column: 'in_review' } : issue
    );
  }

  return {
    prId: nextId,
    repo: {
      ...repo,
      pullRequests: [newPr, ...repo.pullRequests],
      issues: nextIssues,
    },
  };
}

export function addPRComment(
  repo: RepoState,
  input: { prId: number; author: string; body: string; filePath?: string }
): RepoState {
  if (!input.body.trim()) {
    throw new Error('El comentario no puede estar vacío.');
  }
  return {
    ...repo,
    pullRequests: repo.pullRequests.map((pr) => {
      if (pr.id !== input.prId) return pr;
      return {
        ...pr,
        comments: [
          ...pr.comments,
          {
            id: `cm-${Date.now()}-${pr.comments.length + 1}`,
            author: input.author,
            body: input.body.trim(),
            timestamp: nowFormatted(),
            filePath: input.filePath,
          },
        ],
      };
    }),
  };
}

export function togglePRApproval(repo: RepoState, prId: number, reviewer: string): RepoState {
  return {
    ...repo,
    pullRequests: repo.pullRequests.map((pr) => {
      if (pr.id !== prId) return pr;
      const exists = pr.approvals.includes(reviewer);
      return {
        ...pr,
        approvals: exists
          ? pr.approvals.filter((a) => a !== reviewer)
          : [...pr.approvals, reviewer],
      };
    }),
  };
}

export function resolveConflictHunk(
  repo: RepoState,
  input: {
    prId: number;
    hunkId: string;
    strategy: 'ours' | 'theirs' | 'both' | 'custom';
    customContent?: string;
    resolvedBy: string;
  }
): RepoState {
  return {
    ...repo,
    pullRequests: repo.pullRequests.map((pr) => {
      if (pr.id !== input.prId) return pr;
      const sourceBranch = repo.branches[pr.sourceBranch];
      if (!sourceBranch) return pr;

      const updatedConflicts: ConflictHunk[] = pr.conflicts.map((hunk) => {
        if (hunk.id !== input.hunkId) return hunk;
        let finalText = hunk.theirsContent;
        if (input.strategy === 'ours') finalText = hunk.oursContent;
        else if (input.strategy === 'theirs') finalText = hunk.theirsContent;
        else if (input.strategy === 'both') finalText = `${hunk.oursContent}\n\n${hunk.theirsContent}`;
        else if (input.strategy === 'custom') finalText = input.customContent ?? hunk.theirsContent;

        return {
          ...hunk,
          resolved: true,
          resolvedContent: finalText,
          resolutionStrategy: input.strategy,
        };
      });

      return {
        ...pr,
        conflicts: updatedConflicts,
      };
    }),
  };
}

export function mergePullRequest(repo: RepoState, prId: number, mergedBy: string): RepoState {
  const pr = repo.pullRequests.find((item) => item.id === prId);
  if (!pr) throw new Error('Pull Request no encontrado.');
  if (pr.status !== 'open') throw new Error('Este Pull Request ya no está abierto.');

  const unresolved = pr.conflicts.filter((c) => !c.resolved);
  if (unresolved.length > 0) {
    throw new Error('Debes resolver todos los conflictos antes de fusionar el Pull Request.');
  }

  const sourceBranch = repo.branches[pr.sourceBranch];
  const targetBranch = repo.branches[pr.targetBranch];
  if (!sourceBranch || !targetBranch) {
    throw new Error('No se encontraron las ramas del Pull Request.');
  }

  const timestamp = nowFormatted();
  const mergedFiles: Record<string, RepoFile> = { ...targetBranch.files };
  const changedPaths = getBranchChangedPaths(repo, pr.sourceBranch, pr.targetBranch);

  for (const path of changedPaths) {
    const srcFile = sourceBranch.files[path];
    if (!srcFile) continue;

    const matchingConflict = pr.conflicts.find((c) => c.filePath === path && c.resolved);
    if (matchingConflict) {
      // Replace the conflicting section inside target or source cleanly
      const baseContent = sourceBranch.files[path].content;
      const mergedContent = baseContent.includes(matchingConflict.theirsContent)
        ? baseContent.replace(matchingConflict.theirsContent, matchingConflict.resolvedContent)
        : matchingConflict.resolvedContent;

      mergedFiles[path] = {
        ...srcFile,
        content: mergedContent,
        updatedAt: timestamp,
        updatedBy: mergedBy,
      };
    } else {
      mergedFiles[path] = {
        ...srcFile,
        updatedAt: timestamp,
      };
    }
  }

  const nextIdx = repo.commits.length + 1;
  const mergeCommitId = `c${nextIdx}`;
  const mergeCommit: GitCommit = {
    id: mergeCommitId,
    shortHash: makeShortHash(nextIdx + 31),
    message: `merge: fusionar PR #${pr.id} (${pr.sourceBranch} -> ${pr.targetBranch})`,
    author: mergedBy,
    branch: pr.targetBranch,
    parentIds: [targetBranch.headCommitId, sourceBranch.headCommitId],
    timestamp,
    filesChanged: changedPaths,
  };

  const nextApprovals = pr.approvals.includes(mergedBy) ? pr.approvals : [...pr.approvals, mergedBy];

  return {
    ...repo,
    branches: {
      ...repo.branches,
      [pr.targetBranch]: {
        ...targetBranch,
        headCommitId: mergeCommitId,
        files: mergedFiles,
      },
      [pr.sourceBranch]: {
        ...sourceBranch,
        isMerged: true,
        files: {
          ...sourceBranch.files,
          ...mergedFiles,
        },
      },
    },
    commits: [...repo.commits, mergeCommit],
    pullRequests: repo.pullRequests.map((item) =>
      item.id === prId
        ? {
            ...item,
            status: 'merged',
            mergedAt: timestamp,
            mergedBy,
            approvals: nextApprovals,
          }
        : item
    ),
    issues: pr.linkedIssueId
      ? repo.issues.map((issue) =>
          issue.id === pr.linkedIssueId ? { ...issue, column: 'done' } : issue
        )
      : repo.issues,
  };
}

export function createReleaseTag(
  repo: RepoState,
  input: { tag: string; title: string; notes: string[]; author: string }
): RepoState {
  const cleanTag = input.tag.trim();
  if (!/^v?\d+\.\d+(\.\d+)?$/.test(cleanTag)) {
    throw new Error('Usa formato de versión semántica como v1.2 o v2.0.');
  }
  const normalizedTag = cleanTag.startsWith('v') ? cleanTag : `v${cleanTag}`;
  if (repo.tags.some((t) => t.tag === normalizedTag)) {
    throw new Error(`El tag ${normalizedTag} ya existe.`);
  }
  if (!input.title.trim()) {
    throw new Error('Ingresa un título para esta versión.');
  }

  const mainBranch = repo.branches.main;
  const cleanNotes = input.notes.map((n) => n.trim()).filter(Boolean);
  const effectiveNotes = cleanNotes.length > 0 ? cleanNotes : [input.title.trim()];

  const newTag: ReleaseTag = {
    tag: normalizedTag,
    title: input.title.trim(),
    commitId: mainBranch.headCommitId,
    author: input.author,
    date: todayIso(),
    notes: effectiveNotes,
  };

  const existingChangelog = mainBranch.files['CHANGELOG.md']?.content ?? '# Registro de Cambios (CHANGELOG)\n';
  const entryMarkdown = `\n## [${normalizedTag}] - ${newTag.date}\n\n### Cambios destacados\n${effectiveNotes
    .map((n) => `- ${n}`)
    .join('\n')}\n`;

  const headerMatch = existingChangelog.match(/^#[^\n]*\n(?:[^\n#]*\n)*/);
  let nextChangelog = '';
  if (headerMatch) {
    const prefix = headerMatch[0].trimEnd();
    const rest = existingChangelog.slice(headerMatch[0].length).trimStart();
    nextChangelog = `${prefix}\n${entryMarkdown}\n${rest}`.trimEnd() + '\n';
  } else {
    nextChangelog = `${entryMarkdown}\n${existingChangelog}`;
  }

  const withChangelog = commitFileChange(repo, {
    branchName: 'main',
    path: 'CHANGELOG.md',
    content: nextChangelog,
    message: `release: documentar ${normalizedTag} en CHANGELOG.md`,
    author: input.author,
  });

  const latestMainCommitId = withChangelog.branches.main.headCommitId;

  return {
    ...withChangelog,
    commits: withChangelog.commits.map((c) =>
      c.id === latestMainCommitId ? { ...c, tag: normalizedTag } : c
    ),
    tags: [...withChangelog.tags, { ...newTag, commitId: latestMainCommitId }],
  };
}

export function evaluateDeliveryReadiness(repo: RepoState): DeliveryCheck[] {
  const mainFiles = repo.branches.main.files;
  const paths = Object.keys(mainFiles);

  const hasDocs = paths.some((p) => p.startsWith('documentos/') && p.endsWith('.md'));
  const hasImages = paths.some((p) => p.startsWith('imagenes/'));
  const hasRefs = paths.some((p) => p.startsWith('referencias/'));
  const readmeLen = mainFiles['README.md']?.content.trim().length ?? 0;
  const hasReadme = readmeLen > 120;

  const hasIssues = repo.issues.length >= 3;
  const doneIssues = repo.issues.filter((i) => i.column === 'done').length;
  const openPRs = repo.pullRequests.filter((p) => p.status === 'open').length;
  const allTasksDone = repo.issues.length > 0 && doneIssues === repo.issues.length && openPRs === 0;

  const featureBranches = Object.keys(repo.branches).filter((b) => b !== 'main');
  const mergedPRs = repo.pullRequests.filter((p) => p.status === 'merged');
  const totalComments = repo.pullRequests.reduce((sum, p) => sum + p.comments.length, 0);
  const unresolvedConflicts = repo.pullRequests.reduce(
    (sum, p) => sum + p.conflicts.filter((c) => !c.resolved).length,
    0
  );

  const hasTags = repo.tags.length >= 2;
  const hasChangelog = Boolean(mainFiles['CHANGELOG.md']?.content.includes('v1.0'));

  return [
    {
      id: 'folders',
      category: 'Estructura',
      label: 'Estructura de carpetas (/documentos, /imagenes, /referencias)',
      detail: `${paths.filter((p) => p.startsWith('documentos/')).length} docs · ${paths.filter((p) => p.startsWith('imagenes/')).length} imágenes · ${paths.filter((p) => p.startsWith('referencias/')).length} referencias`,
      passed: hasDocs && hasImages && hasRefs,
      targetTab: 'repositorio',
    },
    {
      id: 'readme',
      category: 'Estructura',
      label: 'README.md con descripción, uso y guía de contribución',
      detail: hasReadme ? 'Documentado con instrucciones y estructura' : 'Falta completar el README.md',
      passed: hasReadme,
      targetTab: 'repositorio',
    },
    {
      id: 'issues',
      category: 'Gestión',
      label: 'Issues creados por sección del manual',
      detail: `${repo.issues.length} issues registrados en el proyecto`,
      passed: hasIssues,
      targetTab: 'kanban',
    },
    {
      id: 'kanban',
      category: 'Gestión',
      label: 'Tablero Kanban con tareas finalizadas',
      detail: `${doneIssues} de ${repo.issues.length} tareas en Finalizado`,
      passed: allTasksDone,
      targetTab: 'kanban',
    },
    {
      id: 'branches-prs',
      category: 'Colaboración',
      label: 'Ramas por estudiante y Pull Requests revisados',
      detail: `${featureBranches.length} ramas · ${mergedPRs.length} PRs fusionados · ${totalComments} comentarios de revisión`,
      passed: featureBranches.length >= 2 && mergedPRs.length >= 1 && totalComments >= 1,
      targetTab: 'pull-requests',
    },
    {
      id: 'conflicts',
      category: 'Colaboración',
      label: 'Conflictos simples resueltos antes de la entrega',
      detail: unresolvedConflicts === 0 ? 'Sin conflictos pendientes' : `${unresolvedConflicts} conflicto pendiente por resolver en PR`,
      passed: unresolvedConflicts === 0,
      targetTab: 'pull-requests',
    },
    {
      id: 'tags-changelog',
      category: 'Versiones',
      label: 'Etiquetas de versión (v1.0, v1.1...) y CHANGELOG.md',
      detail: `${repo.tags.map((t) => t.tag).join(', ')} documentados`,
      passed: hasTags && hasChangelog,
      targetTab: 'versiones',
    },
    {
      id: 'pdf-ready',
      category: 'Entrega',
      label: 'Manual compilado desde Markdown y listo para PDF',
      detail: `${paths.filter((p) => p.startsWith('documentos/') && p.endsWith('.md')).length} capítulos ensamblados`,
      passed: hasDocs && hasRefs,
      targetTab: 'entrega',
    },
  ];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineMarkdown(text: string): string {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold + italic
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Safe http(s) links
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline underline-offset-2">$1</a>'
  );
  return out;
}

export function renderMarkdownToHtml(
  markdown: string,
  imageResolver?: (src: string) => string | undefined
): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      html.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
      i++;
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Image ![alt](src)
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = escapeHtml(imgMatch[1]);
      const rawSrc = imgMatch[2].trim();
      const resolved = imageResolver ? imageResolver(rawSrc) : undefined;
      const safeSrc = resolved || (rawSrc.startsWith('/src/') ? rawSrc : '');
      if (safeSrc) {
        html.push(
          `<figure class="my-4 print-avoid-break"><img src="${escapeHtml(safeSrc)}" alt="${alt}" referrerpolicy="no-referrer" class="w-full max-h-80 object-cover rounded-lg border border-slate-200" /><figcaption class="mt-1.5 text-xs text-slate-500">${alt}</figcaption></figure>`
        );
      } else {
        html.push(`<p class="text-xs text-slate-500">[Imagen: ${alt} (${escapeHtml(rawSrc)})]</p>`);
      }
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      html.push('<hr />');
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(renderInlineMarkdown(lines[i].trim().replace(/^>\s?/, '')));
        i++;
      }
      html.push(`<blockquote><p>${quoteLines.join(' ')}</p></blockquote>`);
      continue;
    }

    // Markdown table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*[-:]+/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseRow(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineMarkdown(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInlineMarkdown(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      html.push(`<div class="overflow-x-auto print-avoid-break"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
        i++;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^!\[[^\]]*\]\([^)]+\)$/.test(lines[i].trim())
    ) {
      paraLines.push(renderInlineMarkdown(lines[i].trim()));
      i++;
    }
    if (paraLines.length > 0) {
      html.push(`<p>${paraLines.join(' ')}</p>`);
    } else {
      i++;
    }
  }

  return html.join('\n');
}

export function assembleFullManualMarkdown(repo: RepoState): string {
  const mainFiles = repo.branches.main.files;
  const docPaths = Object.keys(mainFiles)
    .filter((p) => p.startsWith('documentos/') && p.endsWith('.md'))
    .sort();
  const refPaths = Object.keys(mainFiles)
    .filter((p) => p.startsWith('referencias/') && p.endsWith('.md'))
    .sort();

  const sections = [...docPaths, ...refPaths].map((path) => mainFiles[path].content.trim());
  const latestTag = repo.tags[repo.tags.length - 1]?.tag ?? 'v1.0';

  return `# Manual Académico Colaborativo (${latestTag})\n\n${sections.join('\n\n---\n\n')}\n`;
}
