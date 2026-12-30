# v72 verification summary

Production deployment 9okwttqcmq succeeded on the existing Amplify Gen 3 app.
The deployed app-shell hashes, voice manifest, six MP3 hashes and Range responses
matched the reviewed release. The live recovery entry restored a fictional saved
card and showed the ordinary playback status within the footer.

- [Inline restoration choice](v72-restore.png)
- [Production playback footer](v72-playback.png)

The candidate passed 170 main checks plus consistency, speech, audio coverage and
deployment fixtures. Thirteen usability cases passed across Chromium, Firefox
and WebKit, including targeted reruns. A concurrent WebKit tap timed out and the
same small-screen case passed independently with the original timeout.

The phone-sized production smoke check used silent playback substitution to
inspect controls. The screenshots and browser checks do not establish physical
phone rotation, pronunciation or clinical wording quality.

Current regression suites are under tests/. Run npm run test:unit and
npm run test:browser to reproduce the applicable checks. FFmpeg and installed
Playwright browsers are needed as described in the README.

Full local logs are excluded from source. The three Agent Toolkit screenshots
in this directory are dated historical installation/use evidence.
