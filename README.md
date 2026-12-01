# PillPal – Medication Reminder, Effects Journal and Trusted Drug Information

COMP 4310 Web Health Informatics, Lakehead University. P4 working prototype.

PillPal is a cross-platform mobile app (React Native / Expo) that helps patients and family caregivers:

1. **add medications** from the U.S. National Library of Medicine's **RxNorm** vocabulary (standardized names + RxCUI), with manual entry as an offline fallback,
2. **get reminders** that fire on the phone even when the app is closed or offline,
3. **record each dose** as Taken / Skipped / Missed (Missed is applied automatically after a grace period),
4. **note how a medication makes them feel** after taking it (mood, side effects, relief, free text). These notes are automatically **checked against the medication's official FDA label**,
5. **review history and adherence** (7 / 30 / 90 days, per medication, daily chart),
6. **read trusted drug information** from the openFDA label, organized into clearly titled sections with the boxed warning first and saved locally for offline use, and
7. **share a summary with a clinician** (medications + adherence + journal) only when they choose.

> PillPal is an organizational and informational tool. It does not diagnose, recommend treatment, or replace a doctor or pharmacist. All demo data is synthetic.

<p>
  <img src="docs/screenshots/01-today.jpg" width="200" alt="Today: timeline of doses with a progress ring" />
  <img src="docs/screenshots/04-how-do-you-feel.jpg" width="200" alt="How are you feeling? journal entry" />
  <img src="docs/screenshots/05-label-check.jpg" width="200" alt="Reported effects checked against the FDA label" />
  <img src="docs/screenshots/06-journal.jpg" width="200" alt="Effects journal with mood over time" />
</p>
<p>
  <img src="docs/screenshots/02-rxnorm-search.jpg" width="200" alt="RxNorm search handles the misspelling lipitr" />
  <img src="docs/screenshots/08-drug-information.jpg" width="200" alt="Official FDA label information, boxed warning first" />
  <img src="docs/screenshots/09-history.jpg" width="200" alt="History and adherence over 30 days" />
  <img src="docs/screenshots/10-clinician-report.jpg" width="200" alt="Clinician summary shared only when the user chooses" />
</p>

---

## What makes it more than a reminder app

| | Generic reminder app | PillPal |
|---|---|---|
| Medication entry | Free text | RxNorm search (handles misspellings, e.g. "lipitr" → Lipitor), stores RxCUI |
| After a dose | Nothing | "How are you feeling?" journal (mood, 22 effect tags, severity, relief, timing, free text) |
| Side effects | User has to look them up | Each reported effect is matched **on-device** against the FDA label's adverse-reactions and warnings sections, with the source excerpt shown |
| Drug info | None | Official FDA label information, organized into readable sections, cached offline, and linked to DailyMed |
| Privacy | Varies | Personal schedules, dose history and journal data stay on-device. Only drug names or public identifiers are sent to RxNorm/openFDA for medication-information lookup |
| Sharing | None | A clinician summary for medication reconciliation, shared only through the OS share sheet when the user chooses |

---

## Look and feel

The UI uses free, open-source pieces rather than a stock component kit:

