# AI Job Agent Free — v2

## Included
- Public-feed discovery from Arbeitnow, Remotive and Remote OK.
- Rule-based remote and India/global eligibility filtering.
- Deduplication, score and matched-skill display.
- Static dashboard with status filters and counts.
- GitHub Actions workflow for review/status changes.
- Browser-only cover-letter draft helper.
- Optional Gmail SMTP notifications.
- No paid AI API, database, server or Redis.

## Important limitations
- The score is a keyword heuristic, not an AI model or hiring probability.
- Feeds do not cover all LinkedIn, Naukri, Indeed, Foundit or company vacancies.
- Do not scrape pages or automate access contrary to platform terms.
- This starter does not submit applications. "Approve to apply" means permission for you to apply manually on the employer's website.
- GitHub scheduled workflows are best-effort and can be delayed.
- GitHub Pages is public for this free setup. Job listing data is public. Do not place personal resume files, contact details or secrets in `public/`.
- Dashboard review actions open a GitHub Actions workflow. They do not directly call a privileged API from the browser.

## Run on Mac
Install Node.js 20 or 22 LTS. Then:
```bash
npm install
npm run typecheck
npm run discover
```
To preview dashboard locally:
```bash
npx --yes http-server public
```

## Update existing GitHub repository
Extract this v2 ZIP into the existing project folder, replacing old project files. Then:
```bash
git add .
git commit -m "Complete job review dashboard and workflows"
git push
```
Do not create a new repository if the first repository already exists.

## GitHub setup
1. In repository Settings → Pages, select GitHub Actions as the deployment source.
2. In Actions, enable workflows if GitHub asks.
3. Run `Discover jobs and publish dashboard` once from Actions → workflow → Run workflow.
4. Optional email secrets: Settings → Secrets and variables → Actions:
   - `SMTP_USER`
   - `SMTP_PASS` (Google App Password, not your normal password)
   - `ALERT_TO`
5. After Pages deployment succeeds, use the Pages URL shown in Settings → Pages.

## Approve / save / reject / update status
1. In the dashboard, choose an action on a job card.
2. It opens the `Review job` workflow and copies the job ID when browser clipboard access is available.
3. Choose Run workflow, paste the exact job ID, choose the matching action, and run.
4. The workflow updates `public/data/jobs.json` and commits the change.
5. Run the discovery/deploy workflow to republish updated data if the dashboard does not update automatically.

Actions: `approve`, `save`, `reject`, `applied`, `interview`, `offer`, `close`.

## Privacy
Never store passwords, app passwords, resume documents or sensitive personal information in this repository. A public Pages dashboard exposes all files in the published `public` directory.
