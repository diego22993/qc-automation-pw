# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: practice/PracticeTestLogin.spec.ts >> Practice Test Automation - Login >> login valido
- Location: tests/practice/PracticeTestLogin.spec.ts:11:11

# Error details

```
Error: browserType.launch: Failed to launch the browser process.
Browser logs:

<launching> /Users/candelariaalarcon/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /var/folders/5_/2h3y_tmx3xl0yq1ddvbls44r0000gn/T/playwright_firefoxdev_profile-oxnc3m -juggler-pipe -silent
<launched> pid=4542
[pid=4542][err] *** You are running in headless mode.
[pid=4542][err] Could not find profile folder.
[pid=4542] <process did exit: exitCode=1, signal=null>
[pid=4542] starting temporary directories cleanup
Call log:
  - <launching> /Users/candelariaalarcon/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox -no-remote -headless -profile /var/folders/5_/2h3y_tmx3xl0yq1ddvbls44r0000gn/T/playwright_firefoxdev_profile-oxnc3m -juggler-pipe -silent
  - <launched> pid=4542
  - [pid=4542][err] *** You are running in headless mode.
  - [pid=4542][err] Could not find profile folder.
  - [pid=4542] <process did exit: exitCode=1, signal=null>
  - [pid=4542] starting temporary directories cleanup
  - [pid=4542] <gracefully close start>
  - [pid=4542] <kill>
  - [pid=4542] <skipped force kill spawnedProcess.killed=false processClosed=true>
  - [pid=4542] finished temporary directories cleanup
  - [pid=4542] <gracefully close end>

```