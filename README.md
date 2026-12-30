<p align="center">
  <a href="https://daymind-usman.vercel.app/launch.html"><img src="docs/daymind.svg" width="100%" alt="DayMind · Make room for what matters. Android, iOS and web."></a>
</p>

<div align="center">

### [Launch DayMind ↗](https://daymind-usman.vercel.app/launch.html)　 ·　 [Install on your phone](docs/SETUP.md#1-choose-how-to-run-it)　 ·　 [Download source](https://github.com/chuaudarymuhammadusman/daymind/archive/refs/heads/main.zip)

**English & 简体中文**　 /　 **Offline after first load**　 /　 **No account required**

</div>

---

<a href="https://daymind-usman.vercel.app/launch.html"><img src="docs/launch.png" align="right" width="124" alt="Scan to open DayMind on a phone"></a>

## Plan the time you have

DayMind is a personal productivity app built as a final university application development course project. It brings tasks, calendars, notes, reminders and focus sessions into one planner. Its local planning assistant considers deadlines, estimated durations and fixed commitments to propose a schedule you can review and edit before saving.

**Try it now.** Scan the QR code or [open the guest planner](https://daymind-usman.vercel.app/launch.html). The starting tasks are fictional. Your edits stay on your device.

<br clear="right">

## One day, five views

<p align="center">
  <img src="docs/day.png" width="18.5%" alt="Home with a sunrise and today's schedule">
  <img src="docs/tasks.png" width="18.5%" alt="Tasks grouped by date and completion">
  <img src="docs/assistant.png" width="18.5%" alt="Starfish above the task capture field">
  <img src="docs/calendar.png" width="18.5%" alt="Weekly calendar and timeline">
  <img src="docs/profile.png" width="18.5%" alt="Local profile and preferences">
</p>

**Home** shows the next three tasks on a phone. Open **Tasks** for the full list or **Calendar** to move between days, weeks and months. Each view uses the same timeline. Complete a task in any of them and the others update immediately.

## From a list to a focus session

<p align="center">
  <img src="docs/walkthrough.gif" width="31%" alt="Recorded walkthrough showing the dock, a tap on Starfish and the daily plan">
  &nbsp;
  <img src="docs/home.png" width="31%" alt="Alpine Lake at night with progress and workspace counts">
  &nbsp;
  <img src="docs/focus.png" width="31%" alt="Focus session with a live countdown ring">
</p>

| Capture | Plan | Focus |
| --- | --- | --- |
| Type a list in English or Chinese. Review titles, time estimates and dates. | Check the day, week or month. Keep fixed events in place and see what cannot fit. | Choose a task, start the timer and see the completed session in Insights. |

## When the morning gets away from you

Imagine it is **10:30**. You missed two one-hour work blocks, and a fixed meeting begins at 11:00. Neither task fits the remaining half hour.

![The original 9 and 10 am tasks move to noon and 1 pm. The fixed meeting stays at 11 am.](docs/rescue.svg)

With meals disabled and breaks at zero in **Day settings**, **Rescue my day** keeps the meeting fixed, moves the high-priority report to noon and schedules design work at 13:00. You decide whether to apply the changes. This example runs through the [same scheduling function](src/domain.ts) as the app. [Recreate the chart](scripts/graphics.mjs) with `node scripts/graphics.mjs`.

## Make it yours

<p align="center">
  <img width="30%" src="docs/day.png" alt="Alpine Lake in daylight">
  &nbsp;
  <img width="30%" src="docs/forest-valley.png" alt="Forest Valley at night">
  &nbsp;
  <img width="30%" src="docs/snowy-peaks.png" alt="Snowy Peaks in daylight">
</p>

- **Appearance** — Choose a landscape once in Quick settings. Light shows its daytime view, Dark shows its night view, and System follows your device. Alpine Lake is the default. Forest Valley, Snowy Peaks and the four original illustrations also work offline.
- **Workspaces** — Filter by Work, Study, Goals or Daily. Fixed commitments in other spaces still protect their time.
- **Memory** — Set a preferred time directly or let DayMind learn from completed tasks. Inspect the evidence, override a suggestion or clear the pattern.

**Profile → Theme Studio** offers Aurora Glass, Minimal and Midnight. Choose an accent or adjust primary, background, card, accent and text colors individually. The web picker, swatches and hex fields show the selected color. The app adjusts displayed shades for readability in each mode. Customize typography, corners, spacing, navigation glass, icons, Home widgets and optional slow wallpaper motion. Device motion preferences take priority.

Tap the star in the dock to open Assistant. Tap the large star to make it turn. For a quiet interface, choose **⋯ → Still**. The same menu lets you switch languages and choose a wallpaper.

<details>
<summary><b>See the desktop workspace</b></summary>

On a wide screen the sidebar keeps the planner, tools and preferences in reach. The day's timeline sits beside the workspaces and suggestions.

![Desktop view with a sidebar, timeline and suggestions](docs/desktop.png)

</details>

## Ask about your day

Enter a name on Home or skip it. You can change or clear it in Profile. The name and appearance stay on this device when you switch between the demo and a clean planner.

Ask DayMind “What’s on today?”, “What have I finished?” or “How do reminders work?” The local guide uses rules and the current planner, including any sample tasks. It reads across all workspaces. Use **Brain dump** separately to create tasks. Questions are never sent to a model.

For a guided schedule, try “Plan a schedule for me to study artificial neural networks.” You can give several details together, such as “Tomorrow 11am to 6pm, two hours by 5pm” and “Busy 2pm to 3pm, 10 min breaks.” Review the proposed work blocks, adjust the draft and choose whether to add in-app reminders before approving. Existing calendar times stay reserved. You can undo the last chat plan while its tasks and linked reminders are unchanged and no associated timer is active.

The current draft and last 30 exchanges are stored locally with your planner. Open **Chat history** to review or clear them. Clearing chat also removes chat undo history and leaves saved tasks in place.

## Try the full flow in three minutes

1. Open **Assistant** and enter `Review notes 20 min, prepare slides tomorrow 1h!` or `今天复习20分钟，明天准备幻灯片1小时！`. Compare the drafts with your text and save.
2. Open **Home → Plan my day**. Open **Day settings** to set waking hours, lunch, dinner and breaks. Clear a meal time to skip it. Review each task, adjust the order or remove a time slot, then choose **Apply schedule**. **Calendar → Undo schedule** restores the prior times, settings and reminders until the next task or note change or reload.
3. Mark a task complete. Open **Menu → Focus** and try the one-minute timer. Look for the session in **History** and **Insights**.
4. Switch the language and theme in **Profile → Settings** and reload the page.
5. To remove the examples, use **Profile → Start with a clean planner → Start empty**. Export anything you want to keep before resetting.

## Under the hood

```mermaid
flowchart LR
  A[Task list] --> D[Local planner]
  B[Fixed calendar blocks] --> D
  C[Chosen hours] --> D
  D --> E[Review proposed changes]
  E -->|Accept| F[(Device storage)]
  E -->|Cancel| G[Keep original plan]
  F --> H[History and insights]
  H -. Learning enabled .-> C
  classDef planner fill:#c5b6ff,color:#221e36,stroke:#8d7ad6
  classDef local fill:#9aead1,color:#132d29,stroke:#3a9d87
  class D,E planner
  class F,H local
```

<details>
<summary><b>How suggestions and memory work</b></summary>

The local parser handles simple time phrases, explicit dates and priorities. It does not offer open-ended chat. The planner checks every workspace and tries five-minute boundaries within one local day. Defaults are 08:00–22:00 with five minutes between tasks and 45-minute meals at 12:30 and 19:00. Fixed commitments remain in place. Tasks that cannot fit stay on the list. Smart Gap compares free minutes with task lengths. Low energy mode limits suggestions to 25 minutes.

Learning is off by default. When enabled, DayMind considers up to 20 distinct recent task completions, excluding sample tasks. At least five observations and 70% agreement are needed to infer a preference before or after 14:00. Explicit choices win. Clearing learning excludes prior completions from future inference.

</details>

<details>
<summary><b>Privacy, offline use and limits</b></summary>

AsyncStorage holds local data. There are no accounts, external model calls or cross-device sync. Times use the device clock. Reminders work while the app is open. Start reminders follow their task until edited or snoozed. Background notifications are unavailable. History keeps the latest 1,000 actions. JSON export creates a readable snapshot. There is no import feature in this version.

The web build caches the app after an online load. Browser and native storage are separate. Clearing site data removes the planner. See [release limitations](docs/SETUP.md#limitations).

</details>

## Run it locally

Install **Node.js 24** and Git, then run

```sh
git clone https://github.com/chuaudarymuhammadusman/daymind.git
cd daymind
npm ci
npm run build
npm run preview
```

Visit [127.0.0.1:4179](http://127.0.0.1:4179). For native development, run `npm start` and open the project with an Expo Go client compatible with SDK 58. [Full setup and deployment guide →](docs/SETUP.md)

| Check | How to reproduce | Coverage |
| --- | --- | --- |
| TypeScript | `npm run check` | Shared mobile and web code |
| [Planning](tests/domain.test.mjs) and [appearance](tests/appearance.test.mjs) | `npm test` | Scheduling, learning, contrast and scene changes |
| [Guest flows](tests/app.spec.ts) and [interface](tests/aurora.spec.ts) | `npm run e2e` | Offline restart, stale cache recovery, movement, language and focus |
| [Native exports](.github/workflows/check.yml) | [Build commands](docs/SETUP.md#5-reproduce-the-checks) | iOS and Android JavaScript bundles |

The browser tests use Chrome by default. Set `DAYMIND_BROWSER` to an installed Chromium executable for the same tests in another environment. Native exports still require physical-device testing before a store release.

---

**Project by [Kazim Muhammad Usman](https://github.com/chuaudarymuhammadusman)**

Built with React Native, Expo and TypeScript. [Starfish](assets/glass-star.png) · [Alpine](assets/alpine.png) · [Lucide icons](docs/Lucide-LICENSE.txt) · [Manrope typeface](docs/Manrope-LICENSE.txt) · [Expo template license](LICENSE)
