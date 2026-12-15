# Automerge by label

To have a pull request merge itself once it is green, add the label **automerge** to it (right-hand side of the pull
request → Labels). The workflow `.github/workflows/automerge.yml` merges it with a merge commit as soon as every check
on its latest commit has passed. Remove the label to stop it.

It never merges a draft, a pull request with conflicts, or one whose checks are red or still running. Pushing a new
commit restarts the wait. Merging into a branch does not publish anything.

The file must be on `main` (GitHub only listens for finished test runs there) and on any branch pull requests target,
such as `claude/living-design` (for the moment the label is added).

This is the free alternative to GitHub's own auto-merge, which needs branch rules that private repositories on the free
plan do not have.
