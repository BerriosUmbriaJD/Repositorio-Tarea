import { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Folder,
  GitCommitHorizontal,
  GitPullRequest,
  Image as ImageIcon,
  Plus,
} from 'lucide-react';
import {
  getBranchChangedPaths,
  getBranchFiles,
  renderMarkdownToHtml,
} from '../lib/repoEngine';
import { RepoFile, RepoState } from '../types/repo';

interface RepoExplorerViewProps {
  repo: RepoState;
  onCommitFile: (input: { path: string; content: string; message: string }) => void;
  onOpenPrFromBranch: (input: {
    title: string;
    description: string;
    sourceBranch: string;
  }) => void;
}

type EditorMode = 'split' | 'edit' | 'preview';

interface FolderGroup {
  folder: string;
  files: RepoFile[];
}

export function RepoExplorerView({
  repo,
  onCommitFile,
  onOpenPrFromBranch,
}: RepoExplorerViewProps) {
  const filesMap = getBranchFiles(repo, repo.activeBranch);
  const sortedPaths = useMemo(() => Object.keys(filesMap).sort(), [filesMap]);

  const [selectedPath, setSelectedPath] = useState<string>('README.md');
  const [draftContent, setDraftContent] = useState<string>('');
  const [commitMsg, setCommitMsg] = useState<string>('');
  const [editorMode, setEditorMode] = useState<EditorMode>('split');
  const [statusNote, setStatusNote] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // New file creation state
  const [creatingFile, setCreatingFile] = useState(false);
  const [newFilePath, setNewFilePath] = useState('documentos/05-conclusiones.md');

  // Quick PR modal state
  const [showPrBox, setShowPrBox] = useState(false);
  const [prTitle, setPrTitle] = useState('');
  const [prDescription, setPrDescription] = useState('');

  const activeFile = filesMap[selectedPath] ?? filesMap[sortedPaths[0]];

  useEffect(() => {
    if (activeFile) {
      setDraftContent(activeFile.content);
      setSelectedPath(activeFile.path);
      setStatusNote(null);
    }
  }, [activeFile?.path, repo.activeBranch, activeFile?.content]);

  const folderGroups = useMemo<FolderGroup[]>(() => {
    const groups: Record<string, RepoFile[]> = {};
    for (const p of sortedPaths) {
      const idx = p.indexOf('/');
      const folder = idx === -1 ? 'Raíz del repositorio' : `/${p.slice(0, idx)}`;
      if (!groups[folder]) groups[folder] = [];
      groups[folder].push(filesMap[p]);
    }
    const order = ['/documentos', '/imagenes', '/referencias', '/.github', 'Raíz del repositorio'];
    return Object.entries(groups)
      .sort(([a], [b]) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
      .map(([folder, files]) => ({ folder, files }));
  }, [sortedPaths, filesMap]);

  const imageResolver = useMemo(() => {
    return (src: string) => {
      const clean = src.replace(/^\.?\//, '');
      return filesMap[clean]?.imageUrl;
    };
  }, [filesMap]);

  const renderedPreview = useMemo(() => {
    if (!activeFile || activeFile.kind === 'image') return '';
    if (activeFile.kind === 'bib') {
      return `<pre><code>${draftContent
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')}</code></pre>`;
    }
    return renderMarkdownToHtml(draftContent, imageResolver);
  }, [activeFile, draftContent, imageResolver]);

  const hasUnsavedChanges = activeFile ? draftContent !== activeFile.content : false;

  const branchChangesVsMain = useMemo(() => {
    if (repo.activeBranch === 'main') return [];
    return getBranchChangedPaths(repo, repo.activeBranch, 'main');
  }, [repo, repo.activeBranch]);

  const handleCommit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFile) return;
    setStatusNote(null);
    try {
      const msg =
        commitMsg.trim() || `docs: actualizar ${activeFile.path}`;
      onCommitFile({
        path: activeFile.path,
        content: draftContent,
        message: msg,
      });
      setCommitMsg('');
      setStatusNote({
        type: 'ok',
        text: `Commit guardado en "${repo.activeBranch}" por ${repo.activeStudent}.`,
      });
    } catch (err) {
      setStatusNote({
        type: 'err',
        text: err instanceof Error ? err.message : 'No se pudo guardar el commit.',
      });
    }
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFilePath.trim().replace(/^\/+/, '');
    if (!clean) return;
    const starter = clean.endsWith('.md')
      ? `# Nuevo documento\n\nRedactado por ${repo.activeStudent} en la rama \`${repo.activeBranch}\`.\n`
      : '';
    try {
      onCommitFile({
        path: clean,
        content: starter,
        message: `docs: crear archivo ${clean}`,
      });
      setSelectedPath(clean);
      setCreatingFile(false);
      setStatusNote({
        type: 'ok',
        text: `Archivo "${clean}" creado en la rama "${repo.activeBranch}".`,
      });
    } catch (err) {
      setStatusNote({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al crear archivo.',
      });
    }
  };

  const handleOpenPr = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      onOpenPrFromBranch({
        title:
          prTitle.trim() ||
          `Actualizar manual desde ${repo.activeBranch}`,
        description:
          prDescription.trim() ||
          `Cambios en ${branchChangesVsMain.join(', ')} preparados por ${repo.activeStudent}.`,
        sourceBranch: repo.activeBranch,
      });
      setShowPrBox(false);
      setPrTitle('');
      setPrDescription('');
    } catch (err) {
      setStatusNote({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al abrir el PR.',
      });
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Estructura y archivos del repositorio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Explora las carpetas del manual, edita documentos Markdown en tu rama y registra commits con trazabilidad.
          </p>
        </div>

        {repo.activeBranch !== 'main' && branchChangesVsMain.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowPrBox((v) => !v);
              setPrTitle(`PR: Cambios de ${repo.activeBranch}`);
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors"
          >
            <GitPullRequest className="w-4 h-4" aria-hidden="true" />
            Abrir Pull Request ({branchChangesVsMain.length} archivo{branchChangesVsMain.length > 1 ? 's' : ''})
          </button>
        )}
      </div>

      {showPrBox && (
        <form
          onSubmit={handleOpenPr}
          className="mb-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Abrir Pull Request: <span className="font-mono">{repo.activeBranch}</span> → <span className="font-mono">main</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowPrBox(false)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="quick-pr-title" className="block text-xs font-medium text-slate-700 mb-1">
                Título del Pull Request
              </label>
              <input
                id="quick-pr-title"
                type="text"
                required
                value={prTitle}
                onChange={(e) => setPrTitle(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="quick-pr-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Resumen de cambios
              </label>
              <input
                id="quick-pr-desc"
                type="text"
                value={prDescription}
                onChange={(e) => setPrDescription(e.target.value)}
                placeholder="Describe qué sección actualizaste..."
                className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm text-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              Crear Pull Request
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Folder Tree Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-xs font-semibold text-slate-700">
              Árbol de archivos ({sortedPaths.length})
            </span>
            <button
              type="button"
              onClick={() => setCreatingFile((v) => !v)}
              className="px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Nuevo archivo
            </button>
          </div>

          {creatingFile && (
            <form
              onSubmit={handleCreateFile}
              className="p-3 border-b border-slate-200 bg-slate-50 space-y-2"
            >
              <label htmlFor="new-file-path" className="block text-xs font-medium text-slate-700">
                Ruta (ej. documentos/05-anexo.md)
              </label>
              <input
                id="new-file-path"
                type="text"
                value={newFilePath}
                onChange={(e) => setNewFilePath(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono text-slate-900"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-3 py-1 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                >
                  Crear
                </button>
                <button
                  type="button"
                  onClick={() => setCreatingFile(false)}
                  className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-100">
            {folderGroups.map((group) => (
              <div key={group.folder} className="py-2.5 px-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 px-1.5 mb-1.5">
                  <Folder className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>{group.folder}</span>
                </div>
                <ul className="space-y-0.5">
                  {group.files.map((file) => {
                    const isSelected = activeFile?.path === file.path;
                    const shortName = file.path.includes('/')
                      ? file.path.split('/').slice(1).join('/')
                      : file.path;
                    return (
                      <li key={file.path}>
                        <button
                          type="button"
                          onClick={() => setSelectedPath(file.path)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-mono flex items-center gap-2 transition-colors ${
                            isSelected
                              ? 'bg-blue-50 text-blue-800 font-medium'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {file.kind === 'image' ? (
                            <ImageIcon className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          )}
                          <span className="truncate">{shortName}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* File Viewer / Editor Pane */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {activeFile && (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
                <div className="min-w-0">
                  <div className="font-mono text-sm font-medium text-slate-900 truncate">
                    {activeFile.path}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    <span>Última edición: {activeFile.updatedBy}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="tabular-nums">{activeFile.updatedAt}</span>
                    {hasUnsavedChanges && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span className="text-amber-700 font-medium">Cambios sin commit</span>
                      </>
                    )}
                  </div>
                </div>

                {activeFile.kind !== 'image' && (
                  <div
                    role="group"
                    aria-label="Modo de visualización del archivo"
                    className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                  >
                    {(
                      [
                        { id: 'split', label: 'Dividido' },
                        { id: 'edit', label: 'Editor' },
                        { id: 'preview', label: 'Vista previa' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setEditorMode(m.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          editorMode === m.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {activeFile.kind === 'image' ? (
                <div className="p-6">
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                    {activeFile.imageUrl ? (
                      <img
                        src={activeFile.imageUrl}
                        alt={activeFile.content}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-[480px] object-contain mx-auto bg-white"
                      />
                    ) : (
                      <div className="h-64 flex flex-col items-center justify-center text-slate-500 gap-2">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-sm">{activeFile.path}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-3">{activeFile.content}</p>
                  <p className="text-xs font-mono text-slate-500 mt-1">
                    Referencia en Markdown: ![Descripción]({activeFile.path})
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className={`grid ${
                      editorMode === 'split' ? 'grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-slate-200' : 'grid-cols-1'
                    }`}
                  >
                    {(editorMode === 'split' || editorMode === 'edit') && (
                      <div className="p-4 flex flex-col">
                        <label
                          htmlFor="file-markdown-editor"
                          className="text-xs font-medium text-slate-500 mb-2"
                        >
                          Contenido fuente ({activeFile.path})
                        </label>
                        <textarea
                          id="file-markdown-editor"
                          value={draftContent}
                          onChange={(e) => setDraftContent(e.target.value)}
                          rows={20}
                          className="w-full font-mono text-xs leading-relaxed text-slate-900 bg-slate-50 border border-slate-200 rounded-lg p-3.5 focus-visible:outline-2 focus-visible:outline-blue-700 resize-y min-h-[420px]"
                        />
                      </div>
                    )}

                    {(editorMode === 'split' || editorMode === 'preview') && (
                      <div className="p-6 overflow-y-auto max-h-[560px]">
                        <div
                          className="manual-prose"
                          dangerouslySetInnerHTML={{ __html: renderedPreview }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Commit Bar */}
                  <form
                    onSubmit={handleCommit}
                    className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center gap-3"
                  >
                    <label htmlFor="commit-message-input" className="sr-only">
                      Mensaje del commit
                    </label>
                    <input
                      id="commit-message-input"
                      type="text"
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                      placeholder={`Mensaje de commit (ej. docs: actualizar ${activeFile.path})`}
                      className="flex-1 min-w-[240px] bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                    >
                      <GitCommitHorizontal className="w-4 h-4" aria-hidden="true" />
                      Guardar commit en {repo.activeBranch}
                    </button>
                  </form>

                  {statusNote && (
                    <div
                      role="status"
                      className={`px-5 py-2.5 text-xs font-medium border-t ${
                        statusNote.type === 'ok'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {statusNote.text}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
