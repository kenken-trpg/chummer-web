# Publishing

## Manual screenshots

The illustrated manual lives in `frontend/public/manual/`. To refresh all 18
screenshots with the same Japanese sample character, start the local API on
8100 and the frontend on 3100 (set `BACKEND_ORIGIN=http://127.0.0.1:8100`
when building the frontend as well as when starting it), then run:

```sh
node scripts/capture-manual.mjs
node scripts/capture-manual.mjs --en
```

The second command captures 15 English screenshots of Kite in `public/manual/en/img/`. The first command updates the Japanese edition. Review both guides whenever a tab name or workflow changes. Keep the language links and image paths relative so they also work on GitHub Pages.

The script requires Playwright Chromium (`npx playwright install chromium`).
`MANUAL_ORIGIN` can override the frontend URL. It uses an isolated browser
context, creates the sample through the real API, and replaces the WebP images
in `public/manual/img/`. It also records four short animations (`anim-*.webp`,
each with a `-still.webp` last frame the manual shows under reduced motion):
a build's first steps, a copy from the export menu, career mode, and
reading the sample's own `.chum5` back in. Review the images and update the manual's capture date,
captions, and sample description together. Check image loading with
`cd frontend && npm run test:e2e -- e2e/manual.spec.ts --workers=1`.

## YouTube walkthrough

`scripts/record-walkthrough.mjs` records a narrated walkthrough of character
creation (about 90 seconds, 1920×1080): Playwright plays the steps, macOS `say`
(Kyoko) reads one line per scene, and ffmpeg puts the frames and the voice
together. The subtitles, a cursor and the title/end cards are drawn into the
page, so nothing has to be added afterwards. With the same servers as the
manual screenshots running:

```sh
node scripts/record-walkthrough.mjs                       # walkthrough.mp4
node scripts/record-walkthrough.mjs --build-only --bgm music.mp3  # walkthrough-bgm.mp4
node scripts/record-walkthrough.mjs --build-only --bgm music.mp3 --bgm-volume 0.12  # quieter music
```

The output goes to `chummer-walkthrough` in the OS temp directory (`--out` to
change it). `--build-only` re-mixes the last recording without playing it
again; `--bgm` loops the music under the narration, fades it in and out, and
ducks it while the voice speaks. It needs macOS, ffmpeg (`brew install
ffmpeg`), and Playwright Chromium. The script's `scenes` list holds the spoken
line (English words in kana) and the subtitle apart; a word only one engine
misreads goes in its `READINGS` entry instead. Credit the music in the video
description as its licence asks.

For a more natural voice, the lines can be read by another TTS such as
[Irodori-TTS](https://github.com/Aratako/Irodori-TTS) instead of `say`. The
reading happens in that tool's own repository; this side only hands the lines
over and takes the clips back:

```sh
node scripts/record-walkthrough.mjs --narration narration.jsonl
# the other TTS reads each {name, text} line into voices/<name>.wav
node scripts/record-walkthrough.mjs --voice-dir voices --bgm music.mp3
```

`narration.jsonl` has one `{"name": "05-attributes", "text": "…"}` per scene;
`--voice-dir` needs a `<name>.wav` for every name and stops with the missing
ones listed otherwise. A word that TTS misreads goes in `READINGS.narration`,
and only that line has to be read again.

## Application publishing

`publish.sh` pushes a feature branch, creates or reuses its PR, waits for checks,
merges it, waits for CI on that exact merge commit, and deploys the immutable
artifact extracted from that CI's logs. It changes the live service.
Requires Bash, git, authenticated GitHub CLI (`gh`) and Python 3.

For this repository, use the thin wrapper with Chummer's workflow names, image
pattern, changelog preflight and public endpoint verification:

```sh
bash scripts/publish-chummer.sh --existing-commit \
  --title 'Describe the resulting change' --body-file /tmp/pr-description.md
```

The default mode commits **already-staged** changes and requires `--message`.
`--existing-commit` starts from HEAD and requires a clean working tree. Both
modes refuse to overwrite existing progress. PR descriptions should be outside
the working tree. The preflight runs after any commit, before pushing; it checks
the changelog fragment against the freshly fetched base branch.

## Resuming

Progress defaults to `git rev-parse --git-path publish-state.json`, outside the
tracked files and separate for each worktree. Detailed logs go beside it in
`publish-state.json.logs/`. Use `--state-file FILE` and `--log-dir DIR` to choose
other locations. A lock directory prevents simultaneous use of the same state.
After a crash, remove the lock only after confirming no publisher is running.

After a failure, repeat the same command with `--resume` in place of
`--existing-commit` (or in place of `--message MESSAGE` for staged mode):

```sh
bash scripts/publish-chummer.sh --resume \
  --title 'Describe the resulting change' --body-file /tmp/pr-description.md
```

If PR checks failed, fix and commit the change before resuming. A changed HEAD
is accepted only while the saved PR is still open and unmerged. Checks must
exist for the new commit; the merge requires that exact PR head. A merged PR is
reused on restart, including if the process stopped before saving the merge.
After merging, HEAD and the saved repository/workflow configuration must match.

A resume reuses the CI and deployment run IDs already saved. It does not dispatch
another deployment, including after a public verification failure. To retry a
failed workflow, rerun that run in GitHub, then resume. If dispatch succeeded but
its URL was lost (or `gh` did not return one), the script stops rather than guess
which concurrent run belongs to it. Inspect GitHub's run and its image input,
then recover with `--resume --deploy-run ID`. The run's workflow, event and commit
are checked. The saved state belongs to one publication; use another state file
for the next publication or archive the old state after completion.

## Generic configuration

Projects with different workflows can call the common script directly:

```sh
bash scripts/publish.sh --existing-commit \
  --title 'Improve reporting' --body-file /tmp/pr-description.md \
  --ci-workflow ci.yml --deploy-workflow deploy.yml --deploy-input image \
  --artifact-pattern 'published image: (registry\.example/[^ ]+@sha256:[0-9a-f]{64})'
```

The Python regex must have exactly one capture group and find exactly one unique
artifact reference. The script stops if the base branch advances before dispatch,
checks fail, or deployment jobs fail or are skipped. The deployment workflow
must support `workflow_dispatch`; a recent `gh` that returns the dispatched run
URL avoids manual recovery. It never selects the latest unrelated deployment.

Optional `--preflight COMMAND` and `--verify-command COMMAND` run trusted shell
commands from the repository root. Preflight receives `PUBLISH_BASE` (e.g.
`origin/main`) and `PUBLISH_TITLE`. Public verification exits 0 for success, 2 for
incomplete verification, or another code for failure. Chummer's
`verify-public.sh` checks HTTP status and content at `/api/ready` and `/`; a
Cloudflare challenge is incomplete. A real HTTP/content error fails the command
even though deployment already succeeded.

Normal output shows stages and a final PR/merge/artifact/deployment/public-status
report. Full watch output and deployment logs (including serving revision and
traffic information) stay in the log directory; failed stages print their last
40 log lines. Public verification and deployment success are reported separately.

Offline regression tests (no GitHub access or deployment):

```sh
python3 -m unittest discover -s scripts/tests -p 'test_publish.py'
```
