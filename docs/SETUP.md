# DayMind setup and delivery

## 1. Choose how to run it

- **Review online** using the launch link in the repository. The guest planner opens without registration.
- **Install the web app** on a phone. Open the link in Android Chrome and use the menu's Install app or Add to Home screen option. On iPhone use Safari, Share, Add to Home Screen and, if offered, Open as Web App. On a laptop use the install option in Chrome or Edge where supported. The web app needs an initial online load. Launch it once after installing before testing offline.
- **Run the downloaded web build** by extracting the web release archive and opening a terminal inside the extracted folder containing `dist` and `scripts`. With Node.js 24 installed, run `node scripts/serve.mjs`. Alternatively use `python -m http.server 4179 --bind 127.0.0.1 --directory dist` with Python 3. Open http://127.0.0.1:4179 in a browser. Opening index.html directly will not work.
- **Work with the source** using the following steps.

## 2. Install the tools

Install [Node.js 24](https://nodejs.org/en/download) including npm. Install [Git](https://git-scm.com/downloads) or extract the GitHub source ZIP. Use Chrome for automated browser checks. Windows PowerShell is sufficient. Use a single operating system for dependency installation and builds. Flutter, Docker, WSL, Python, Jupyter, a GPU and API keys are unnecessary for the source build.

```sh
node -v
npm -v
git clone https://github.com/chuaudarymuhammadusman/daymind.git
cd daymind
npm ci
```

If PowerShell blocks npm.ps1 use `npm.cmd` and `npx.cmd`. Install dependencies inside the extracted source directory if using a ZIP. Use `npm ci` on a fresh copy because it replaces the existing dependency tree.

## 3. Start locally

```sh
npm run build
npm run preview
```

Visit http://127.0.0.1:4179 on the same computer. Stop with Ctrl+C. Use `npm run web` for development with live updates. If the port is busy, close the older preview you started. Data is scoped to the browser origin.

## 4. Run the native project

1. Install a compatible [Expo Go](https://expo.dev/go) client for SDK 58. Connect the phone and laptop to the same trusted Wi-Fi.
2. Run `npm start` inside the project. Allow Metro through the private network firewall if prompted.
3. On Android open Expo Go and scan the QR. On iPhone scan with the camera. For iOS follow [Expo's account setup](https://docs.expo.dev/tutorial/create-your-first-app/) if required by the client. The QR is for development and needs the laptop server running.
4. If the client SDK differs or Wi-Fi blocks peer connections, use the installed web app for the demo. To restart Metro with a fresh cache run `npx expo start --clear`.
5. To compile an Android debug build locally, set up Android Studio, its SDK and a compatible JDK using [Expo's Android guide](https://docs.expo.dev/workflow/android-studio-emulator/), then run `npx expo run:android`. Native iOS compilation locally requires macOS and Xcode. Signing and store distribution are separate steps.

## 5. Reproduce the checks

```sh
npm run check
npm test
npm run build
npm run e2e
npx expo export --platform android --platform ios --output-dir .native-check --max-workers 2
```

Playwright uses installed Chrome and starts the loopback server automatically. The last command compiles the native JavaScript bundles. These are not signed APK or IPA packages. On real devices check safe areas, keyboard entry, reminders, background timer recovery, restart persistence and both languages before claiming device coverage.

## 6. Deploy a copy

Import the repository into Vercel using a personal account. Use Node 24, the repository root, install with `npm ci`, build with `npm run build` and publish `dist`. The checked-in vercel.json sets the build and output options. No environment variables are required. Verify the production URL in a private browser and try a reload offline. Retain a local release copy for review environments with limited connectivity.

### Updating an installed copy

If you still see the old robot, save any unfinished draft and close the old DayMind tabs. Open [Launch DayMind](https://daymind-usman.vercel.app/launch.html) online in the same browser profile. This link skips the original cached homepage while keeping your saved planner. Look for Starfish next to DayMind. Once the new release finishes downloading, you can reopen the installed app offline. Avoid clearing site data, which deletes the local planner.

A Git push updates the repository. Only projects with automatic deployments configured also publish the site on push. For a manual release, deploy the reviewed commit to the existing Vercel project, then check that the production address shows the Starfish logo and the five-tab dock on a phone.

## Limitations

DayMind stores the planner on this device. Avoid sensitive data on shared devices. Use one active tab per planner. Clearing site or app storage deletes records. Reminders work while DayMind is open. The local planner understands a limited set of time and priority phrases. Review dates and estimates before saving.

An initial npm audit after compatible fixes reported eight findings, including two high severity, in dependency trees for SVG parsing and Expo tooling. App artwork is bundled and fixed. The app does not load user-supplied SVG. Rerun `npm audit` before wider deployment and review compatible upstream upgrades. Never use a forced downgrade as an automatic fix.
