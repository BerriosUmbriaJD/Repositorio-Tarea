import { useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import { renderMarkdownToHtml } from '../lib/repoEngine';
import { RepoState } from '../types/repo';

interface HistoryVersionsViewProps {
  repo: RepoState;
  onCreateTag: (input: { tag: string; title: string; notes: string[] }) => void;
}

export function HistoryVersionsView({ repo, onCreateTag }: HistoryVersionsViewProps) {
  const [tagName, setTagName] = useState('v1.2');
  const [tagTitle, setTagTitle] = useState('Versión revisada para entrega final');
  const [tagNotesRaw, setTagNotesRaw] = useState(
    'Integración de herramientas colaborativas y resolución de conflictos\nVerificación final de citas APA y compilación en PDF'
  );
  const [tagError, setTagError] = useState('');
  const [tagSuccess, setTagSuccess] = useState('');

  const changelogContent = repo.branches.main.files['CHANGELOG.md']?.content ?? '';
  const changelogHtml = useMemo(
    () => renderMarkdownToHtml(changelogContent),
    [changelogContent]
  );

  // Ordered newest first for reading
  const commitsNewestFirst = useMemo(
    () => [...repo.commits].reverse(),
    [repo.commits]
  );

  // Compute lane index for each branch so the SVG graph lines connect accurately
  const branchLanes = useMemo(() => {
    const lanes: Record<string, number> = { main: 0 };
    let nextLane = 1;
    for (const c of repo.commits) {
      if (lanes[c.branch] === undefined) {
        lanes[c.branch] = nextLane++;
      }
    }
    return lanes;
  }, [repo.commits]);

  const laneColors = ['#1d4ed8', '#047857', '#b45309', '#6d28d9', '#be123c'];

  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    setTagError('');
    setTagSuccess('');
    try {
      const notes = tagNotesRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      onCreateTag({ tag: tagName, title: tagTitle, notes });
      setTagSuccess(`Etiqueta ${tagName} creada y registrada en CHANGELOG.md.`);
      const match = tagName.match(/v?(\d+)\.(\d+)/);
      if (match) {
        setTagName(`v${match[1]}.${Number(match[2]) + 1}`);
      }
    } catch (err) {
      setTagError(err instanceof Error ? err.message : 'No se pudo crear el tag.');
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Historial del repositorio, etiquetas y CHANGELOG
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Consulta el grafo completo de commits, fusiones entre ramas, versiones etiquetadas (<span className="font-mono">v1.0</span>, <span className="font-mono">v1.1</span>...) y el registro en <span className="font-mono">CHANGELOG.md</span>.
        </p>
      </div>

      {/* Commit Graph & History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Historial completo de commits ({repo.commits.length})
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            {Object.entries(branchLanes).map(([branch, lane]) => (
              <span key={branch} className="inline-flex items-center gap-1.5 font-mono">
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: laneColors[lane % laneColors.length] }}
                />
                {branch}
              </span>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {commitsNewestFirst.map((commit) => {
            const lane = branchLanes[commit.branch] ?? 0;
            const color = laneColors[lane % laneColors.length];
            const totalLanes = Math.max(2, Object.keys(branchLanes).length);
            const svgWidth = totalLanes * 22 + 12;
            const mergedParent =
              commit.parentIds.length > 1
                ? repo.commits.find((c) => c.id === commit.parentIds[1])
                : undefined;
            const mergedSourceLane = mergedParent
              ? branchLanes[mergedParent.branch] ?? lane + 1
              : lane + 1;
            const mergedColor =
              laneColors[mergedSourceLane % laneColors.length];

            return (
              <div
                key={commit.id}
                className="px-5 py-3 flex items-center gap-4 hover:bg-slate-50/70 transition-colors"
              >
                {/* Graph Lane Indicator */}
                <svg
                  width={svgWidth}
                  height={32}
                  viewBox={`0 0 ${svgWidth} 32`}
                  aria-hidden="true"
                  className="shrink-0"
                >
                  {Object.values(branchLanes).map((ln) => (
                    <line
                      key={ln}
                      x1={12 + ln * 22}
                      y1={0}
                      x2={12 + ln * 22}
                      y2={32}
                      stroke="#e2e8f0"
                      strokeWidth={2}
                    />
                  ))}
                  {commit.parentIds.length > 1 && (
                    <path
                      d={`M ${12 + lane * 22} 16 C ${12 + lane * 22 + 18} 16, ${
                        12 + mergedSourceLane * 22
                      } 22, ${12 + mergedSourceLane * 22} 32`}
                      fill="none"
                      stroke={mergedColor}
                      strokeWidth={1.75}
                    />
                  )}
                  <circle
                    cx={12 + lane * 22}
                    cy={16}
                    r={5}
                    fill={color}
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                </svg>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {commit.message}
                    </span>
                    {commit.tag && (
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-blue-700">
                        <Tag className="w-3 h-3" aria-hidden="true" />
                        {commit.tag}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    <span className="font-mono text-slate-700">{commit.shortHash}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{commit.author}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="font-mono">{commit.branch}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="tabular-nums">{commit.timestamp}</span>
                  </div>
                </div>

                <div className="hidden md:block text-right text-xs font-mono text-slate-500 max-w-xs truncate">
                  {commit.filesChanged.join(', ')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tags & Changelog Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Release Tags & Creator */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Versiones etiquetadas (Tags)
            </h2>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {[...repo.tags].reverse().map((rel) => (
                <div key={rel.tag} className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-blue-800">
                      {rel.tag}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {rel.date} · {rel.author}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{rel.title}</div>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-0.5">
                    {rel.notes.map((n, idx) => (
                      <li key={idx}>{n}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateTag}
            className="pt-4 border-t border-slate-200 space-y-3"
          >
            <h3 className="font-display text-sm font-bold text-slate-900">
              Etiquetar nueva versión en main
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="tag-version-input" className="block text-xs font-medium text-slate-700 mb-1">
                  Etiqueta
                </label>
                <input
                  id="tag-version-input"
                  type="text"
                  value={tagName}
                  onChange={(e) => setTagName(e.target.value)}
                  className="w-full font-mono text-sm border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="tag-title-input" className="block text-xs font-medium text-slate-700 mb-1">
                  Título de la versión
                </label>
                <input
                  id="tag-title-input"
                  type="text"
                  value={tagTitle}
                  onChange={(e) => setTagTitle(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="tag-notes-input" className="block text-xs font-medium text-slate-700 mb-1">
                Cambios para CHANGELOG.md (una línea por punto)
              </label>
              <textarea
                id="tag-notes-input"
                rows={3}
                value={tagNotesRaw}
                onChange={(e) => setTagNotesRaw(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 text-slate-900"
              />
            </div>

            {tagError && (
              <p role="alert" className="text-xs font-medium text-rose-700">
                {tagError}
              </p>
            )}
            {tagSuccess && (
              <p role="status" className="text-xs font-medium text-emerald-700">
                {tagSuccess}
              </p>
            )}

            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              Crear tag y actualizar CHANGELOG.md
            </button>
          </form>
        </div>

        {/* Right: Live CHANGELOG.md */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
            <span className="font-mono text-sm font-semibold text-slate-900">
              CHANGELOG.md
            </span>
            <span className="text-xs text-slate-500">
              Sincronizado con la rama main
            </span>
          </div>
          <div
            className="manual-prose"
            dangerouslySetInnerHTML={{ __html: changelogHtml }}
          />
        </div>
      </div>
    </section>
  );
}
