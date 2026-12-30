# Rules for agents

Static site, no build step. GitHub Pages serves the root of `main` at https://yury.digital, so every file here is public, this one too.

## Deploy
- One road to production: merge a pull request into `main`. A merge publishes at once. Do not push to `main` directly.
- Before merging, open the changed pages locally (`python3 -m http.server 8000`) at 390 and 1440 px.
- After merging, wait for the green `pages build and deployment` run and open the changed page on yury.digital.
- There are no automatic checks and no one-command rollback. To go back, `git revert` the commit on `main`: Pages publishes the previous version.
- Keep `CNAME`: the domain depends on it.

## Feedback and reports
- Feedback on one page or project goes into a note for that project, not here. This file holds only what is true for the whole site.
- A pull request says what appeared, what did not change, what was checked and what was not checked.
