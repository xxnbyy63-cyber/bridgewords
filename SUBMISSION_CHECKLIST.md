# BridgeWords — Amplify Your Ideas submission checklist

Category: **Social Good** (`#social-good` tag). Deadline: **2027-01-15 11:59 PM PT**.
Updated: 2026-12-16 (materials synced to the current app: 119 tests,
multi-device layout, single-file `bridgewords.html`, clinic poster,
staff quick-look / 31 questions, handover lock, elderly first screen;
narration fully re-recorded, scene/screenshot mocks redrawn).

## Accounts (entrant does these personally)
- [ ] AWS Builder profile created at builder.aws.com
- [x] AWS account created and Amplify app deployed (2026-12-15)
- [x] GitHub account + public repo created and verified:
      https://github.com/xxnbyy63-cyber/bridgewords

## Deploy (Amplify free tier)
- [x] Deployed 2026-12-15: https://bridgewords.amplify.app/ (live, verified)
- [x] Live URL in README.md and ARTICLE.md
- [ ] **Entrant: re-upload `bridgewords-deploy-v2.zip`** (8 files at zip
      root, including amplify.jsonc + package.json; choose "source code
      needs to be built" + production) in the Amplify console so the
      live site matches the current version (119 tests: elderly/
      low-literacy first screen, staff quick-look + 31 questions,
      handover lock, multi-device layout), then try it on your phone
- [ ] Keep the app live through judging; finalists may be asked to refine

## GitHub repo
- [x] Public repo `bridgewords` created and checked
- [x] MIT `LICENSE` added (OSI-approved) + License section in README
- [ ] **Entrant: push the updated files to GitHub** using the NEW
      `bridgewords-github-update.zip` (rebuilt 2026-12-16; files at the
      zip root with demo/, tests/, clinic-kit/, tools/ subfolders;
      includes code, docs, LICENSE, `bridgewords.html` single-file
      build, clinic poster, build script, demo text/captions/images;
      excludes demo-video.mp4 and *.mp3 — the video goes to YouTube,
      not the repo). Unzip and drag the contents into the repo's
      Add file → Upload files page so the repo matches the deployed
      site. Do not use any older github-update zip.

## Agent Toolkit proof
- [x] Official install command verified; install attempted 2026-12-16 and
      deployment audit done against the Amplify skill guidance —
      see `AGENT-TOOLKIT-PROOF.md` (install clone failed in the sandbox's
      restricted network; recorded honestly, not faked)
- [ ] **Entrant: run on your own computer**
      `npx skills add aws/agent-toolkit-for-aws/skills --skill aws-amplify`
      in the project folder, restart your coding agent, and keep a
      screenshot of the successful install as the submission proof

## Demo video (< 3 minutes)
- [x] New video rendered: `demo/demo-video.mp4`, **2:45** (165.4 s),
      narration fully re-recorded in one voice 2026-12-16; audio,
      captions and text all say 78 phrases / 13 groups, 31 questions
- [x] Narration orally mentions the competition at ~2:35:
      "BridgeWords was built for the AWS Amplify Your Ideas Competition."
- [x] `demo/YOUTUBE.md` description first line is `#AWSAmplifyCompetition`;
      `demo/captions.srt` regenerated to match
- [x] No narration mismatch: scene 5 audio now says
      seventy-eight phrases / thirteen groups
- [ ] Scene/screenshot PNGs are illustrative mocks of the CURRENT UI,
      labeled as mocks on the image (no usable headless browser in the
      build sandbox) — recapture from the live site in a real browser
      before using them as evidence of the live UI
- [ ] **Entrant: upload the NEW `demo-video.mp4` to YouTube** (public;
      do not use the old 2:45 cut), paste the description keeping
      `#AWSAmplifyCompetition` as the very first line, add captions.srt,
      test the link in a private window

## Article (500+ words)
- [x] `ARTICLE.md` ~2,400 words with live URL + GitHub link at the top,
      `#social-good` category, and an honest Agent Toolkit section
- [ ] Publish/submit the article with the Social Good category tag

## Final checks
- [x] `node tests/run-tests.mjs` — 119 tests passing (doctor–patient correspondence, staff quick-look/Q&A, handover lock, elderly/low-literacy, multi-device, single-file/poster/build)
- [ ] No fake impact claims: the on-device counter is labeled local demo data
- [ ] **Entrant: register on AWS Builder and submit** before
      2027-01-15 11:59 PM PT; keep app + repo public after
