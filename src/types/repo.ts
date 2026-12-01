export type AppTab =
  | 'repositorio'
  | 'kanban'
  | 'pull-requests'
  | 'versiones'
  | 'entrega';

export type KanbanColumn = 'todo' | 'in_progress' | 'in_review' | 'done';

export interface StudentMember {
  id: string;
  name: string;
  role: string;
  handle: string;
}

export interface RepoFile {
  path: string;
  content: string;
  kind: 'markdown' | 'image' | 'bib' | 'config';
  imageUrl?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface GitCommit {
  id: string;
  shortHash: string;
  message: string;
  author: string;
  branch: string;
  parentIds: string[];
  timestamp: string;
  filesChanged: string[];
  tag?: string;
}

export interface Branch {
  name: string;
  headCommitId: string;
  author: string;
  isDefault?: boolean;
  isMerged?: boolean;
  files: Record<string, RepoFile>;
}

export interface Issue {
  id: number;
  title: string;
  section: string;
  assignee: string;
  description: string;
  column: KanbanColumn;
  linkedBranch?: string;
  createdAt: string;
}

export interface PRComment {
  id: string;
  author: string;
  body: string;
  timestamp: string;
  filePath?: string;
}

export interface ConflictHunk {
  id: string;
  filePath: string;
  contextBefore: string;
  oursLabel: string;
  oursContent: string;
  theirsLabel: string;
  theirsContent: string;
  contextAfter: string;
  resolved: boolean;
  resolvedContent: string;
  resolutionStrategy?: 'ours' | 'theirs' | 'both' | 'custom';
}

export interface PullRequest {
  id: number;
  title: string;
  description: string;
  sourceBranch: string;
  targetBranch: string;
  author: string;
  status: 'open' | 'merged' | 'closed';
  createdAt: string;
  mergedAt?: string;
  mergedBy?: string;
  linkedIssueId?: number;
  approvals: string[];
  comments: PRComment[];
  conflicts: ConflictHunk[];
}

export interface ReleaseTag {
  tag: string;
  title: string;
  commitId: string;
  author: string;
  date: string;
  notes: string[];
}

export interface RepoState {
  repoName: string;
  ownerGroup: string;
  activeStudent: string;
  activeBranch: string;
  members: StudentMember[];
  branches: Record<string, Branch>;
  commits: GitCommit[];
  issues: Issue[];
  pullRequests: PullRequest[];
  tags: ReleaseTag[];
}

export interface DiffLine {
  type: 'unchanged' | 'added' | 'removed';
  text: string;
  oldLine?: number;
  newLine?: number;
}

export interface DeliveryCheck {
  id: string;
  category: 'Estructura' | 'Gestión' | 'Colaboración' | 'Versiones' | 'Entrega';
  label: string;
  detail: string;
  passed: boolean;
  targetTab: AppTab;
}
