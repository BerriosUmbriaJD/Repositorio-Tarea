import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileDown,
  Printer,
} from 'lucide-react';
import {
  assembleFullManualMarkdown,
  evaluateDeliveryReadiness,
  renderMarkdownToHtml,
} from '../lib/repoEngine';
import { exportRepositoryZip } from '../lib/zipExport';
import { AppTab, RepoState } from '../types/repo';

interface DeliveryPdfViewProps {
  repo: RepoState;
  onNavigateTab: (tab: AppTab) => void;
}

export function DeliveryPdfView({ repo, onNavigateTab }: DeliveryPdfViewProps) {
  const [downloadingZip, setDownloadingZip] = useState(false);

  const checks = useMemo(() => evaluateDeliveryReadiness(repo), [repo]);
  const passedCount = checks.filter((c) => c.passed).length;

  const mainFiles = repo.branches.main.files;
  const latestTag = repo.tags[repo.tags.length - 1];

  const orderedManualFiles = useMemo(() => {
    const docs = Object.keys(mainFiles)
      .filter((p) => p.startsWith('documentos/') && p.endsWith('.md'))
      .sort();
    const refs = Object.keys(mainFiles)
      .filter((p) => p.startsWith('referencias/') && p.endsWith('.md'))
      .sort();
    return [...docs, ...refs].map((p) => mainFiles[p]);
  }, [mainFiles]);

  const imageResolver = useMemo(() => {
    return (src: string) => {
      const clean = src.replace(/^\.?\//, '');
      return mainFiles[clean]?.imageUrl;
    };
  }, [mainFiles]);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await exportRepositoryZip(repo);
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const md = assembleFullManualMarkdown(repo);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Manual_Academico_${latestTag?.tag ?? 'v1.0'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Delivery Controls & Readiness Checklist (hidden on print) */}
      <div className="no-print space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Entrega final, compilación PDF y paquete GitHub
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Verifica todos los criterios de entrega y exporta el manual compilado en PDF o el repositorio completo en ZIP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              Descargar Markdown
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              {downloadingZip ? 'Empaquetando...' : 'Descargar Repositorio (.zip)'}
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Imprimir / Guardar PDF
            </button>
          </div>
        </div>

        {/* Verification Matrix */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Lista de verificación para entrega final
            </h2>
            <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
              {passedCount} de {checks.length} requisitos cumplidos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200">
            {checks.map((item) => (
              <div
                key={item.id}
                className="bg-white p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {item.passed ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900">
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>{item.category}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{item.detail}</span>
                    </div>
                  </div>
                </div>

                {!item.passed && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(item.targetTab)}
                    className="px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded border border-blue-200 whitespace-nowrap shrink-0"
                  >
                    Completar
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Compiled Printable Academic Manual */}
      <article className="print-only-full bg-white border border-slate-200 rounded-xl max-w-4xl mx-auto p-8 sm:p-12 space-y-10">
        {/* Institutional Cover Page */}
        <div className="pb-10 border-b border-slate-200 print-break-after">
          <p className="text-xs font-medium text-slate-500 mb-3">
            {repo.ownerGroup} · Repositorio {repo.repoName}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 text-balance leading-tight">
            Manual Académico Colaborativo de Redacción y Trabajo en GitHub
          </h2>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            Documento maestro compilado desde la rama <span className="font-mono text-slate-800">main</span> integrando normas de formato APA (7.ª edición), herramientas colaborativas, flujo de Pull Requests y referencias bibliográficas.
          </p>

          <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-500">Versión etiquetada</div>
              <div className="font-mono font-semibold text-slate-900 mt-0.5">
                {latestTag?.tag ?? 'v1.0'} ({latestTag?.date ?? '2026-11-28'})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Autores colaboradores</div>
              <div className="text-slate-900 font-medium mt-0.5">
                {repo.members.map((m) => m.name).join(', ')}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Capítulos incluidos</div>
              <div className="font-mono text-slate-900 mt-0.5 tabular-nums">
                {orderedManualFiles.length} documentos compilados
              </div>
            </div>
          </div>

          {/* Table of Contents */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
              Índice de contenidos
            </h3>
            <ol className="space-y-1.5 text-sm text-slate-700">
              {orderedManualFiles.map((file, idx) => {
                const heading =
                  file.content.match(/^#\s+(.+)$/m)?.[1] ?? file.path;
                return (
                  <li key={file.path} className="flex items-baseline justify-between gap-4">
                    <span>
                      <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {heading}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {file.path}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Chapters */}
        <div className="space-y-10">
          {orderedManualFiles.map((file) => {
            const html = renderMarkdownToHtml(file.content, imageResolver);
            return (
              <div
                key={file.path}
                className="pb-8 border-b border-slate-200 last:border-b-0"
              >
                <div className="text-xs font-mono text-slate-400 mb-2">
                  Fuente: {file.path} · Actualizado por {file.updatedBy}
                </div>
                <div
                  className="manual-prose"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
