# Frustration Thrower

<p align="center">
  <a href="https://sahitya0607.github.io/frustration-thrower/"><strong>▶ Open Frustration Thrower</strong></a>
</p>

A browser based 3D arcade stress relief game. Create a local player profile, explore the environments, and play short physics sessions against fictional rivals.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## GitHub Pages deployment

GitHub Pages serves the static export from the root of the `main` branch. To publish an update, build with `NEXT_PUBLIC_BASE_PATH=/frustration-thrower`, then copy the contents of `out` into the repository root and push the generated files. The `.nojekyll` file keeps Next.js assets under `_next` available to Pages.

Profiles, settings, and session history are stored in the browser on the current device. This is a local prototype; it does not sync data between devices.
