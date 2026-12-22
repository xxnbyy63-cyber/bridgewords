# AWS Agent Toolkit — Amplify skill: installed and used

Date: 2026-12-19 (Asia/Shanghai)
Project: BridgeWords — https://bridgewords.amplify.app/
Repo: https://github.com/xxnbyy63-cyber/bridgewords

## What the rules require

Proof that the AWS Amplify skill from the AWS Agent Toolkit was installed
and used to build/deploy the project.

## Installed

On the entrant's own computer:

```bash
npx skills add aws/agent-toolkit-for-aws/skills --skill aws-amplify
```

Result: "Installation complete — Installed 1 skill: aws-amplify (copied)",
installed to the agent skills directories (including
`~/.agents/skills/aws-amplify` and `~/.claude/skills/aws-amplify`).

Verified with:

```bash
npx skills list
```

which lists `aws-amplify` at `~/.agents/skills/aws-amplify`.

Screenshots: `proof/agent-toolkit-install.png`,
`proof/agent-toolkit-list.png`.

(An earlier install attempt in a restricted sandbox workspace failed on
network clone; the install above on the entrant's own machine succeeded
and supersedes that record.)

## Used

The entrant then used the installed `aws-amplify` skill in their coding
agent to update the project with the v43 package
(`bridgewords-amplify-v43.zip`). Per the skill's guidance the agent:

1. Checked the v43 package and Amplify Gen 3 configuration first;
2. Built and ran local pre-deployment checks — version marker v43,
   recordings are the manifest-matched v42 files, all hashes match;
3. Verified AWS credentials and uploaded to production;
4. Deployment `c0oboa7mmc` returned **SUCCEEDED**, site returned 200;
5. Ran final live checks (file hashes, audio Range, key buttons).

Screenshot: `proof/agent-toolkit-use.png`.
Live site verified serving `app.js?v=43`.

## Deployment check summary

| Check | BridgeWords | Result |
| --- | --- | --- |
| Static site, `index.html` at root, relative asset paths | Yes | ✅ |
| Build output matches deploy package | v43 shell + `audio/manifest.json` + six `audio/*-v42.mp3` recordings (~20.5 MiB) | ✅ |
| No catch-all rewrite serving HTML for JS/CSS | No rewrite rules; hash links only | ✅ |
| No API keys / secrets in browser code | Zero runtime dependencies, no keys; recordings fetched same-site only (no third-party CDN), size + SHA-256 checked; offline after downloading selected languages | ✅ |
| HTTPS public URL | https://bridgewords.amplify.app/ live, `app.js?v=43` | ✅ |
| Production deploy confirmed by entrant | Deployment `c0oboa7mmc` SUCCEEDED, 2026-12-19 | ✅ |
| Security headers (`customHttp.yml`) | Live response missing `X-Frame-Options` / `Referrer-Policy`; verified 2026-12-19 as a current-Amplify platform limit for plain static sites (`customHttp.yml` not applied, per https://docs.aws.amazon.com/amplify/latest/userguide/custom-headers.html), not a pending fix | ℹ️ |

Conclusion: the `aws-amplify` skill was installed on the entrant's machine
and used for the v43 production deployment update and its pre/post checks.
