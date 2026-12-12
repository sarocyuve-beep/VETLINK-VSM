# 1. Menya aho ADB iri
$adbPath = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
if (-not (Test-Path $adbPath)) { $adbPath = "adb" }

Write-Host "--- 1. NUCLEAR CLEANING (GUSUKURA MU MIZI) ---" -ForegroundColor Red
& $adbPath reverse tcp:8081 tcp:8081

# Jya muri Root ya Project
$root = (Get-Item $PSScriptRoot).Parent.Parent.FullName
Set-Location $root

# Siba ibikoresho byose bya build bishaje (Purge all caches)
Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force android/app/build -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force android/.gradle -ErrorAction SilentlyContinue
Remove-Item -Force android/app/src/main/assets/index.android.bundle -ErrorAction SilentlyContinue

# Siba generated files ziteza crash kuri RN 0.74 (Fix for NoClassDefFoundError)
Write-Host "Fixing Codegen & Safe Area Interface..." -ForegroundColor Yellow
Remove-Item -Recurse -Force android/app/build/generated -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force android/app/src/main/java/com/facebook/react/viewmanagers -ErrorAction SilentlyContinue
# Siba PackageList ishaje kugira ngo yongere yubakwe n'ibishya
Remove-Item -Force android/app/build/generated/rncli/src/main/java/com/facebook/react/PackageList.java -ErrorAction SilentlyContinue

# Create assets folder if missing
if (-not (Test-Path "android/app/src/main/assets")) { New-Item -ItemType Directory -Path "android/app/src/main/assets" }

# Force generate the JS Bundle to prevent "Unable to load script" on Infinix
Write-Host "Generating offline JS bundle..." -ForegroundColor Yellow
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res

Write-Host "--- 2. GRADLE CLEAN ---" -ForegroundColor Yellow
Set-Location "$root\android"
./gradlew clean
./gradlew --stop

Write-Host "--- 3. BUILDING & INSTALLING ---" -ForegroundColor Cyan
./gradlew :app:installDebug

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed. Check the errors above." -ForegroundColor Red
    return
}

Write-Host "--- 4. LAUNCHING APP ---" -ForegroundColor Green
& $adbPath shell pm clear com.vetlink.mobile
& $adbPath shell am start -n com.vetlink.mobile/.MainActivity

Write-Host "--- 5. STARTING METRO ---" -ForegroundColor Green
Set-Location $root
npx expo start --android --clear
