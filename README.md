# Review Handoff

Review code like a pull request, right in VS Code. Then hand the review to your AI coding agent in one copy.

![Review Handoff in VS Code](images/screenshot.png)

## Why

Telling an agent *which* code you mean is slow: "the function in math.ts, no, the old version…".
Review Handoff lets you click a line, write a comment, and copy every comment with its exact code.

## Features

- **Comment anywhere.** Any file, your uncommitted changes, or an old commit opened from the Source Control Graph.
- **Exact references.** Each comment keeps its file, lines, version (working tree, staged, or commit) and the code itself.
- **One-click copy.** Paste into Claude Code, Codex, Cursor or any chat.
- **Private.** Comments live in VS Code's storage, never in your repo.
- **Zero setup.** No account, no network, no dependencies.

## How to use

1. Hover a line and click **+** in the gutter. Drag down the gutter to select several lines.
2. Write your comment and click **Save**.
3. Click **Copy** (📋) in the Comments panel or Source Control header.
4. Paste into your agent.

| Button | Where | Does |
|---|---|---|
| 📋 Copy | Comments panel, Source Control | Copies all comments in this folder |
| 🗑 Delete all | Comments panel, Source Control | Deletes all comments in this folder (asks first) |
| 🗑 Delete | On a comment | Deletes that comment |

The Comments tab shows how many comments you have.

## What your agent gets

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
Returning 0 hides bugs. Throw an error instead.
````

Line numbers shift as you edit. The code snippet lets the agent find the right lines anyway.

Needs VS Code 1.100 or newer.

## Development

```sh
git clone https://github.com/mohamedmagdy17593/review-handoff
cd review-handoff
code .                     # press F5 to try it
npx @vscode/vsce package   # build a .vsix
```

## License

[MIT](LICENSE)
