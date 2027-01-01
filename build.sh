#!/bin/bash
set -eu
sdk=${ANDROID_HOME:-$HOME/Android/Sdk}
export PATH="$sdk/build-tools/36.0.0:$PATH"
jar=$sdk/platforms/android-36/android.jar
mkdir -p build/{classes,dex}
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$jar" -F build/base.apk
javac --release 11 -classpath "$jar" -d build/classes src/*.java
d8 --lib "$jar" --min-api 29 --output build/dex build/classes/in/adi/dacha/*.class
(cd build/dex; aapt add ../base.apk classes.dex)
zipalign -f 4 build/base.apk build/aligned.apk
apksigner sign --ks ~/.android/debug.keystore --ks-pass pass:android --out bibiliorium.apk build/aligned.apk
