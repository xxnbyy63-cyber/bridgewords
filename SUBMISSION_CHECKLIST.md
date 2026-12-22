# BridgeWords — Amplify Your Ideas submission checklist

Category: **Social Good** (`#social-good` tag). Deadline: **2027-01-15 11:59 PM PT**.
Updated: 2026-12-19 (v43 is the submission version (v42 review fixes + security headers/docs; v42 pushed to GitHub and deployed to production Amplify 2026-12-19, v43 deployed to production 2026-12-19 via installed aws-amplify skill, deployment c0oboa7mmc SUCCEEDED, live app.js?v=43; customHttp security headers X-Frame-Options/Referrer-Policy missing live — verified 2026-12-19 as current-Amplify platform limit for plain static sites, not pending) and verified for integrity/Range/isolated Chrome desktop mouse checks; recorded voice is the v42 files, fetched per language same-origin only (no third-party CDN); professional clinical language review of all six languages pending per LANGUAGE_REVIEW.md; Xiaomi physical-device check pending).

## Accounts (entrant does these personally)
- [ ] AWS Builder profile created at builder.aws.com
- [x] AWS account created and Amplify app deployed (2026-12-15)
- [x] GitHub account + public repo created and verified:
      https://github.com/xxnbyy63-cyber/bridgewords

## Deploy (Amplify free tier)
- [x] Deployed 2026-12-15: https://bridgewords.amplify.app/ (live, verified)
- [x] Live URL in README.md and ARTICLE.md
- [x] v41 deployed to production Amplify 2026-12-19 and verified
      (integrity, Range, isolated Chrome desktop mouse checks;
      see docs/releases/DEPLOYMENT_V41.md in repo)
- [ ] Entrant: physical Xiaomi-browser check of v43 voice, text size and long-press on phone
- [ ] Keep the app live through judging; finalists may be asked to refine

## GitHub repo
- [x] Public repo `bridgewords` created and checked
- [x] MIT `LICENSE` added (OSI-approved) + License section in README
- [x] GitHub repo synced to v41 (2026-12-19, commit 75285e2); do not upload older
      github-update / deploy zips
- [x] GitHub repo + Amplify synced to v42 (2026-12-19); live site serves
      app.js?v=42 and six v42 audio files are in the repo
- [x] Old audio files deleted from GitHub repo audio/ (2026-12-19);
      only the six *-v42.mp3 remain (v39/v40-provenance.json small files
      may remain, harmless)
- [ ] Entrant: sync GitHub repo to v43 with
      `bridgewords-github-v43-FINAL-20261220.zip` (code + ARTICLE.md +
      AGENT-TOOLKIT-PROOF.md + this checklist + proof/ screenshots +
      demo/YOUTUBE.md + captions.srt); older github-update zips are
      superseded — do not upload them

## Agent Toolkit proof
- [x] Entrant installed on own computer 2026-12-19:
      `npx skills add aws/agent-toolkit-for-aws/skills --skill aws-amplify`
      — Installation complete, aws-amplify copied; verified `npx skills list`
      (proof/agent-toolkit-install.png, proof/agent-toolkit-list.png)
- [x] Entrant used the skill in coding agent for v43 production update:
      package/Gen 3 check, build + pre-deploy checks, deployment
      c0oboa7mmc SUCCEEDED, site 200, live checks
      (proof/agent-toolkit-use.png; see AGENT-TOOLKIT-PROOF.md)
- [x] Security headers investigated 2026-12-19: live response missing
      X-Frame-Options / Referrer-Policy because current Amplify does not
      apply customHttp.yml and plain static sites cannot set custom
      response headers there (https://docs.aws.amazon.com/amplify/latest/userguide/custom-headers.html); no entrant action, materials
      state this honestly

## Demo video (< 3 minutes)
- [x] Video re-rendered 2026-12-19: `demo/demo-video.mp4`, **2:38**
      (158.4 s, under the 3-minute limit). Visuals are a real browser
      screen recording from 2026-12-19 with English patient interface
      (Chinese clinic card, English staff view; no Spanish UI); narration was
      fully re-synthesized in one Piper English voice so the two corrected
      claims are spoken, not just captioned: 78 fixed phrases / 13 groups
      with professional language review still pending, and recordings
      download by language (same site only) before offline use —
      no "reviewed phrases", no "zero network calls" in audio, burned-in
      subtitles, side text, `captions.srt` or `narration.txt`
- [x] Narration orally mentions the competition at ~2:30:
      "BridgeWords was built for the AWS Amplify Your Ideas Competition."
- [x] `demo/YOUTUBE.md` description first line is `#AWSAmplifyCompetition`;
      `demo/captions.srt` regenerated to the new timing
- [ ] Scene/screenshot PNGs (`scene-*.png`, `screenshot-*.png`) are
      illustrative mocks of the UI, labeled as mocks on the image — they
      are NOT the video: the video itself is a real screen recording.
      Do not submit the PNGs as evidence of the live UI; recapture from
      the live site in a real browser if stills are needed
- [ ] **Entrant: upload the NEW English-UI `demo-video.mp4` to YouTube**
      (public; do not use `demo-video-old.mp4`,
      `demo-video-spanish-ui-backup.mp4`, or
      `demo-video-pre-v42fix.mp4`, the pre-correction 2:45 cut), paste the
      description keeping `#AWSAmplifyCompetition` as the very first
      line, add captions.srt, test the link in a private window

## Article (500+ words)
- [x] `ARTICLE.md` 3,174 words (wc -w, 2026-12-19) with live URL + GitHub
      link at the top, `#social-good` category, honest Agent Toolkit
      section, pending professional language review, per-language
      recording download before offline use, and 22 emergency-number
      entries (some multi-country/regional)
- [ ] Publish/submit the article with the Social Good category tag

## Final checks
- [x] v43 test run: 166 unit tests + 20/20 speech-resilience
      checks (unit, clinical-consistency, medical-consistency,
      audio-coverage, deployment suites; browser suites on top) — record
      3,372 recorded queues verified; tests verify
      software behavior, not clinical wording (review pending)
- [ ] No fake impact claims: the on-device counter is labeled local demo data
- [ ] **Entrant: register on AWS Builder and submit** before
      2027-01-15 11:59 PM PT; keep app + repo public after
