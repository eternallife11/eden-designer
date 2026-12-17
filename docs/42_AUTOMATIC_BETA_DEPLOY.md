# Automatic beta deployment

The production beta at designer.awakeningeden.org is deployed from `claude/living-design`, not `main`. A push to that branch runs the frontend tests, builds the browser-only beta and wraps it as the existing `eden-designer-beta` Worker. Only a successful run reaches the Cloudflare deploy step. Runs are serialized; GitHub Actions also supports a manual run on that branch.

Before the first deployment, add these repository Actions secrets in GitHub Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: a restricted Cloudflare API token authorized to edit the beta Worker and its custom-domain route in the correct account/zone.
- `CLOUDFLARE_ACCOUNT_ID`: the ID of the Cloudflare account hosting the existing Worker.

Never commit credentials. After saving the secrets, open Actions → Deploy Eden Designer beta → Run workflow and select `claude/living-design`, or re-run the failed run. Check the deployment logs and the public site. A missing or underprivileged token makes the deploy fail without publishing a new version. Review Cloudflare's current token permissions if custom-domain configuration is rejected.

A push to this branch publishes to the public beta after checks. This does not merge the separate `main` history or deploy other branches.
