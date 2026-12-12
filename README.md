# VETLINK – Amatungo · Musanze Pilot

**Urubuga rwa porogaramu n'aho kuramo verisiyo:** https://sarocyuve-beep.github.io/VETLINK-VSM/

**Install APK igezweho:** https://github.com/sarocyuve-beep/VETLINK-VSM/releases/latest/download/VETLINK-v0.1.2.apk

**VETLINK** ni porogaramu ya telefone (Android) yo kwandikisha no gukurikirana amatungo mu Karere ka Musanze, u Rwanda. Ikoreshwa n'abashinzwe amatungo mu mirenge (SAROs), abaveterineri n'abaworozi mu ibarura ry'amatungo no guhererekanya amakuru.

> *English: VETLINK is an Android livestock registration and tracking app, currently in pilot phase in Musanze District, Rwanda. Built with React Native (Expo) and Firebase.*

## Icyo ikora

- Kwandikisha itungo rishya hakurikijwe ubwoko bwaryo: Inka, Ihene, Intama, Ingurube, Inkoko, Imbwa/Injangwe, Ifarashi, Ubuki, Amafi
- Ifishi yihariye kuri buri bwoko bw'itungo, ihuye n'imiterere y'u Rwanda
- Inka ziri mu bwishingizi zishyirwamo microchip
- Kohereza amatangazo (push notifications) hakoreshejwe Firebase Cloud Messaging

## Ikoranabuhanga

| Igice | Ibikoreshwa |
|---|---|
| Framework | React Native (Expo), JavaScript engine: Hermes |
| Ururimi rwa native | Kotlin 1.9.23 |
| Android | `minSdk 23` · `compileSdk / targetSdk 34` |
| Build tools | Android Gradle Plugin 8.5.0 · Gradle 8.8 · NDK 26.1 |
| Backend | Firebase (project `vetlink-mobile`) |
| Package name | `com.vetlink.mobile` |
| Version | `0.1.1` (versionCode 2) |

Porogaramu ikoresha portrait gusa, kandi ifite deep link scheme `com.vetlink.mobile://`.

## Ibiri muri iyi repo

Iyi repo ni **ububiko bwa `android/` bwonyine** bw'umushinga wa Expo / React Native. Code ya JavaScript (`package.json`, `app.json`, `src/`) **ntiyimo**; harimo gusa JS bundle yamaze gukorwa (`app/src/main/assets/index.android.bundle`).

```
.
├── app/                         Porogaramu ya Android
│   ├── src/main/java/com/vetlink/mobile/   MainActivity, MainApplication (Kotlin)
│   ├── src/main/res/            Amashusho, amabara, strings, fonts z'amashusho (icons)
│   ├── src/main/assets/         JS bundle (index.android.bundle)
│   ├── build.gradle             Igenamiterere rya build n'iryo gusinya (signing)
│   ├── proguard-rules.pro       Amategeko ya ProGuard
│   ├── new.sh / new.ps1         Scripts zo gusukura no kongera kubaka (Linux/Mac · Windows)
│   └── google-services.json     Igenamiterere rya Firebase (reba igice cy'umutekano)
├── react-settings-plugin/       Gradle plugin ikenewe kuri React Native 0.74.x (autolinking)
├── gradle/wrapper/              Gradle wrapper 8.8
├── build.gradle                 Igenamiterere rusange rya build
├── settings.gradle              Imikorere ya autolinking ya Expo / React Native
└── gradle.properties            Ibipimo bya Gradle (Hermes, ProGuard, architectures...)
```

## Uko wayubaka

Iyi repo **ntishobora kubakwa yonyine**, kuko `settings.gradle` na `build.gradle` bishakira `react-native` na `expo` muri `node_modules` y'umushinga mukuru.

1. Shyira iyi repo mu bubiko bwa `android/` bw'umushinga wa Expo (aho `package.json` iri).
2. Mu mizi y'umushinga mukuru, kora:
   ```bash
   npm install
   ```
3. Fungura `android/` muri **Android Studio**, utegereze **Gradle Sync**, hanyuma ukande **Run ▶**.

Cyangwa ukoresheje command line:

```bash
cd android
./gradlew :app:installDebug      # Debug (kuri telefone cyangwa emulator)
./gradlew :app:assembleRelease   # Release APK (ikeneye signing keys)
```

**Ibisabwa:** Node.js, JDK 17, Android SDK 34, NDK 26.1.10909125.

### Scripts zo gusukura no kongera kubaka

`app/new.sh` (Linux/Mac) na `app/new.ps1` (Windows) bisukura caches, bikubaka bikanashyira app kuri telefone, hanyuma bigatangiza Metro (`npx expo start --android --clear`). Zikorera mu mizi y'umushinga mukuru, atari muri iyi repo yonyine.

## Gusinya Release (Signing)

Release ikoresha ibi bipimo bya Gradle:

```
VETLINK_RELEASE_STORE_FILE
VETLINK_RELEASE_KEY_ALIAS
VETLINK_RELEASE_STORE_PASSWORD
VETLINK_RELEASE_KEY_PASSWORD
```

**Ntushyire ijambobanga na keystore muri Git.** Bishyire muri `~/.gradle/gradle.properties` (kuri mudasobwa yawe gusa), kandi ubike `release.keystore` ahandi hizewe. Uyitakaje ntushobora kuvugurura app kuri Google Play.

## Ibyemezo (Permissions)

`INTERNET` · `RECORD_AUDIO` · `READ_EXTERNAL_STORAGE` · `WRITE_EXTERNAL_STORAGE` · `VIBRATE` · `SYSTEM_ALERT_WINDOW`

## Ifishi yo kwandikisha amatungo

Indangantego yo kwandikisha no ifishi y'inyandiko ibyemerera itsinda ry'iterambere, byongeyeho muri iyi repo:

- [`docs/forms/VETLINK_Amafishi_yo_Kwandikisha_Amatungo.xlsx`](docs/forms/VETLINK_Amafishi_yo_Kwandikisha_Amatungo.xlsx) — ifishi ya Excel ku bwoko bwose bw'amatungo.
- [`docs/forms/vetlink_registration_schema.json`](docs/forms/vetlink_registration_schema.json) — indangantego ya JSON Schema ya data, ihuriweho n'imirima rusange n'imirima yihariye ku bwoko.
- [`app/src/main/assets/registration_schema.json`](app/src/main/assets/registration_schema.json) — JSON Schema ifite ku ruhande rwa Android kugira ikoreshwe n'JS bundle cyangwa imoduli y'inyuma.

Amoko yateganyijwe: Inka, Ihene, Intama, Ingurube, Inkoko, Imbwa/Injangwe, Ifarashi, Ubuki, Amafi, n'Urukwavu.

## Uko bimeze ubu

Icyiciro cy'igerageza (**pilot**) mu Karere ka Musanze. Zimwe mu ngingo zikiri gutunganywa.

## Nyiri umushinga

Bernard, Musanze District, Rwanda.
