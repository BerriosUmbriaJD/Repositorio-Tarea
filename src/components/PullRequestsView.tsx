import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitMerge,
  GitPullRequest,
  MessageSquare,
} from 'lucide-react';
import { computeLineDiff, getBranchChangedPaths } from '../lib/repoEngine';
import { ConflictHunk, PullRequest, RepoState } from '../types/repo';

interface PullRequestsViewProps {
  repo: RepoState;
  onAddComment: (prId: number, body: string, filePath?: string) => void;
  onToggleApproval: (prId: number) => void;
  onResolveConflict: (input: {
    prId: number;
    hunkId: string;
    strategy: 'ours' | 'theirs' | 'both' | 'custom';
    customContent?: string;
  }) => void;
  onMergePr: (prId: number) => void;
}

export function PullRequestsView({
  repo,
  onAddComment,
  onToggleApproval,
  onResolveConflict,
  onMergePr,
}: PullRequestsViewProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'merged'>('all');
  const [selectedPrId, setSelectedPrId] = useState<number>(
    () => repo.pullRequests.find((p) => p.status === 'open')?.id ?? repo.pullRequests[0]?.id ?? 1
  );
  const [commentText, setCommentText] = useState('');
  const [commentFile, setCommentFile] = useState('');
  const [editingConflictId, setEditingConflictId] = useState<string | null>(null);
  const [customConflictText, setCustomConflictText] = useState('');
  const [actionError, setActionError] = useState('');

  const filteredPrs = useMemo(() => {
    return repo.pullRequests.filter((pr) => {
      if (filterStatus === 'all') return true;
      return pr.status === filterStatus;
    });
  }, [repo.pullRequests, filterStatus]);

  const activePr: PullRequest | undefined =
    repo.pullRequests.find((p) => p.id === selectedPrId) ?? filteredPrs[0];

  const changedPaths = useMemo(() => {
    if (!activePr) return [];
    if (activePr.status === 'merged') {
      return activePr.conflicts.length > 0
        ? Array.from(new Set(activePr.conflicts.map((c) => c.filePath)))
        : repo.commits
            .find((c) => c.message.includes(`PR #${activePr.id}`))
            ?.filesChanged ?? [];
    }
    return getBranchChangedPaths(repo, activePr.sourceBranch, activePr.targetBranch);
  }, [repo, activePr]);

  const unresolvedConflicts = activePr
    ? activePr.conflicts.filter((c) => !c.resolved)
    : [];

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePr) return;
    setActionError('');
    try {
      onAddComment(activePr.id, commentText, commentFile || undefined);
      setCommentText('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Error al publicar comentario.');
    }
  };

  const handleMerge = () => {
    if (!activePr) return;
    setActionError('');
    try {
      onMergePr(activePr.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'No se pudo fusionar el PR.');
    }
  };

  const startManualEdit = (hunk: ConflictHunk) => {
    setEditingConflictId(hunk.id);
    setCustomConflictText(
      hunk.resolved ? hunk.resolvedContent : `${hunk.oursContent}\n\n${hunk.theirsContent}`
    );
  };

  const isApprovedByActive = activePr
    ? activePr.approvals.includes(repo.activeStudent)
    : false;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Pull Requests, revisión y resolución de conflictos
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Revisa cambios entre ramas mediante comentarios de pares, resuelve conflictos simples y fusiona hacia <span className="font-mono">main</span>.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar Pull Requests por estado"
          className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'open', label: 'Abiertos' },
              { id: 'merged', label: 'Fusionados' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                filterStatus === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PR List */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
          {filteredPrs.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 text-center">
              No hay Pull Requests en este filtro.
            </div>
          ) : (
            filteredPrs.map((pr) => {
              const isSelected = activePr?.id === pr.id;
              const pendingConflicts = pr.conflicts.filter((c) => !c.resolved).length;
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => {
                    setSelectedPrId(pr.id);
                    setActionError('');
                  }}
                  className={`w-full text-left p-4 transition-colors block ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <span className="font-mono text-slate-500 tabular-nums">
                      PR #{pr.id}
                    </span>
                    {pr.status === 'merged' ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <GitMerge className="w-3.5 h-3.5" aria-hidden="true" />
                        Fusionado
                      </span>
                    ) : pendingConflicts > 0 ? (
                      <span className="text-amber-700 font-medium inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        Conflicto pendiente
                      </span>
                    ) : (
                      <span className="text-blue-700 font-medium inline-flex items-center gap-1">
                        <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
                        Abierto
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-slate-900 leading-snug">
                    {pr.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    <span>{pr.author}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="font-mono">{pr.sourceBranch}</span>
                    <span aria-hidden="true" className="mx-1">→</span>
                    <span className="font-mono">{pr.targetBranch}</span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* PR Detail */}
        <div className="lg:col-span-8 space-y-5">
          {activePr && (
            <>
              {/* Header Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">
                      <span className="font-mono">PR #{activePr.id}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Autor: {activePr.author}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="font-mono">
                        {activePr.sourceBranch} → {activePr.targetBranch}
                      </span>
                      {activePr.linkedIssueId && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>Cierra Issue #{activePr.linkedIssueId}</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {activePr.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1.5">
                      {activePr.description}
                    </p>
                  </div>

                  {activePr.status === 'open' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleApproval(activePr.id)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                          isApprovedByActive
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isApprovedByActive
                          ? `Aprobado por ${repo.activeStudent}`
                          : `Aprobar como ${repo.activeStudent}`}
                      </button>

                      <button
                        type="button"
                        onClick={handleMerge}
                        disabled={unresolvedConflicts.length > 0}
                        className={`px-4 py-2 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          unresolvedConflicts.length > 0
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                      >
                        <GitMerge className="w-4 h-4" aria-hidden="true" />
                        Fusionar en {activePr.targetBranch}
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span>
                    Aprobaciones:{' '}
                    {activePr.approvals.length > 0
                      ? activePr.approvals.join(', ')
                      : 'Ninguna todavía'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {activePr.comments.length} comentarios de revisión
                  </span>
                  {activePr.status === 'merged' && activePr.mergedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">
                        Fusionado por {activePr.mergedBy} ({activePr.mergedAt})
                      </span>
                    </>
                  )}
                </div>

                {actionError && (
                  <div role="alert" className="text-xs font-medium text-rose-700">
                    {actionError}
                  </div>
                )}
              </div>

              {/* Conflict Resolution Workbench */}
              {activePr.conflicts.length > 0 && (
                <div className="bg-white border border-amber-300 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
                      <span>
                        {unresolvedConflicts.length > 0
                          ? `Conflicto de fusión detectado (${unresolvedConflicts.length} pendiente)`
                          : 'Conflictos resueltos — listo para fusionar'}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-amber-800">
                      {activePr.conflicts[0].filePath}
                    </span>
                  </div>

                  <div className="p-5 space-y-5">
                    {activePr.conflicts.map((hunk) => (
                      <div key={hunk.id} className="space-y-3">
                        <p className="text-xs text-slate-600">
                          Ambas ramas modificaron la misma sección en{' '}
                          <span className="font-mono text-slate-900">{hunk.filePath}</span>. Elige qué versión conservar o combínalas manualmente.
                        </p>

                        {!hunk.resolved && editingConflictId !== hunk.id && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                              <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 text-xs font-mono font-medium text-slate-700">
                                {'<<<<<<< '} {hunk.oursLabel}
                              </div>
                              <pre className="p-3 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed bg-white">
                                {hunk.oursContent}
                              </pre>
                            </div>

                            <div className="border border-blue-200 rounded-lg overflow-hidden">
                              <div className="px-3 py-2 bg-blue-50 border-b border-blue-200 text-xs font-mono font-medium text-blue-900">
                                {'>>>>>>> '} {hunk.theirsLabel}
                              </div>
                              <pre className="p-3 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed bg-white">
                                {hunk.theirsContent}
                              </pre>
                            </div>
                          </div>
                        )}

                        {editingConflictId === hunk.id && (
                          <div className="space-y-2">
                            <label
                              htmlFor={`edit-conflict-${hunk.id}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              Edición manual del bloque unificado:
                            </label>
                            <textarea
                              id={`edit-conflict-${hunk.id}`}
                              rows={8}
                              value={customConflictText}
                              onChange={(e) => setCustomConflictText(e.target.value)}
                              className="w-full font-mono text-xs border border-slate-300 rounded-lg p-3 text-slate-900"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onResolveConflict({
                                    prId: activePr.id,
                                    hunkId: hunk.id,
                                    strategy: 'custom',
                                    customContent: customConflictText,
                                  });
                                  setEditingConflictId(null);
                                }}
                                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                              >
                                Guardar resolución manual
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingConflictId(null)}
                                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}

                        {hunk.resolved && editingConflictId !== hunk.id && (
                          <div className="border border-emerald-200 rounded-lg overflow-hidden">
                            <div className="px-3 py-2 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between text-xs text-emerald-800 font-medium">
                              <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Conflicto resuelto
                              </span>
                              {activePr.status === 'open' && (
                                <button
                                  type="button"
                                  onClick={() => startManualEdit(hunk)}
                                  className="underline hover:text-emerald-950"
                                >
                                  Editar resolución
                                </button>
                              )}
                            </div>
                            <pre className="p-3 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed bg-white">
                              {hunk.resolvedContent}
                            </pre>
                          </div>
                        )}

                        {activePr.status === 'open' && editingConflictId !== hunk.id && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                onResolveConflict({
                                  prId: activePr.id,
                                  hunkId: hunk.id,
                                  strategy: 'ours',
                                })
                              }
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                            >
                              Aceptar main
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onResolveConflict({
                                  prId: activePr.id,
                                  hunkId: hunk.id,
                                  strategy: 'theirs',
                                })
                              }
                              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                            >
                              Aceptar rama entrante
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onResolveConflict({
                                  prId: activePr.id,
                                  hunkId: hunk.id,
                                  strategy: 'both',
                                })
                              }
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                            >
                              Combinar ambos
                            </button>
                            <button
                              type="button"
                              onClick={() => startManualEdit(hunk)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                            >
                              Editar manualmente
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diff Viewer */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Archivos modificados ({changedPaths.length})
                  </h3>
                  <span className="text-xs font-mono text-slate-500">
                    {activePr.targetBranch}..{activePr.sourceBranch}
                  </span>
                </div>

                {activePr.status === 'merged' ? (
                  <div className="p-5 text-xs text-slate-600 space-y-2">
                    <p>
                      Este Pull Request ya fue fusionado en <span className="font-mono text-slate-900">{activePr.targetBranch}</span>. Archivos integrados:
                    </p>
                    <ul className="list-disc pl-5 font-mono text-slate-800 space-y-1">
                      {changedPaths.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                ) : changedPaths.length === 0 ? (
                  <div className="p-5 text-xs text-slate-500">
                    Sin diferencias pendientes.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {changedPaths.map((path) => {
                      const baseText =
                        repo.branches[activePr.targetBranch]?.files[path]?.content ?? '';
                      const headText =
                        repo.branches[activePr.sourceBranch]?.files[path]?.content ?? '';
                      const diffLines = computeLineDiff(baseText, headText);
                      const changedOnly = diffLines.filter((d) => d.type !== 'unchanged');

                      return (
                        <div key={path}>
                          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 font-mono text-xs font-medium text-slate-800 flex items-center justify-between">
                            <span>{path}</span>
                            <span className="text-slate-500 tabular-nums">
                              +{diffLines.filter((d) => d.type === 'added').length} / -
                              {diffLines.filter((d) => d.type === 'removed').length}
                            </span>
                          </div>
                          <div className="max-h-72 overflow-y-auto font-mono text-xs">
                            {(changedOnly.length > 0 ? diffLines : diffLines.slice(0, 12)).map(
                              (line, idx) => (
                                <div
                                  key={idx}
                                  className={`px-4 py-0.5 flex gap-3 whitespace-pre-wrap ${
                                    line.type === 'added'
                                      ? 'bg-emerald-50 text-emerald-950'
                                      : line.type === 'removed'
                                      ? 'bg-rose-50 text-rose-950'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  <span className="w-8 shrink-0 text-right text-slate-400 select-none tabular-nums">
                                    {line.oldLine ?? ''}
                                  </span>
                                  <span className="w-8 shrink-0 text-right text-slate-400 select-none tabular-nums">
                                    {line.newLine ?? ''}
                                  </span>
                                  <span className="w-4 shrink-0 select-none">
                                    {line.type === 'added'
                                      ? '+'
                                      : line.type === 'removed'
                                      ? '-'
                                      : ' '}
                                  </span>
                                  <span className="flex-1">{line.text || ' '}</span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Peer Review Comments */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Comentarios de revisión ({activePr.comments.length})
                  </h3>
                </div>

                <div className="divide-y divide-slate-100">
                  {activePr.comments.length === 0 ? (
                    <div className="p-5 text-xs text-slate-500">
                      Todavía no hay comentarios de revisión en este Pull Request.
                    </div>
                  ) : (
                    activePr.comments.map((cm) => (
                      <div key={cm.id} className="p-4 space-y-1">
                        <div className="text-xs text-slate-500">
                          <span className="font-semibold text-slate-900">{cm.author}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="tabular-nums">{cm.timestamp}</span>
                          {cm.filePath && (
                            <>
                              <span aria-hidden="true" className="mx-1.5">·</span>
                              <span className="font-mono text-slate-600">{cm.filePath}</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{cm.body}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handlePostComment}
                  className="p-4 border-t border-slate-200 bg-slate-50 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="pr-comment-textarea"
                      className="text-xs font-medium text-slate-700"
                    >
                      Añadir revisión como <span className="font-semibold">{repo.activeStudent}</span>
                    </label>
                    {changedPaths.length > 0 && (
                      <select
                        aria-label="Archivo comentado (opcional)"
                        value={commentFile}
                        onChange={(e) => setCommentFile(e.target.value)}
                        className="text-xs font-mono border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-700"
                      >
                        <option value="">Comentario general del PR</option>
                        {changedPaths.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <textarea
                    id="pr-comment-textarea"
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Escribe sugerencias de estilo APA, ortografía o validación del cambio..."
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                    >
                      Publicar comentario
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
