# BridgeWords — Amplify Your Ideas submission checklist

Category: **Social Good** (`#social-good` tag). Deadline: **2027-01-15 11:59 PM PT**.

## Accounts (entrant does these personally)
- [ ] AWS Builder profile created at builder.aws.com
- [ ] AWS account created (free tier is enough; card verification is the
      account holder's step)
- [ ] GitHub account created

## Deploy (Amplify free tier)
- [ ] AWS Console → Amplify → Create new app → Deploy without Git
- [ ] App name `bridgewords`, environment `main`
- [ ] Upload `bridgewords-deploy.zip` (index.html, styles.css, app.js,
      sw.js, manifest.webmanifest, icon.svg at zip root)
- [ ] Wait for green status; copy the `https://main.<app-id>.amplifyapp.com` URL
- [ ] Verify live: page loads, emergency strip/chip open fullscreen, answer
      board, consent + pharmacy phrases fill screen, child card + appointment
      display, sunlight mode readable, airplane-
      mode reload still works (service worker + offline badge), speech speaks
- [ ] Paste the live URL into README.md ("Live app") and the article/submission
- [ ] Keep the app live through judging; finalists may be asked to refine

## GitHub repo
- [ ] Public repo named `bridgewords`
- [ ] Upload the full project (index.html, styles.css, app.js, sw.js,
      manifest.webmanifest, icon.svg, README.md, ARTICLE.md, tests/, demo/)
- [ ] README renders with live URL filled in; `node tests/run-tests.mjs`
      shows 55 tests passing

## Agent Toolkit proof
- [ ] Install/use the AWS Amplify skill in the Agent Toolkit as the rules
      require, and keep whatever proof the submission form asks for
      (screenshot / description of how it was used for deployment)

## Demo video (< 3 minutes)
- [ ] Record from `demo/DEMO_SCRIPT.md` against the live Amplify URL
- [ ] Show: emergency chip, builder flow, answer board + number pad,
      quick-pick allergy warning, child card, consent phrase, appointment
      display, pharmacy phrase, sunlight mode,
      wallet card, offline badge/reload, fullscreen + speech, clinic
      view question, favorites restore
- [ ] Upload publicly; test the link in a private window

## Article (500+ words)
- [ ] `ARTICLE.md` is ~1,500 words: overview, problem, aha moment,
      tip/resource, lessons / what I'd do differently, running cost ($0)
- [ ] Add the live URL and GitHub repo link before publishing
- [ ] Tag the submission with the Social Good category (`#social-good`)

## Final checks
- [ ] Screenshots replaced with real captures of the deployed site
      (demo/*.png are mock captures for layout planning)
- [ ] No fake impact claims: the on-device counter is labeled local demo data
- [ ] Submit before 2027-01-15 11:59 PM PT; keep app + repo public after
