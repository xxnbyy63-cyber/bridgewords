# BridgeWords v72 production deployment

Published to [BridgeWords](https://bridgewords.amplify.app/) following the user's
explicit request to deploy the verified v72 candidate.

Deployment `9okwttqcmq` succeeded in the existing Amplify Gen 3 production
environment in ap-southeast-2 using the bridgewords profile and prebuilt dist.
It replaces v71 recovery deployment `393pdhib1l`. The CLI reported success and
HTTP 200. This release deploys static files and retains the six voice recordings.

[AWS deployment record](https://ap-southeast-2.console.aws.amazon.com/amplifygen3/apps/bridgewords/deployments/production/9okwttqcmq)

The [existing update entry](https://bridgewords.amplify.app/update-v71.html)
now targets v72 and retains its URL for existing bookmarks. Users with an older
tab can open it in the same browser and select Update and return.
Unsaved drafts cannot be recovered after navigation.

## Verification

The source and all 21 allowlisted dist files matched before upload.
The production integrity check passed for exact HTML, script, stylesheet,
service worker and voice manifest hashes, plus all six MP3 hashes and Range
responses. The update entry's three files also matched local source.
The local candidate passed the checks recorded in
[the v72 audit](../audits/AUDIT_V72.md).

The real production recovery click in a new isolated Chromium profile returned
v72 and preserved a synthetic card. Its speech status stayed in the ordinary
footer, 125 pixels high at 390 by 844, with no page errors. This smoke check uses
silent playback substitution to inspect controls and does not establish physical
phone pronunciation or rotation.

The published [verification summary](../../proof/VERIFICATION_V72.md) includes
selected screenshots. Detailed local command logs were retained in the working
evidence directory and are excluded from the source package.
