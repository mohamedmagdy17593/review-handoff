# Review Handoff

Leave review comments on code in VS Code, then copy them all at once for Claude Code, Codex, Cursor or any other agent.

![Review Handoff in VS Code](images/screenshot.png)

Each comment is copied with its file, lines, the version of the code it was written on, and the code itself, so the agent knows exactly which lines you meant.

## Usage

1. Hover a line and click the **+** in the gutter. Drag along the gutter to cover several lines.
2. Write your comment and click **Save**.
3. Click the copy icon at the top of the Comments panel or the Source Control view (or run **Review Handoff: Copy All Comments**).
4. Paste into your agent.

This works on any file, on either side of an uncommitted diff, and on old versions of files opened from the Source Control Graph.

The trash icon on a thread deletes it. The one next to the copy icon deletes everything, after asking.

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
Returning 0 hides bugs. Throw an error instead.
````

The version is `working tree`, `staged`, `HEAD <hash>` or `commit <hash>`. Line numbers go stale as you edit, which is why the code is included: the agent can still find the right spot.

## Storage

Comments are kept in VS Code's extension storage, not in your repo, and survive restarts. Copy and delete-all only touch comments for the folders open in the current window. Nothing goes over the network.

Requires VS Code 1.100 or newer.

## Development

```sh
git clone https://github.com/mohamedmagdy17593/review-handoff
cd review-handoff
code .                     # press F5 to run it in a new window
npx @vscode/vsce package   # build a .vsix
```

## License

[MIT](LICENSE)