- [Phosphor Icons](https://phosphoricons.com) (MIT) via `phosphor-react-native`
- [Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) (OFL) for body text. It was designed by the Braille Institute for low-vision readers.
- [Fraunces](https://fonts.google.com/specimen/Fraunces) (OFL) for headings and numbers
- [`@react-native-community/datetimepicker`](https://github.com/react-native-datetimepicker/datetimepicker) (MIT) for reminder times: the Material clock on Android, the compact picker on iOS, and the browser's time input on web
- [`@expo/react-native-action-sheet`](https://github.com/expo/react-native-action-sheet) (MIT) for choices such as correcting a dose record: the native action sheet on iOS and a bottom sheet on Android and web
- Design rules from [Impeccable](https://impeccable.style) (Apache-2.0) for app screens on iOS and Android: platform controls, grouped sections, 44 pt touch targets, no decorative labels or rings
- A warm "paper" palette checked for WCAG 2.1 AA contrast (`scripts/contrast-check.mjs`), plus a colour capsule for each medication

---

## Repository layout

```text
Comp-4310-Project/
├── app/                      React Native (Expo SDK 58, TypeScript, Expo Router)
│   ├── src/app/              screens (file-based routes)
│   │   ├── (tabs)/           Today · Meds · Journal · History · Settings
│   │   ├── med/              add, edit, detail
│   │   ├── note.tsx          "How are you feeling?" effects journal entry
│   │   ├── label.tsx         official FDA label (medication information)
│   │   └── report.tsx        clinician summary
│   ├── src/core/             pure, unit-tested logic: schedules, grace period, adherence,
│   │                         refills, effects ↔ label matching, RxNorm/openFDA parsing, report
│   ├── src/data/             SQLite schema/migrations, repository, SQLCipher key setup, seed data
│   ├── src/services/         notifications (reminder engine), drug info lookups, dose use-cases
│   └── __tests__/            Jest tests (core logic + the real SQL via node:sqlite) + API fixtures
├── scripts/contrast-check.mjs  WCAG 2.1 AA colour-contrast check
└── docs/                     screenshots, test evidence, P4 report
```

There is currently no custom backend server. The application runs primarily on-device and communicates directly with the public RxNorm and openFDA APIs when medication-information lookup is required.

---

## Requirements

- **Node.js 20+** (tested on Node 26). Node 22.5+ is needed to run the data-layer tests, which use `node:sqlite`.
- For the phone: the **Expo Go** app (Android / iOS), or an Android emulator / iOS simulator.

## Setup and run

```bash
git clone https://github.com/C-Max38/Comp-4310-Project.git
cd Comp-4310-Project/app
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on your phone. The phone and computer should normally be on the same Wi-Fi network, or use:

```bash
npx expo start --tunnel
```

- **Settings → Load synthetic demo data** adds a demo person with 4 real medications (real RxCUIs), 30 days of dose history and journal notes.
- `npx expo start --web` runs a browser preview.
- Reminders and encryption require a phone/native build; the remaining application functionality can be previewed on web.
- Use the web preview in **one tab only**. The browser database can only be opened by one tab at a time, so a second tab, or sometimes a hard reload, may show a blank page until the first tab is closed.

### Encrypted database (SQLCipher)

`app.json` enables SQLCipher through `expo-sqlite` using `useSQLCipher: true`.

The encryption key is a random 256-bit value stored using `expo-secure-store`, which uses protected device storage such as the iOS Keychain or Android Keystore.

**Expo Go does not include SQLCipher**, so the application runs without SQLCipher encryption when opened through Expo Go. The app reports this limitation under **Settings → Privacy & security**.

To run PillPal with SQLCipher enabled, create a development build:

```bash
cd app
npx expo run:android
```

or:

```bash
npx eas-cli@latest build --profile development
```

---

## Tests

From the repository root:

```bash
cd app
npm test
npm run typecheck
npx eslint .
```

The Jest suite covers:

- scheduling,
- grace-period logic,
- adherence calculations,
- refill logic,
- effects ↔ FDA-label matching,
- RxNorm/openFDA parsing,
- SQL repository behaviour, and
- E3 performance testing using approximately 3,800 dose records.

Run the WCAG 2.1 AA colour-contrast check from the repository root:

```bash
node scripts/contrast-check.mjs
```

Latest results are saved in [`docs/evidence/`](docs/evidence).

---

## Data sources and privacy

| Service | What PillPal sends | Why |
|---|---|---|
| RxNorm / RxNav (NLM) | Typed drug name or an RxCUI | Standardized medication search |
| openFDA drug label API | RxCUI or generic medication name | Retrieve official drug-label information |

Personal information such as medication schedules, dose history and journal notes remains in the on-device SQLite database.

Only medication names or public drug identifiers required for medication-information lookup are sent to RxNorm/openFDA.

The clinician summary leaves the application only when the user explicitly chooses to share it through the operating system's share sheet.

See [`docs/SECURITY.md`](docs/SECURITY.md) for why PillPal has no accounts, the risks of on-device storage, and how the app handles them.

No API keys, credentials, or real patient information are stored in this repository.

---

## Security design and why we chose it

At the prototype presentation, people asked whether it is safe to keep health data only on the phone with no accounts. This section explains the choices we made and why they make sense for a medication app. The full threat-by-threat write-up is in [`docs/SECURITY.md`](docs/SECURITY.md).

### Why no accounts and no server

- **No central database to breach.** A server holding many people's medication lists is a valuable target. Medication names can reveal diagnoses such as depression, HIV or epilepsy. With PillPal, an attacker would have to get hold of each phone one at a time.
- **No passwords to leak.** Without accounts, there is nothing to phish, reuse or stuff from another site's breach.
- **Data minimization.** Canadian privacy law (PIPEDA, and PHIPA in Ontario) says to collect only what you need. PillPal does not need anyone's name, email or medication list on a server to remind them to take a pill, so it never collects them.
- **Works offline.** Reminders and dose records don't depend on a network connection or on a server staying up.

Keeping data on the device moves the risk from "one server breach exposes everyone" to "one lost phone exposes one person". The measures below address that smaller risk.

### Security measures PillPal has

| Measure | What it does | Why it makes sense |
|---|---|---|
| **Encrypted database (SQLCipher)** | The SQLite database is encrypted with AES-256. The random 256-bit key is stored in the iOS Keychain / Android Keystore as *when unlocked, this device only* (`data/device-db.ts`). | A lost or stolen phone does not expose the data file. Because the key never leaves the device, a copied database or backup can't be decrypted somewhere else. |
| **Optional app lock** | Face ID, fingerprint or the device passcode is required when PillPal opens and after 60 seconds in the background (`components/LockGate.tsx`). | It protects data on a phone that is unlocked but shared, or handed to someone else. This matters most for caregivers who hold other people's information. |
| **Private reminders (on by default)** | Lock-screen reminders say "Medication reminder: your 8:00 AM dose is due" without naming the drug. On Android, the notification channel is also marked private (`services/notifications.ts`). | Anyone near the phone can see the lock screen, and a drug name alone can reveal a condition. Users can turn names back on if they want. |
| **Optional screenshot blocking** | Blocks screenshots and screen recording, and hides the app-switcher preview (`expo-screen-capture`). | It stops health details from leaking through shoulder-surfing, screen sharing or stray screenshots. |
| **No cloud backup of the database** | Android auto-backup is turned off (`allowBackup: false` in `app.json`). | Cloud backups would copy health data off the device without the user choosing to share it. |
| **Delete my data really deletes** | Clears every table, including the drug-search and label caches, then runs `VACUUM` with `PRAGMA secure_delete = ON` (`data/repo.ts`, `data/schema.ts`). | The search cache holds every drug name the user has typed. Without secure delete and VACUUM, "deleted" rows can still be recovered from the file. |
| **Minimal network traffic** | Only a typed drug name or a public RxCUI is sent to RxNorm and openFDA, over HTTPS. Results are cached on the device. | No schedule, dose history, journal note or personal detail ever leaves the phone. Caching also means repeat lookups stay offline. |
| **User-controlled sharing** | The clinician summary leaves the app only through the OS share sheet when the user taps Share. | Sharing is always the user's decision, and nothing is uploaded in the background. |
| **No secrets in the repo** | The public NLM and FDA APIs need no keys, and the repo has no credentials or real patient data. The demo uses synthetic data only. | A leaked repository can't expose anything sensitive. |

### Known limitations

- **Expo Go and the web preview are not encrypted.** Expo Go doesn't include SQLCipher, and the browser stores data in plain form. The app says this under **Settings → Privacy & security**. Development and production builds have encryption turned on.
- **A lost or broken phone means lost history.** This is the trade-off of having no accounts. The next step is an encrypted backup file that the user controls (see `docs/SECURITY.md`, recommendation 1).
- **A rooted or jailbroken phone** weakens on-device protection, including the keystore. This is true of every mobile app.

If caregiver sync is added later, records should be end-to-end encrypted on the phone before upload, so the server only ever stores data it cannot read.

---

## P3 requirement status (summary)

| Req | Status |
|---|---|
| FR1 add / edit / remove medications | Complete (RxNorm + manual fallback, stop-taking vs delete) |
| FR2 configurable reminder times | Complete (multiple times, days of week) |
| FR3 notifications when due | Implemented with local notifications (rolling 7-day window, Taken/Skip actions). Reliability test E2 on devices pending |
| FR4 Taken / Skipped / Missed | Complete (from app or notification; auto-missed after grace period; corrections) |
| FR5 medication history | Complete |
| FR6 adherence | Complete (7/30/90 days, per medication, daily chart) |
| FR7 trusted drug information | Complete (openFDA label by RxCUI, organized sections, cached offline, DailyMed link) |
| FR8 optional AI explanation | Removed from scope: the team chose to focus on the core workflow |
| Effects journal (notes after a dose) | Complete, with on-device FDA-label matching |
| Caregiver / professional roles | Partial: local multi-profile and role-based home. Firebase accounts, sync and invite links are not implemented |
| NFR3 encrypted storage | SQLCipher configured. Active in development builds, not in Expo Go |
| NFR3 device privacy | App lock (Face ID / fingerprint / passcode), private lock-screen reminders (default on), screenshot blocking, Android cloud backup off, full wipe on "Delete my data" |

See [`docs/report/P4-Report.pdf`](docs/report/P4-Report.pdf) for the full progress report and [`docs/SECURITY.md`](docs/SECURITY.md) for the security and privacy design.
