import { useState } from 'react';
import { GitBranch, RotateCcw, UserCheck, Plus, X } from 'lucide-react';
import { RepoState } from '../types/repo';

interface WorkspaceToolbarProps {
  repo: RepoState;
  onChangeBranch: (branchName: string) => void;
  onChangeStudent: (studentName: string) => void;
  onCreateBranch: (rawName: string, fromBranch: string) => void;
  onResetRepo: () => void;
}

export function WorkspaceToolbar({
  repo,
  onChangeBranch,
  onChangeStudent,
  onCreateBranch,
  onResetRepo,
}: WorkspaceToolbarProps) {
  const [showNewBranch, setShowNewBranch] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [branchError, setBranchError] = useState('');

  const branchNames = Object.keys(repo.branches);

  const handleSubmitBranch = (e: React.FormEvent) => {
    e.preventDefault();
    setBranchError('');
    try {
      onCreateBranch(newBranchName, repo.activeBranch);
      setNewBranchName('');
      setShowNewBranch(false);
    } catch (err) {
      setBranchError(err instanceof Error ? err.message : 'Error al crear la rama.');
    }
  };

  return (
    <div className="no-print bg-slate-100 border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-3 text-sm min-w-0">
          <div className="text-slate-700 font-medium whitespace-nowrap truncate">
            <span className="font-mono text-xs text-slate-900">{repo.repoName}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
            <span className="text-xs text-slate-600">{repo.ownerGroup}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0 max-w-full">
            <label
              htmlFor="active-branch-select"
              className="text-xs font-medium text-slate-600 flex items-center gap-1 whitespace-nowrap"
            >
              <GitBranch className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              Rama:
            </label>
            <select
              id="active-branch-select"
              value={repo.activeBranch}
              onChange={(e) => onChangeBranch(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-mono text-slate-900 max-w-[155px] sm:max-w-[210px] focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {branchNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setShowNewBranch((v) => !v);
                setBranchError('');
              }}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md inline-flex items-center gap-1 whitespace-nowrap transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Nueva rama
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label
              htmlFor="active-student-select"
              className="text-xs font-medium text-slate-600 flex items-center gap-1 whitespace-nowrap"
            >
              <UserCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              Estudiante:
            </label>
            <select
              id="active-student-select"
              value={repo.activeStudent}
              onChange={(e) => onChangeStudent(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-2 py-1 text-xs text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {repo.members.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetRepo}
          className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md hover:bg-slate-200/60 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Restablecer ejemplo
        </button>
      </div>

      {showNewBranch && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-3 pt-1 border-t border-slate-200/70">
          <form onSubmit={handleSubmitBranch} className="flex flex-wrap items-center gap-2">
            <label htmlFor="new-branch-input" className="text-xs font-medium text-slate-700">
              Crear rama desde <span className="font-mono">{repo.activeBranch}</span>:
            </label>
            <input
              id="new-branch-input"
              type="text"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="ej. feat/anexos-apa"
              className="bg-white border border-slate-300 rounded-md px-3 py-1 text-xs font-mono text-slate-900 w-56 focus-visible:outline-2 focus-visible:outline-blue-700"
            />
            <button
              type="submit"
              className="px-3 py-1 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
            >
              Crear rama
            </button>
            <button
              type="button"
              onClick={() => setShowNewBranch(false)}
              aria-label="Cerrar creación de rama"
              className="p-1 text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
            {branchError && (
              <span role="alert" className="text-xs text-rose-700 font-medium">
                {branchError}
              </span>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
