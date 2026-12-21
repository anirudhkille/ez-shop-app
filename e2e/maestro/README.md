# Mobile E2E (Maestro)

Native Android UI tests for the Expo app. Expo Go is the app under test, so
`appId` is `host.exp.exponent`; the runner opens this project through an
explicit deep-link intent.

## Prerequisites

- Android emulator or device connected (`adb devices`).
- Expo Go installed on the device.
- Metro running for this project (`bun start`) and the API reachable at the
  URL in `.env`.
- A seeded customer account. The main repo's e2e seed helpers create one
  directly in MongoDB (`mobile-e2e@ezshop.test` with `EzShop.E2E@Test1234!`).
- Maestro installed (see below) and Java 17+.

## Install Maestro

Download `maestro.zip` from the Maestro GitHub releases, unzip it and add its
`bin` folder to `PATH`. Set `MAESTRO_BIN` if you do not want it on `PATH`.

## Run

```powershell
./e2e/maestro/run.ps1
```

The runner:

1. forwards Metro (`8081`) and the API (`7777`) with `adb reverse`,
2. opens the experience with an explicit `host.exp.exponent` intent,
3. waits for Expo Go to come to the foreground,
4. runs every flow in `flows/` in file-name order.

Credentials default to the seeded account and can be overridden with
`E2E_EMAIL` / `E2E_PASSWORD` or the `-Email` / `-Password` parameters.

## Flows

| Flow              | Covers                                                 |
| ----------------- | ------------------------------------------------------ |
| `01-login`        | Idempotent login, tab bar present                      |
| `02-browse`       | Home feed content, Shop navigation                     |
| `03-shop-product` | Catalogue, product detail, size validation toast       |
| `04-account`      | Account menu entries                                   |
| `05-cart`         | Cart tab                                               |
| `06-assistant`    | Assistant panel, clear, send, stream completion, close |

## Notes

- Flows share the session created by `01-login`, so they run as one suite.
- Swipe-based scrolling is avoided: the emulator uses gesture navigation and
  full-screen swipes can trigger the system Home gesture or the notification
  shade. Tab taps and content assertions are used instead.
- The Google sign-in button hides automatically when the native module is not
  available (as in Expo Go).
