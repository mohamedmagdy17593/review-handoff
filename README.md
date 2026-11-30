# Agent Review

Review code in VS Code like a pull request, then hand the review to your coding agent.

- Comment on any line: a normal file, your uncommitted changes, or an old commit opened from the Source Control Graph.
- Each comment remembers the file, the lines, which version of the code it was on (working tree, staged, or a commit) and the code itself.
- Click **Copy** and paste into Claude Code, Codex or any agent. It gets every comment with its exact code reference.

Comments are private: they live in VS Code's own storage, never in your repo, and stay until you delete them.

## Use it

1. Open a file or a diff. Hover a line and click the **+** in the gutter (drag over the gutter for several lines).
2. Type your comment and press **Save**.
3. Click the **Copy** icon in the Comments panel header or the Source Control header.
4. Paste into your agent.

The Comments tab shows how many comments you have. Delete one with the trash icon on its thread, or all of them with the trash icon in the Comments panel header.

## What gets copied

````
Code review comments (2). Each has the file:line, the version of the code it was written on, the code, and my comment.

1. src/math.ts:9-11 (commit f02f0ac)
```typescript
export function mul(a: number, b: number) {
  return a * b;
}
```
This needs a unit test.

2. src/math.ts:2 (working tree)
```typescript
  if (a == null) return 0;
```
Silently returning 0 hides bugs. Throw an error instead.
````

The code snippet is there on purpose: line numbers move as you edit, and the snippet lets the agent find the right code anyway.

## Notes

- "Copy" and "Delete all" cover the folder open in the current window.
- Comments on your working file stay on their original line number when you edit the file above them.
- No dependencies, no webview, no network. Built only on VS Code's Comments API.

## Develop

Open this folder in VS Code and press F5, or:

```sh
code --extensionDevelopmentPath="$PWD" /path/to/some/repo
npx @vscode/vsce package   # builds the .vsix
```
