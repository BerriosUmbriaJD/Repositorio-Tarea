import { useEffect, useState } from 'react';
import { DeliveryPdfView } from './components/DeliveryPdfView';
import { HistoryVersionsView } from './components/HistoryVersionsView';
import { KanbanIssuesView } from './components/KanbanIssuesView';
import { PullRequestsView } from './components/PullRequestsView';
import { RepoExplorerView } from './components/RepoExplorerView';
import { TopHeader } from './components/TopHeader';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { createSeedRepo } from './data/seedRepo';
import {
  addPRComment,
  commitFileChange,
  createBranch,
  createIssue,
  createReleaseTag,
  mergePullRequest,
  moveIssueColumn,
  openPullRequest,
  resolveConflictHunk,
  togglePRApproval,
} from './lib/repoEngine';
import { AppTab, KanbanColumn, RepoState } from './types/repo';

const STORAGE_KEY = 'manualgit-repo-state-v1';

function loadInitialRepo(): RepoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RepoState;
      if (parsed && parsed.branches && parsed.branches.main) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed repo
  }
  return createSeedRepo();
}

export default function App() {
  const [repo, setRepo] = useState<RepoState>(() => loadInitialRepo());
  const [activeTab, setActiveTab] = useState<AppTab>('repositorio');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(repo));
    } catch {
      // Ignore storage quota issues
    }
  }, [repo]);

  const openPrCount = repo.pullRequests.filter((p) => p.status === 'open').length;

  const handleResetRepo = () => {
    const fresh = createSeedRepo();
    setRepo(fresh);
  };

  const handleExportPdfAction = () => {
    if (activeTab === 'entrega') {
      window.print();
    } else {
      setActiveTab('entrega');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportPdf={handleExportPdfAction}
        openPrCount={openPrCount}
      />

      <WorkspaceToolbar
        repo={repo}
        onChangeBranch={(branchName) =>
          setRepo((prev) => ({ ...prev, activeBranch: branchName }))
        }
        onChangeStudent={(studentName) =>
          setRepo((prev) => ({ ...prev, activeStudent: studentName }))
        }
        onCreateBranch={(rawName, fromBranch) =>
          setRepo((prev) => createBranch(prev, { rawName, fromBranch, author: prev.activeStudent }).repo)
        }
        onResetRepo={handleResetRepo}
      />

      <main className="flex-1">
        {activeTab === 'repositorio' && (
          <RepoExplorerView
            repo={repo}
            onCommitFile={({ path, content, message }) =>
              setRepo((prev) =>
                commitFileChange(prev, {
                  branchName: prev.activeBranch,
                  path,
                  content,
                  message,
                  author: prev.activeStudent,
                })
              )
            }
            onOpenPrFromBranch={({ title, description, sourceBranch }) => {
              setRepo((prev) => {
                const { repo: next } = openPullRequest(prev, {
                  title,
                  description,
                  sourceBranch,
                  author: prev.activeStudent,
                });
                return next;
              });
              setActiveTab('pull-requests');
            }}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanIssuesView
            repo={repo}
            onCreateIssue={(input) =>
              setRepo((prev) => createIssue(prev, input))
            }
            onMoveIssue={(issueId: number, targetColumn: KanbanColumn) =>
              setRepo((prev) => moveIssueColumn(prev, issueId, targetColumn))
            }
          />
        )}

        {activeTab === 'pull-requests' && (
          <PullRequestsView
            repo={repo}
            onAddComment={(prId, body, filePath) =>
              setRepo((prev) =>
                addPRComment(prev, {
                  prId,
                  author: prev.activeStudent,
                  body,
                  filePath,
                })
              )
            }
            onToggleApproval={(prId) =>
              setRepo((prev) => togglePRApproval(prev, prId, prev.activeStudent))
            }
            onResolveConflict={({ prId, hunkId, strategy, customContent }) =>
              setRepo((prev) =>
                resolveConflictHunk(prev, {
                  prId,
                  hunkId,
                  strategy,
                  customContent,
                  resolvedBy: prev.activeStudent,
                })
              )
            }
            onMergePr={(prId) =>
              setRepo((prev) => mergePullRequest(prev, prId, prev.activeStudent))
            }
          />
        )}

        {activeTab === 'versiones' && (
          <HistoryVersionsView
            repo={repo}
            onCreateTag={({ tag, title, notes }) =>
              setRepo((prev) =>
                createReleaseTag(prev, {
                  tag,
                  title,
                  notes,
                  author: prev.activeStudent,
                })
              )
            }
          />
        )}

        {activeTab === 'entrega' && (
          <DeliveryPdfView repo={repo} onNavigateTab={setActiveTab} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            ManualGit · {repo.repoName} · {repo.ownerGroup}
          </span>
          <span>
            Flujo colaborativo: Estructura · Issues & Kanban · Ramas & PRs · Tags & CHANGELOG · Entrega PDF
          </span>
        </div>
      </footer>
    </div>
  );
}
