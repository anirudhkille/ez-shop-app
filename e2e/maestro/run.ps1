# Opens the Expo Go experience and runs the Maestro suite.
#
# Requirements: Metro for this project and the API are already running, an
# Android emulator/device is connected, Expo Go is installed and Maestro is on
# PATH (or set MAESTRO_BIN).

param(
  [string]$Email = $(if ($env:E2E_EMAIL) { $env:E2E_EMAIL } else { "mobile-e2e@ezshop.test" }),
  [string]$Password = $(if ($env:E2E_PASSWORD) { $env:E2E_PASSWORD } else { "EzShop.E2E@Test1234!" }),
  [int]$MetroPort = 8081,
  [int]$ApiPort = 7777,
  [string]$Maestro = $(if ($env:MAESTRO_BIN) { $env:MAESTRO_BIN } else { "maestro" })
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$appUrl = "exp://127.0.0.1:$MetroPort`?__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1"

adb reverse "tcp:$MetroPort" "tcp:$MetroPort" | Out-Null
adb reverse "tcp:$ApiPort" "tcp:$ApiPort" | Out-Null

adb shell am start -n host.exp.exponent/.LauncherActivity -a android.intent.action.VIEW -d $appUrl | Out-Null

$deadline = (Get-Date).AddMinutes(6)
while ((Get-Date) -lt $deadline) {
  $focus = (adb shell dumpsys window | Select-String "mCurrentFocus" | Select-Object -First 1).Line
  if ($focus -match "host\.exp\.exponent") { break }
  Start-Sleep -Seconds 5
}

Push-Location $PSScriptRoot
try {
  & $Maestro test -e "E2E_EMAIL=$Email" -e "E2E_PASSWORD=$Password" flows
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
