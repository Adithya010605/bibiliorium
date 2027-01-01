#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:-$HOME/Android/Sdk}
export PATH="$sdk/build-tools/36.0.0:$PATH"
jar=$sdk/platforms/android-36/android.jar
mkdir -p build/{classes,dex}
if [[ ! -s assets/lexicon.db ]]; then
  archive=build/wordnet.zip
  if [[ ! -f "$archive" ]]; then
    curl -fLsS --retry 3 https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip -o "$archive.part"
    mv "$archive.part" "$archive"
  fi
  echo "cbda5ea6eef7f36a97a43d4a75f85e07fccbb4f23657d27b4ccbc93e2646ab59  $archive" | sha256sum -c -
  python3 -m zipfile -e "$archive" build
  python3 dictionary.py build/wordnet
fi
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$jar" -F build/base.apk
javac --release 11 -classpath "$jar" -d build/classes src/*.java
d8 --lib "$jar" --min-api 29 --output build/dex build/classes/in/adi/dacha/*.class
(cd build/dex; aapt add ../base.apk classes.dex)
zipalign -f 4 build/base.apk build/aligned.apk
key="$HOME/.android/debug.keystore"
if [[ ! -f "$key" ]]; then
  mkdir -p "$HOME/.android"
  keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias androiddebugkey -keyalg RSA -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
fi
apksigner sign --ks "$key" --ks-pass pass:android --out bibiliorium.apk build/aligned.apk
