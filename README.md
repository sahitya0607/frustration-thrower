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

The `main` branch deploys through the GitHub Actions workflow in `.github/workflows/deploy.yml`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The workflow builds the static site with `/frustration-thrower` as its base path and publishes the `out` directory.

Profiles, settings, and session history are stored in the browser on the current device. This is a local prototype; it does not sync data between devices.
