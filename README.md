# bibiliorium

An offline reading journal for Android 10 and later. Organise books on coloured shelves, log pages, and save notes and vocabulary by book. The app includes Princeton WordNet 3.0 and local spaced reviews. It requests no internet permission.

## Install

Download the signed APK from [GitHub Releases](https://github.com/Adithya010605/bibiliorium/releases/latest). Open the APK on Android 10 or later. If you already use the app, install over it to preserve your library. Do not uninstall to fix a signing conflict.

The release certificate SHA-256 fingerprint is `7a864f23a78d6ede4af660b9df332b2fe1dc1dafd62602e13166044cd48d29a9`.

## Reading

- Tap a spine to open a book. Swipe across its cover to browse.
- Tap **Log reading** for the page editor. On Home, hold that button and slide up to add pages. Slide back down to reduce the change, left to cancel, or release to save.
- Tap the travelling character to choose your reading companion.
- Save a word in Dictionary or the book journal. The first review is due after ten minutes. Practice rounds leave review dates unchanged.

## Build

Use Bash, JDK 21, Python 3, curl, sha256sum, Android SDK Platform 36 and Build Tools 36.0.0. Set ANDROID_HOME if your SDK is outside ~/Android/Sdk.

The first build downloads and verifies the WordNet archive. To build without network access, place the [archive](https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip) at `build/wordnet.zip`. The build reuses the Android debug key in `~/.android/debug.keystore` or creates one if absent.

```sh
bash build.sh
adb install -r bibiliorium.apk
```

The [WordNet licence](assets/WordNet.txt) is included in the app. The database and signed APK are generated locally.

## Release builds

Run `./build.sh release` with the maintainer signing directory set via `BIBILIORIUM_SIGNING_DIR` or stored at `~/.local/share/bibiliorium/signing`. It must contain the release keystore, password file and Android signing lineage. Keep them private and backed up. The build verifies the signature and alignment, then writes a versioned APK and `build/SHA256SUMS`.

## Updates and data

The Android application ID remains `in.adi.dacha` for compatibility. The release includes a signing lineage for the original developer build. Future updates must use the release key. Independently signed debug builds are incompatible. Books and reviews live in private app storage with Android backup disabled. Uninstalling or clearing storage deletes that data.

## Tests

Run with Node.js from the project root.

```sh
node tests/collections.cjs
node tests/review.cjs
```

## Logo

The launcher and Home use a compact pixel terrarium. Android 12 and later use a padded version of the mark on the system splash screen, which fades when the library is ready. Its character grid lives in [assets/pixel.js](assets/pixel.js). Run `node launcher.cjs` after changing the sprite to regenerate the launcher and splash vectors.
