# Post & Pine

[Make a holiday postcard](https://alexienxx.github.io/holiday-cards/) · [Open the video studio](https://alexienxx.github.io/holiday-cards/#video-0)

A Christmas gift from Alexièn. Choose from 20 Christmas and 20 New Year scenes, write on lined paper, and send a little piece of your winter to someone you love. Free to use and fork. No account, ads, tracking cookies, or watermark. The official web gallery offers optional usage counts.

<p>
<img src="docs/card-0.png" width="30%" alt="A moonlit village with a handwritten note for Emma">
<img src="docs/card-22.png" width="30%" alt="New Year lanterns and a wish for Luca">
<img src="docs/card-5.png" width="30%" alt="A gingerbread cottage, a waving bear and a greeting for Sofía">
</p>

## Install

[Get the app](https://alexienxx.github.io/holiday-cards/install.html) · [Android APK download](https://github.com/alexienxx/holiday-cards/releases/download/v1.0.0/Post-and-Pine-1.0.0.apk) · [Release and checksum](https://github.com/alexienxx/holiday-cards/releases/tag/v1.0.0)

**Android** — The signed APK includes the gallery, fonts, editor and clips. It runs offline with no internet, microphone, contacts or shared storage permission. Use Android’s document picker to save a file, or the share sheet to send it. Requires Android 7+ and a recent Android System WebView. Direct installation outside Google Play is subject to your device’s security settings. The website also works without installing an APK.

**iPhone and iPad** — Open the gallery in Safari, tap Share, select Add to Home Screen, turn on Open as Web App if offered, and tap Add. Launch it once with connectivity so it can cache the artwork. This is a Home Screen web app. No native iOS binary is included.

## Make a card

1. Tap a picture. Tap again to flip it. The expand button opens an enlarged preview. The heart saves a favorite design on this device.
2. Fill in any of **To**, the lined message, and **From**. Choose handwriting and ink. Around 240 characters works well. If the note really cannot fit, the editor asks you to shorten it and keeps all your text.
3. Choose a melody and tap play to listen. Tap **Download card** for a 1080 × 1920 PNG with the illustration and your note together. Without a note you get the illustrated cover. A PNG is silent.
4. **Share** opens your device's share menu where file sharing is supported. Otherwise, download the file, then attach it in your messaging or email app. If a browser does not save directly, use **Open file to save** and your device's save menu.

## Make a video

Tap **Videos** or **Make a video with this card**. Pick a scene, character, position and effect. Try a snowman, a waving bear, a penguin, or two friends together. Preview the eight-second clip. A personal message opens after three seconds. The rendered video uses the selected music even when preview playback is paused. Select **No music** for a silent clip.

- **Download animated** is experimental. Keep the tab visible during recording. Supported browsers produce MP4 or WebM depending on their encoder. Mobile recording targets 540 × 960 at 15 fps, desktop 720 × 1280 at 24 fps. Your receiving app may have different format support.
- **Download silent animation** makes an eight-second 360 × 640 GIF with a reduced color palette, without a video recorder.
- **Ready to send** offers four prebuilt portrait MP4s with music. These are evergreen greetings without a year or personal message. They use H.264 Constrained Baseline and AAC. [Village friends](clips/village.mp4) · [Gingerbread](clips/gingerbread.mp4) · [Midnight](clips/midnight.mp4) · [Lanterns](clips/lanterns.mp4)

The New Year printed by the editor is calculated on the device. It keeps the current year through January 7, then looks ahead to the following year. With reduced motion on, the gallery stays still and the card turns instantly on tap. Recording and previewing an animation are explicit choices.

## Privacy and compatibility

### Optional counts on the official website

Nothing is counted by our app unless you choose **Allow counts**. **No thanks** keeps every feature available. Use **Privacy** in the footer to change your choice. The browser remembers only a yes/no preference for this purpose. Global Privacy Control and Do Not Track disable counting. The offline Android app, local development and forks do not report to the official counter.

The official gallery sends one short code per counted action to a dedicated Cloudflare Worker. Loads are split into phone, tablet and desktop estimates. File creation and PNG download requests include a public design number. Taps on Share and ready-made clip download requests are separate counts. There is no visitor ID, fingerprint, advertising cookie, analytics SDK, draft, note, name, file, URL or share recipient in the event. A request to save or share cannot prove delivery. Closing the page, going offline or blocking requests can reduce counts. There is no replay queue.

Cloudflare processes ordinary network metadata, including IP addresses. The collector does not store IP addresses or raw event logs. It increments daily totals in an EU D1 database for up to 90 calendar days in Rome time. Provider recovery copies can persist for up to 30 additional days. Withdrawing permission stops future counts. We cannot identify someone's contributions to past totals. GitHub hosts the pages and counts release file downloads independently. See [Cloudflare privacy](https://www.cloudflare.com/privacypolicy/) and [GitHub privacy](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

### On this device

The site is static. Images and fonts load from the same origin. Music is synthesized locally. Favorites store design IDs in local storage when available. One draft is stored in local browser or WebView storage, including the names, words, scene and styling. Use Resume my draft to reopen it. The app drops expired drafts on the next load after 24 hours. An open editor may renew this interval. Use Clear on a shared device. This is local storage, not encrypted storage. Private browsing, clearing storage, eviction or uninstalling can remove it. On Android, temporary shared files are eligible for cleanup at startup after 24 hours. The site does not send your note to a server or put it in a URL. Hosting still involves ordinary requests to GitHub Pages. Files you download or share include the visible words. The destination app controls what happens to shared files.

A browser with JavaScript and canvas is required. The hosted app needs internet access on first use. A service worker caches the gallery and clips where supported. The browser may evict that cache. Hardware, operating system, available storage, and browser support affect sound, sharing and recording. On older phones, try the PNG or the ready-made MP4s first.

## Run locally

Serve the repository root over HTTP. No application packages, build, account or API keys are needed.

```sh
python -m http.server 4827 --bind 127.0.0.1
```

Open [the local gallery](http://127.0.0.1:4827/). Use HTTPS when hosting the site for file sharing. GitHub Pages serves the root of the main branch.

Run `node tests/counts.cjs` with the Playwright setup below to check consent, withdrawal and network boundaries. The test intercepts the collector locally. The private dashboard and Cloudflare credentials are outside the public site.

## Add a design

1. Add your own licensed portrait painting as `art/40.jpg`, using the next unused ID. Leave a quiet area at the top and room for cropping at the sides and bottom.
2. In `cards.js`, register an entry such as `cards[40] = ['Winter Walk', 'snow', 0, [0.42, 0.63, 0.61, 0.77]]`. The last array contains pairs of glow coordinates as fractions of the painting. The track index selects a score in `music.js`.
3. Add the ID to `order`. Include it in `isNewYear` for a New Year card. Keep existing IDs stable. Add any custom effects in `paint.js`. The editor, PNG, GIF, and video share the same drawing functions.
4. Check the cover, a short note and a long note on a narrow phone and in landscape. Record the artwork credit and license.

## Android builds

Use JDK 17 or 21, the Android SDK with platform 36, Build Tools 36.0.0 and Gradle 8.13. Set ANDROID_HOME and run `gradle -p android assembleRelease` from the repository root. Sign the unsigned release with your own private keystore using Android apksigner. Never commit signing credentials. Forks should choose a distinct application ID and matching FileProvider authority. For web changes, update the cache version and asset list in sw.js.

## Browser checks

From the repository root, with the local server running in a separate terminal, install the optional test tools locally.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium webkit firefox
node tests/smoke.cjs
node tests/recovery.cjs
```

Pass a single profile name to limit the run, for example `node tests/smoke.cjs ios`. Set `SITE` to an HTTPS deployment URL ending with a slash to check that deployment. To regenerate the four prebuilt clips, install FFmpeg with libx264 and AAC on PATH and the optional npm package sharp alongside Playwright. Run `node tests/render-clips.cjs` against the local server. This rewrites the four clips and their posters.

Tested with Playwright on Windows in Chromium (Pixel 5 at 393 × 727 and desktop at 1440 × 950), WebKit (iPhone SE at 320 × 568 and tablet at 768 × 1024) and Firefox (1280 × 720). Checks cover orientation changes, all 40 animated scenes on desktop, filtering, favorites, text retention across navigation, fonts and ink, overlong notes, reduced motion, PNG download and share fallback, video settings, and same-origin requests. Chromium tests exercise audio start and stop with output muted. The two phone profiles also export GIFs. Chromium produced custom MP4s. The tested WebKit environment used the fallback. Device profiles simulate browser behavior. The recovery suite turns off its own temporary server and reopens the editor offline. An Android API 36 emulator also exercised signed APK installation, document picker saves, the native share sheet, landscape layout, force-stop and recovery, and a same-signer reinstall. Physical phones, older OS releases, iOS Home Screen installation, silent switches, delivery into individual social apps and perceptual audio quality still need hands-on testing.

## Credits and license

- Code, project illustrations, characters, and original music are available under the [MIT license](LICENSE) to the extent rights apply. The holiday paintings and botanical header were created with OpenAI ImageGen. Characters, effects, and the envelope icon use original drawing code.
- **Snowfall Bells**, **Fireside Waltz**, **Midnight Lights**, and **First Light** are original instrumental miniatures synthesized in the browser. The prebuilt clips use the same scores. No sampled recordings.
- DM Sans, Cormorant Garamond, Great Vibes, Caveat, Dancing Script, and Kalam are bundled via Fontsource under the SIL Open Font License. Individual notices are in [fonts](fonts/).

[GitHub Sponsors](https://github.com/sponsors/alexienxx) · [Buy Me a Coffee](https://buymeacoffee.com/xxalexien)
