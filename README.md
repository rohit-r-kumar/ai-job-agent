# AI Job Agent — Free Starter

A zero-paid-infrastructure job discovery and review dashboard. It uses public job feeds, transparent rule-based matching, GitHub Actions scheduling, GitHub Pages, and optional Gmail email alerts.

## What it does
- Checks public job feeds on a schedule (default: every six hours).
- Filters for remote roles and India/global eligibility.
- Scores jobs using keyword rules.
- Saves discovered jobs in `public/data/jobs.json`.
- Sends an email for newly discovered matches when SMTP secrets are configured.
- Publishes a static dashboard through GitHub Pages.

## What it does not do
- It does not submit job applications.
- It does not log in to job portals or bypass CAPTCHA.
- It does not guarantee every portal or vacancy is indexed.
- It does not verify salary if the employer does not publish it.
- It is not an always-on service; GitHub scheduled runs may be delayed.

## Run locally on Mac
1. Install Node.js 20 or 22 LTS.
2. Unzip the project and open Terminal in the project folder.
3. Run:
   ```bash
   npm install
   npm run typecheck
   npm run discover
   ```
4. Open `public/index.html` using a local static server, for example:
   ```bash
   npx http-server public
   ```
   Then open the local URL printed by the command.

For local email testing, set `SMTP_USER`, `SMTP_PASS`, and `ALERT_TO` in your shell environment. Never commit credentials.

## Deploy free with GitHub
1. Create a GitHub repository named `ai-job-agent-free`. Keep it private if you do not want your job data public. Note: GitHub Pages on free accounts generally requires a public repository.
2. Upload/push all project files to the `main` branch.
3. In repository Settings → Pages → Build and deployment, choose **GitHub Actions**.
4. In Settings → Secrets and variables → Actions, add:
   - `SMTP_USER`: Gmail address used to send alerts.
   - `SMTP_PASS`: Gmail App Password (requires 2-Step Verification; do not use your normal Gmail password).
   - `ALERT_TO`: destination email address.
5. If you do not want email, omit the three secrets; discovery still works.
6. Go to Actions and manually run **Discover jobs and publish dashboard** once.
7. After successful deployment, find the Pages URL under Settings → Pages.

## Gmail setup
Use Google's official App Password process if available for your account. If App Passwords are unavailable, leave email secrets unset and use the dashboard. Never share your password or app password in chat or source code.

## Schedule
The workflow runs at minute 17 every six hours. GitHub cron is best-effort, not exact real-time. You can change the cron expression in `.github/workflows/discover-and-deploy.yml`.

## Matching preferences
Edit `src/scoring.ts` to tune target titles, skills, and thresholds. The current rules are a starting point and should be reviewed. The salary filter is deliberately cautious because many feeds omit salary and use inconsistent formats.

## Privacy
The dashboard JSON is published with GitHub Pages and is publicly accessible. Do not publish your resume, phone number, email address, home address, or other sensitive personal information in `public/`. The starter stores job listings only. If you need a private dashboard, use a private repository and local dashboard instead of GitHub Pages, or choose a hosting plan that supports private Pages.
# ai-job-agent
