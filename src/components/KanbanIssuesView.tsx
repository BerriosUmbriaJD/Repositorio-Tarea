import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react';
import { KanbanColumn, RepoState } from '../types/repo';

interface KanbanIssuesViewProps {
  repo: RepoState;
  onCreateIssue: (input: {
    title: string;
    section: string;
    assignee: string;
    description: string;
    linkedBranch?: string;
  }) => void;
  onMoveIssue: (issueId: number, targetColumn: KanbanColumn) => void;
}

const COLUMNS: { id: KanbanColumn; label: string }[] = [
  { id: 'todo', label: 'Por hacer' },
  { id: 'in_progress', label: 'En progreso' },
  { id: 'in_review', label: 'En revisión' },
  { id: 'done', label: 'Finalizado' },
];

export function KanbanIssuesView({
  repo,
  onCreateIssue,
  onMoveIssue,
}: KanbanIssuesViewProps) {
  const [filterAssignee, setFilterAssignee] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNewForm, setShowNewForm] = useState(false);

  const [title, setTitle] = useState('');
  const [section, setSection] = useState('Formato APA');
  const [assignee, setAssignee] = useState(repo.activeStudent);
  const [description, setDescription] = useState('');
  const [linkedBranch, setLinkedBranch] = useState('');
  const [formError, setFormError] = useState('');

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return repo.issues.filter((issue) => {
      if (filterAssignee !== 'todos' && issue.assignee !== filterAssignee) {
        return false;
      }
      if (
        q &&
        !issue.title.toLowerCase().includes(q) &&
        !issue.section.toLowerCase().includes(q) &&
        !issue.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [repo.issues, filterAssignee, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      onCreateIssue({
        title,
        section,
        assignee,
        description,
        linkedBranch: linkedBranch || undefined,
      });
      setTitle('');
      setDescription('');
      setLinkedBranch('');
      setShowNewForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al crear Issue.');
    }
  };

  const doneCount = repo.issues.filter((i) => i.column === 'done').length;

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Issues y tablero Kanban del proyecto
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Planifica cada sección del manual mediante Issues y mueve las tarjetas hasta completar la entrega ({doneCount} de {repo.issues.length} finalizadas).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowNewForm((v) => !v);
            setFormError('');
          }}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-2 whitespace-nowrap transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Nuevo Issue
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="kanban-search" className="sr-only">
            Buscar issues
          </label>
          <input
            id="kanban-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar por título o sección..."
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm text-slate-900 w-64 focus-visible:outline-2 focus-visible:outline-blue-700"
          />

          <div className="flex items-center gap-2">
            <label htmlFor="kanban-assignee-filter" className="text-xs font-medium text-slate-600">
              Responsable:
            </label>
            <select
              id="kanban-assignee-filter"
              value={filterAssignee}
              onChange={(e) => setFilterAssignee(e.target.value)}
              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 bg-white"
            >
              <option value="todos">Todos los estudiantes</option>
              {repo.members.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          Mostrando {filteredIssues.length} de {repo.issues.length} issues
        </div>
      </div>

      {/* Create Issue Panel */}
      {showNewForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-5 mb-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Crear nuevo Issue en el repositorio
            </h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              aria-label="Cerrar formulario de Issue"
              className="p-1 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="issue-title-input" className="block text-xs font-medium text-slate-700 mb-1">
                Título del Issue
              </label>
              <input
                id="issue-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ej. Sección: Ejemplos de tablas y figuras en APA 7"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="issue-section-input" className="block text-xs font-medium text-slate-700 mb-1">
                Sección del manual
              </label>
              <select
                id="issue-section-input"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="Presentación">Presentación</option>
                <option value="Herramientas colaborativas">Herramientas colaborativas</option>
                <option value="Formato APA">Formato APA</option>
                <option value="Referencias">Referencias</option>
                <option value="Estructura">Estructura</option>
                <option value="Entrega final">Entrega final</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="issue-assignee-select" className="block text-xs font-medium text-slate-700 mb-1">
                Estudiante asignado
              </label>
              <select
                id="issue-assignee-select"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
              >
                {repo.members.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue-branch-select" className="block text-xs font-medium text-slate-700 mb-1">
                Rama asociada (opcional)
              </label>
              <select
                id="issue-branch-select"
                value={linkedBranch}
                onChange={(e) => setLinkedBranch(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono text-slate-900 bg-white"
              >
                <option value="">Sin rama asignada</option>
                {Object.keys(repo.branches)
                  .filter((b) => b !== 'main')
                  .map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue-desc-input" className="block text-xs font-medium text-slate-700 mb-1">
                Criterios / Descripción
              </label>
              <input
                id="issue-desc-input"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalle breve de la tarea..."
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
            >
              Crear Issue
            </button>
          </div>
        </form>
      )}

      {/* 4-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col, colIndex) => {
          const cards = filteredIssues.filter((i) => i.column === col.id);
          return (
            <div
              key={col.id}
              data-testid={`kanban-col-${col.id}`}
              className="bg-slate-100 border border-slate-200 rounded-xl p-3.5 min-h-[360px]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  {col.label}
                </h2>
                <span className="text-xs font-mono font-medium text-slate-600 tabular-nums">
                  {cards.length}
                </span>
              </div>

              {cards.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Sin tareas en {col.label.toLowerCase()}.
                </div>
              ) : (
                <div className="space-y-3">
                  {cards.map((issue) => {
                    const prevCol = colIndex > 0 ? COLUMNS[colIndex - 1] : null;
                    const nextCol =
                      colIndex < COLUMNS.length - 1 ? COLUMNS[colIndex + 1] : null;
                    return (
                      <article
                        key={issue.id}
                        className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2"
                      >
                        <div className="text-xs text-slate-500">
                          <span className="font-mono font-medium text-slate-700 tabular-nums">
                            #{issue.id}
                          </span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>{issue.section}</span>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span>{issue.assignee}</span>
                        </div>

                        <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                          {issue.title}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {issue.description}
                        </p>

                        {issue.linkedBranch && (
                          <div className="text-xs font-mono text-slate-600 pt-0.5 truncate">
                            Rama: {issue.linkedBranch}
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {prevCol && (
                              <button
                                type="button"
                                onClick={() => onMoveIssue(issue.id, prevCol.id)}
                                aria-label={`Mover issue #${issue.id} a ${prevCol.label}`}
                                title={`Mover a ${prevCol.label}`}
                                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded border border-slate-200"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                            {nextCol && (
                              <button
                                type="button"
                                onClick={() => onMoveIssue(issue.id, nextCol.id)}
                                aria-label={`Mover issue #${issue.id} a ${nextCol.label}`}
                                title={`Mover a ${nextCol.label}`}
                                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded border border-slate-200"
                              >
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          <label htmlFor={`move-issue-${issue.id}`} className="sr-only">
                            Estado de issue #{issue.id}
                          </label>
                          <select
                            id={`move-issue-${issue.id}`}
                            value={issue.column}
                            onChange={(e) =>
                              onMoveIssue(issue.id, e.target.value as KanbanColumn)
                            }
                            className="text-xs border border-slate-200 rounded px-2 py-1 text-slate-700 bg-slate-50"
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
