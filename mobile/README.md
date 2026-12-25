# Mobile App

The Expo application of RoommateMatch. It has the four screens of the core workflow: sign-in, "About you" (consent, profile, questionnaire, preferences), matches, and the comparison with one candidate.

Needs Node.js 22.13 or newer and the running [Backend API](../backend/README.md).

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
