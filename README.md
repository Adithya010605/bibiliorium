# bibiliorium

An offline reading journal for Android 10 and later. Organise books on coloured shelves, log pages, and save notes and vocabulary by book. The app includes Princeton WordNet 3.0 and local spaced reviews. It requests no internet permission.

## Reading

- Tap a spine to open a book. Swipe across its cover to browse.
- Tap **Log reading** for the page editor. On Home, hold that button and slide up to add pages. Slide back down to reduce the change, left to cancel, or release to save.
- Tap the travelling character to choose your reading companion.
- Save a word in Dictionary or the book journal. The first review is due after ten minutes. Practice rounds leave review dates unchanged.

## Build

Use Bash, JDK 21, Android SDK Platform 36, Build Tools 36.0.0 and an Android debug key in ~/.android/debug.keystore. Set ANDROID_HOME if your SDK is outside ~/Android/Sdk.

Extract the [WordNet archive](https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip) and run the following from the project root.

```sh
python3 dictionary.py /path/to/wordnet
bash build.sh
adb install -r bibiliorium.apk
```

The [WordNet licence](assets/WordNet.txt) is included in the app. The database and signed APK are generated locally.

## Updates and data

The Android application ID remains `in.adi.dacha` for compatibility. Use the same signing key to update an existing installation. Books and reviews live in private app storage with Android backup disabled. Uninstalling or clearing storage deletes that data.

## Tests

Run with Node.js from the project root.

```sh
node tests/collections.cjs
node tests/review.cjs
```
