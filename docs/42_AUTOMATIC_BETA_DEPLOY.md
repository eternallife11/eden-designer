# Releasing the browser beta

Only push a new beta-release-* tag after the preview is approved. Wait for Eden Designer CI on the actual claude/living-design push to pass. Tag that exact tip, for example with git tag beta-release-YYYYMMDD-N <approved-sha>, then push just that tag to origin. The workflow checks HEAD against the current production branch and checks the push CI result before rebuilding, testing and publishing. Check Help & about against that SHA after release. A tag is the explicit release decision. Restrict tag creation to trusted maintainers.

Ordinary branch pushes do not publish under this workflow. The previous trigger remains in effect on branches still using the old workflow.

Before the first deployment, add these repository Actions secrets in GitHub Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: a restricted Cloudflare API token authorized to edit the beta Worker and its custom-domain route in the correct account/zone.
- `CLOUDFLARE_ACCOUNT_ID`: the ID of the Cloudflare account hosting the existing Worker.

Never commit credentials.
