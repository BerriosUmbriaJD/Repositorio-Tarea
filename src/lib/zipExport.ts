import JSZip from 'jszip';
import { RepoState } from '../types/repo';
import { assembleFullManualMarkdown } from './repoEngine';

export async function exportRepositoryZip(repo: RepoState): Promise<void> {
  const zip = new JSZip();
  const rootFolder = zip.folder(repo.repoName) ?? zip;
  const mainFiles = repo.branches.main.files;

  for (const [path, file] of Object.entries(mainFiles)) {
    if (file.kind === 'image' && file.imageUrl) {
      try {
        const res = await fetch(file.imageUrl);
        if (res.ok) {
          const blob = await res.blob();
          rootFolder.file(path, blob);
          continue;
        }
      } catch {
        // Fallback to text descriptor if asset fetch is unavailable
      }
    }
    rootFolder.file(path, file.content);
  }

  // Include assembled full manual Markdown for direct Pandoc/Word/PDF export
  rootFolder.file('MANUAL_COMPLETO.md', assembleFullManualMarkdown(repo));

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${repo.repoName}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
