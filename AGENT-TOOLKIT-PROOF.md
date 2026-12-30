# AWS Agent Toolkit evidence

[Project](https://bridgewords.amplify.app/) ·
[Repository](https://github.com/xxnbyy63-cyber/bridgewords)

## Original installation evidence

The existing submission materials recorded installation on 2026-12-19 with the
command below, followed by `npx skills list`.

```bash
npx skills add aws/agent-toolkit-for-aws/skills --skill aws-amplify
```

Original screenshots remain unaltered.

- [Installation](proof/agent-toolkit-install.png)
- [Skill list](proof/agent-toolkit-list.png)
- [Historical use](proof/agent-toolkit-use.png)

The use screenshot depicts the earlier v43 deployment. It does not depict v72.

## Current release use

The coding agent read the installed aws-amplify skill and deployment reference,
inspected the existing Gen 3 configuration and verified AWS access. Source and
all 21 allowlisted dist files matched before upload.

Following the user's request, prebuilt dist was deployed to the bridgewords
production environment in ap-southeast-2. Deployment `9okwttqcmq` succeeded
and the CLI reported HTTP 200.

[Production record](docs/releases/DEPLOYMENT_V72.md) ·
[AWS console record](https://ap-southeast-2.console.aws.amazon.com/amplifygen3/apps/bridgewords/deployments/production/9okwttqcmq)

Post-deployment checks matched app-shell, manifest and six MP3 hashes and verified
byte-range responses. Isolated Chromium opened the update entry, restored a
synthetic card and showed playback controls in the ordinary footer.

The browser check substituted silent playback to inspect controls. It does not
establish physical-phone listening or rotation. Professional language and clinical
review remain pending. No claim is made that the current static production host
applies customHttp.yml response headers.
