# Portfolio

These instructions apply to the portfolio. The Architecture Lab in `architecture-lab-site/` is a separate project outside this scope.

1. Inspect `git status --short` and the staged and unstaged diffs for files you may touch. Preserve existing user edits, including edits in the file you need to change. Ask before overwriting user work if the changes cannot be combined safely.
2. Keep edits within the requested visitor-facing behavior or maintenance task. Reuse existing HTML, CSS, and scripts. If the requested change could apply to multiple features or placements with materially different results, inspect the relevant files and ask a focused question before editing.
3. Require explicit user authorization for commits, pushes, deployments, destructive Git operations, and overwriting user changes. Leave the staging area as you found it.
4. Verify the affected entry points. For HTML link or asset changes, check that local paths and fragment IDs resolve. For changed JavaScript, run `node --check` and exercise the affected browser interaction when available. For visual changes, inspect the affected layout at narrow and wide sizes when browser access is available. Review the final diff alongside the initial changes and run `git diff --check` on the paths you touched.
5. In the handoff, state what changed, what you verified, and any behavior you could not verify.

When changing these instructions or running the Codex evals, see [evals/README.md](evals/README.md).
