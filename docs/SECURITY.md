# PillPal security and privacy

This note answers the question raised at the prototype presentation: **"Is it safe to keep health data only on the phone, with no accounts?"**

Short answer: keeping data on the device was a deliberate privacy choice, not a shortcut. It does carry real risks, though. The sections below explain what we chose, what can go wrong, what the app now does about it, and what we would add next.

---

## 1. Why local-only (no accounts) was chosen

| Benefit | Why it matters for medication data |
|---|---|
| **No central database to breach** | A server holding thousands of people's medication lists is a high-value target. With PillPal, an attacker has to get physical access to each phone, one at a time. |
| **No passwords to leak** | No account means no password reuse, credential stuffing or phishing for PillPal logins. |
| **Data minimization** | Canadian privacy law (PIPEDA, and PHIPA in Ontario) says to collect only what is needed. PillPal never collects names, emails or medication lists on a server. |
| **Works offline** | Reminders and records don't depend on a network or on our server staying up. |

This is the same default that Apple Health and many medication apps use: the data stays on the phone unless the user chooses to share it.

---

## 2. The real risks of local storage, and what PillPal does about them

| Risk | What PillPal does | Where |
|---|---|---|
| **Phone is lost or stolen** | The database is encrypted with **SQLCipher** (AES-256). The random 256-bit key is kept in the iOS Keychain / Android Keystore, marked *this device only, when unlocked*. **New: optional app lock** (Face ID, fingerprint or device passcode) when PillPal opens and after 60 s in the background. | `data/device-db.ts`, `components/LockGate.tsx` |
| **Someone sees the lock screen** | **New: reminders hide medication names by default** ("Medication reminder: your 8:00 AM dose is due"). A drug name such as sertraline can reveal a diagnosis. On Android, the notification channel is also marked *private*. Users can opt back in to names. | `services/notifications.ts`, Settings |
| **Shoulder-surfing / app switcher / screenshots** | **New: optional "Block screenshots"** stops screenshots and screen recording, and hides the app-switcher preview. The app lock also covers the app-switcher preview. | `components/LockGate.tsx` |
| **Cloud backups copy the database** | **New: Android auto-backup is turned off** (`allowBackup: false`). On iOS the key is *this-device-only*, so a restored backup can't be decrypted on another phone. | `app.json` |
| **"Delete my data" leaves traces** | **Fixed:** it now also clears the drug-search cache (every drug name the user ever typed) and the label cache. It then runs `VACUUM`, with `secure_delete` on, so deleted rows are overwritten in the file. | `data/repo.ts`, `data/schema.ts` |
| **Data sent over the internet** | Only a typed drug name or a public RxCUI goes to RxNorm / openFDA, over HTTPS. No name, schedule, dose history or journal text ever leaves the phone. Results are cached, so repeat lookups don't go out again. | `services/druginfo.ts` |
| **Sharing with a clinician** | The summary only leaves through the OS share sheet when the user taps Share. Nothing is uploaded automatically. | `app/report.tsx` |

### What is still a limitation (say this openly)

- **Expo Go and the web preview are not encrypted.** Expo Go doesn't include SQLCipher, and the browser stores data unencrypted. The app says this in *Settings → Privacy & security*. The demo uses synthetic data only. A development or production build has encryption on.
- **A broken or lost phone means the data is gone.** This is the real cost of having no accounts. See recommendation 1 below.
- **A rooted or jailbroken phone** can weaken any on-device protection, including the keystore. This applies to every mobile app, banking apps included.

---

## 3. Recommendations (next steps, in priority order)

1. **Encrypted backup file (no account needed).** Add *Export backup* in Settings. It writes the database to a file encrypted with a passphrase the user chooses (PBKDF2/Argon2 + AES-GCM), which they can save to Files, Drive or email. *Import backup* restores it. This fixes "lost phone = lost history" without a server ever seeing readable data.
2. **Optional accounts later, with end-to-end encryption.** When the P3 Firebase design (caregiver sync, invite codes) is built, encrypt each record on the phone before upload. The server would then only store ciphertext, so a breach of the server leaks nothing readable. Use Firebase Auth with MFA, and Firestore security rules that limit each profile to its owner and the caregivers they invited.
3. **Care-professional use needs accounts and audit logs.** A nurse managing many patients on one device is a different situation. Under PHIPA, an organisation that holds patient records (a *health information custodian*) must be able to show who looked at or changed a record. That needs real user accounts, role-based access, an audit trail and session timeouts. For the prototype, the **App lock** is the stand-in.
4. **Turn on App lock automatically for the Caregiver / Care pro roles.** Those roles hold other people's data, so they should be protected by default.
5. **Ship a small offline drug list** (the most common RxNorm names), so common searches never leave the phone.
6. **Clean up reminder bookkeeping keys** (`handled:*` in the settings table), so they don't grow over months of use.

---

## 4. One-minute answer for the presentation

> "We store data only on the phone on purpose. There's no server full of people's medication lists to get breached, and no passwords to leak. The database is encrypted with SQLCipher, and the key lives in the phone's secure hardware keystore. Since the presentation we've added an optional Face ID or passcode lock, private lock-screen reminders that don't name the drug, screenshot blocking, and a 'delete my data' that really wipes everything. The honest trade-off is that if you lose your phone, you lose your history. Our next step is an encrypted backup file you control. When we add accounts for caregivers, the data will be end-to-end encrypted, so even our own server can't read it."
