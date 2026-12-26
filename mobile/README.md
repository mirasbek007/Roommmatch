# Mobile App

The Expo application of RoommateMatch. The screens follow the Figma prototype of RMM-9 (Pre-Defense 1 report, section 9) and are in Russian like the prototype: welcome, registration, sign-in, four setup steps, matches, candidate, compatibility, filters and "my profile".

The prototype shows some data that the Backend API does not store or send yet, so the app leaves it out instead of inventing it: age and year of study, "about me", photo, district, type of housing, move-in date, number of roommates, the budget of a candidate, and hiding the profile. The questionnaire keeps the full scales of the API instead of the two answers per question of the prototype. "Filters" edits the mandatory conditions, which the server applies.

Needs Node.js 22.13 or newer and the running [Backend API](../backend/README.md).

![The twelve screens with invented data](screens.png)

## Start

```
cd mobile
npm ci
npm run typecheck
npm run web                     # opens a preview at http://localhost:8081
```

On an Android phone with Expo Go in the same Wi-Fi network, give the app the address of the computer, because `localhost` on the phone is the phone itself:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000 npm start
```

In Windows PowerShell: `$env:EXPO_PUBLIC_API_URL="http://192.168.1.10:3000"; npm start`. Replace the address with that of your computer.

## State

Checked in the web preview only. The Android bundle builds, but the app has not run on a phone yet. There are no automated tests of the screens yet.
