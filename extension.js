// Review Handoff: comment on any code (files, uncommitted diffs, old commits) and
// copy every comment with its code reference for a coding agent.
// Built only on VS Code's Comments API, globalState and the clipboard.
const vscode = require('vscode');
const path = require('path');

const KEY = 'reviewHandoff.threads';
const IGNORED_SCHEMES = new Set(['comment', 'output']); // the comment box and output panel are editors too

exports.activate = (context) => {
  const controller = vscode.comments.createCommentController('review-handoff', 'Review Handoff');
  controller.options = { placeHolder: 'Comment for the agent…', prompt: 'Add a review comment' };
  controller.commentingRangeProvider = {
    provideCommentingRanges: (doc) =>
      IGNORED_SCHEMES.has(doc.uri.scheme) ? [] : [new vscode.Range(0, 0, Math.max(doc.lineCount - 1, 0), 0)],
  };
  context.subscriptions.push(controller);

  const load = () => context.globalState.get(KEY, []);
  const store = (records) => context.globalState.update(KEY, records);
  const live = new Map(); // record id -> CommentThread

  const show = (thread, record) => {
    thread.comments = record.comments.map((body) => ({
      body, mode: vscode.CommentMode.Preview, author: { name: record.version },
    }));
    thread.label = `${record.path}:${lines(record)}`;
    thread.contextValue = record.id;
    thread.canReply = true;
    thread.state = vscode.CommentThreadState.Unresolved; // makes VS Code show the count badge on the Comments tab
  };

  // Restore saved comments that belong to the folders open in this window.
  for (const record of load()) {
    if (!inWorkspace(record)) continue;
    const thread = controller.createCommentThread(
      vscode.Uri.parse(record.uri), new vscode.Range(record.start, 0, record.end, 0), []);
    thread.collapsibleState = vscode.CommentThreadCollapsibleState.Collapsed;
    show(thread, record);
    live.set(record.id, thread);
  }
  // VS Code's Comments badge misses threads restored during startup; touching them once it has loaded makes it count them.
  const refreshBadge = setTimeout(() => live.forEach((t) => (t.state = vscode.CommentThreadState.Unresolved)), 5000);
  context.subscriptions.push({ dispose: () => clearTimeout(refreshBadge) });

  const command = (id, fn) => context.subscriptions.push(vscode.commands.registerCommand(id, fn));

  command('reviewHandoff.save', async ({ thread, text }) => {
    if (!text.trim()) return;
    const records = load();
    let record = records.find((r) => r.id === thread.contextValue);
    if (record) {
      record.comments.push(text);
    } else {
      record = await describe(thread.uri, thread.range);
      record.comments = [text];
      records.push(record);
      live.set(record.id, thread);
    }
    await store(records);
    show(thread, record);
  });

  command('reviewHandoff.deleteThread', async (thread) => {
    await store(load().filter((r) => r.id !== thread.contextValue));
    live.delete(thread.contextValue);
    thread.dispose();
  });

  command('reviewHandoff.copyAll', async () => {
    const records = load().filter(inWorkspace);
    if (!records.length) {
      vscode.window.showInformationMessage('No review comments to copy.');
      return;
    }
    await vscode.env.clipboard.writeText(format(records));
    vscode.window.showInformationMessage(`Copied ${records.length} review comment${records.length > 1 ? 's' : ''}.`);
  });

  command('reviewHandoff.clearAll', async () => {
    const records = load().filter(inWorkspace);
    if (!records.length) {
      vscode.window.showInformationMessage('No review comments to delete.');
      return;
    }
    const ok = await vscode.window.showWarningMessage(
      `Delete all ${records.length} review comments in this workspace?`, { modal: true }, 'Delete');
    if (ok !== 'Delete') return;
    await store(load().filter((r) => !inWorkspace(r)));
    live.forEach((thread) => thread.dispose());
    live.clear();
  });
};

// Work out which file, lines and version of the code a new thread points at.
async function describe(uri, range) {
  const start = range.start.line, end = range.end.line;
  const doc = await vscode.workspace.openTextDocument(uri);
  const code = doc.getText(new vscode.Range(start, 0, end, doc.lineAt(end).text.length));

  let file = uri.fsPath, version = uri.scheme;
  if (uri.scheme === 'file') {
    version = 'working tree';
  } else if (uri.scheme === 'git') {
    const q = JSON.parse(uri.query);
    file = q.path;
    version = await gitVersion(vscode.Uri.file(q.path), q.ref);
  }
  const fileUri = vscode.Uri.file(file);
  const root = gitApi()?.getRepository(fileUri)?.rootUri.fsPath
    ?? vscode.workspace.getWorkspaceFolder(fileUri)?.uri.fsPath ?? path.dirname(file);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    uri: uri.toString(), file, root,
    path: path.relative(root, file).split(path.sep).join('/'),
    version, start, end, code, lang: doc.languageId,
  };
}

// Git URIs carry a ref: "" is the staged copy, "~" is the left side of an uncommitted diff, else a commit or branch.
async function gitVersion(fileUri, ref) {
  const repo = gitApi()?.getRepository(fileUri);
  if (ref === '') return 'staged';
  if (ref === '~') {
    const staged = repo?.state.indexChanges.some((c) => c.uri.fsPath === fileUri.fsPath);
    if (staged) return 'staged';
    ref = 'HEAD';
  }
  try {
    const commit = await repo.getCommit(ref);
    return `${ref === 'HEAD' ? 'HEAD' : 'commit'} ${commit.hash.slice(0, 7)}`;
  } catch {
    return `ref ${ref}`;
  }
}

function gitApi() {
  const git = vscode.extensions.getExtension('vscode.git');
  return git?.isActive ? git.exports.getAPI(1) : undefined;
}

function inWorkspace(record) {
  return (vscode.workspace.workspaceFolders ?? []).some((f) => record.file.startsWith(f.uri.fsPath + path.sep));
}

const lines = (r) => (r.start === r.end ? `${r.start + 1}` : `${r.start + 1}-${r.end + 1}`);

function format(records) {
  const multiRepo = new Set(records.map((r) => r.root)).size > 1;
  const sorted = [...records].sort((a, b) =>
    a.root.localeCompare(b.root) || a.path.localeCompare(b.path) || a.version.localeCompare(b.version) || a.start - b.start);
  const items = sorted.map((r, i) => {
    const where = (multiRepo ? `${path.basename(r.root)}/` : '') + `${r.path}:${lines(r)}`;
    // Fence must be longer than any backtick run in the code, or the code could break out of it.
    const fence = '`'.repeat(Math.max(3, ...(r.code.match(/`+/g) ?? []).map((run) => run.length + 1)));
    return `${i + 1}. ${where} (${r.version})\n${fence}${r.lang}\n${r.code}\n${fence}\n${r.comments.join('\n\n')}`;
  });
  return `Code review comments (${records.length}). Each has the file:line, the version of the code it was written on, the code, and my comment.\n\n${items.join('\n\n')}\n`;
}
