#!/bin/bash

# 1. Gushaka aho umushinga uherereye
SCRIPT_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$SCRIPT_PATH/../.."
cd "$ROOT_DIR" || exit

echo "--- VETLINK Deep Build & Sync (Master Fix) ---"

# 2. ADB Setup & Reverse (Run it multiple times for stability)
ADB_PATH="adb"
$ADB_PATH reverse tcp:8081 tcp:8081
$ADB_PATH reverse tcp:8097 tcp:8097

# 3. DEEP CLEANING (Gusukura mu mizi)
echo "Cleaning caches and stale assets..."
rm -rf .expo
rm -rf android/app/build
rm -rf android/.gradle

# Siba ibyo twashyizemo n'intoki mbere kugira ngo bitabuza Gradle gukora neza
# (Remove manual assets to avoid "Duplicate file" errors)
rm -f android/app/src/main/assets/index.android.bundle
rm -rf android/app/src/main/res/raw/index*
rm -rf android/app/src/main/res/drawable-*

# Siba generated files zishobora guteza conflicts kuri RN 0.74
echo "Removing generated files and forcing Codegen..."
rm -rf android/app/build/generated
rm -rf android/app/src/main/java/com/facebook/react/viewmanagers
rm -rf android/app/build/generated/rncli/src/main/java/com/facebook/react/PackageList.java

# 4. GRADLE CLEAN
echo "Cleaning native build artifacts..."
cd android || exit
./gradlew clean
./gradlew --stop

# 5. NATIVE BUILD & INSTALL
# Kubera ko bundleInDebug=true muri build.gradle, Gradle iraza kwikorera bundle nyayo
echo "Building and installing App (with integrated bundle)..."
./gradlew :app:installDebug

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Check for duplicate resource errors."
    exit 1
fi

cd .. || exit

# 6. Launch App & Ensure ADB reverse again
echo "Launching VETLINK..."
PACKAGE_NAME="com.vetlink.mobile"
$ADB_PATH shell pm clear $PACKAGE_NAME
$ADB_PATH shell am start -n $PACKAGE_NAME/.MainActivity
sleep 2
$ADB_PATH reverse tcp:8081 tcp:8081

echo "Starting Metro Server with fresh cache..."
npx expo start --android --clear
