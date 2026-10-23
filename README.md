<div align="center">
  <img src="assets/icon.svg" width="68" height="68" alt="End Date mark" />
  <h1>End Date</h1>
  <p><em>Give a date a shape.</em></p>
  <p><strong>A local countdown with concentric rings for the days, hours, minutes, and seconds still ahead.</strong><br />
  Name the horizon, set a local date and time, and watch the rings turn. Share the exact date with a link.<br />
  No account, no server, no personal date hardcoded into the page.</p>

  <p>
    <a href="https://end-date.pages.dev/"><img src="https://img.shields.io/badge/live-end--date.pages.dev-2f4266?style=flat-square" alt="Live site" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0--or--later-2f4266?style=flat-square" alt="GPL-3.0-or-later license" /></a>
    <a href="https://github.com/lab1207/end-date/actions/workflows/ci.yml"><img src="https://github.com/lab1207/end-date/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
    <a href="https://github.com/lab1207/end-date/stargazers"><img src="https://img.shields.io/github/stars/lab1207/end-date?style=flat-square&color=2f4266" alt="GitHub stars" /></a>
  </p>

  <p><sub>If you have a horizon worth watching, a star helps.</sub></p>
</div>

<br />

<img src="assets/preview-desktop.webp" alt="End Date desktop interface with concentric countdown rings" />

<p align="center">
  <img src="assets/preview-mobile.webp" width="310" alt="End Date mobile interface" />
</p>

<p align="center"><sub>The default horizon: a new decade on 1 January 2030. Every date and title is editable.</sub></p>

## The idea

Most countdowns are a number with a label. End Date treats a target as an occasion: a title, a local time, and four rings that each describe a different scale of the wait.

The design is deliberately quiet. There is one date to set, a few useful presets, and no feed, notification, or account asking for attention.

## What it does

- **Concentric SVG countdown:** outer to inner, the rings track days, hours, minutes, and seconds; the center shows total days plus a years/days/hours/minutes breakdown.
- **Any local date and time:** use the `datetime-local` control; the calculation uses the device's time zone.
- **A title:** up to 64 characters, shown as the page's heading and used in the accessible ring summary.
- **Useful presets:** next new year, one year from today, one month from today, and the 2030 decade mark.
- **Share links:** the current `date` and `title` are written into the URL, so the exact horizon can be copied without an account.
- **Local persistence:** the chosen date and title are stored in `localStorage` on that device.
- **Past-date state:** after the target passes, the rings stop and the page offers a new horizon instead of counting upward.
- **Responsive layout:** the orbit and controls reflow for a phone without losing the ring order.

## Run it locally

```bash
npm install
npm run dev
```

This is a static Vite app. No Functions, secrets, or bindings are required.

```bash
npm run build
```

The production output is written to `dist/`.

## Deploy

The production build is a static `dist/` folder. It works on Vercel, Cloudflare Pages, or any static host. This repository includes a Cloudflare Pages configuration:

```bash
npm run build
npx wrangler pages deploy dist --project-name end-date
```

The `wrangler.toml` sets `pages_build_output_dir = "./dist"`. On Vercel, import the repository and accept the Vite defaults; there are no environment variables or bindings.

## Share links

The page keeps its URL in sync with the current state:

```text
https://end-date.pages.dev/?date=2030-01-01T00%3A00&title=A%20new%20decade
```

The `date` value is a local `YYYY-MM-DDTHH:mm` string, not UTC. A recipient in another time zone will see the same wall-clock date and time on their device. That is intentional for events like “midnight at home,” but it means the absolute instant can differ across time zones.

## How the rings work

`src/lib/time.ts` calculates the remaining milliseconds, then derives:

- whole days, hours, minutes, and seconds;
- a fractional day and a fractional year for the ring sweeps;
- the total days shown in the center.

`src/components/Orbit.tsx` renders the rings as SVG circles with dash offsets. The ring colors are CSS variables, and the 12 tick marks echo a clock face without making the countdown look like a watch.

If the target is in the past, the orbit switches to a passed state and asks for a new date rather than showing negative time.

## Privacy

- Everything is calculated in the browser.
- The date and title are stored in `localStorage` and in the page URL; there is no backend.
- No analytics, account, cookies, or notification permission.
- The only third-party request in the default build is Google Fonts.

A share link reveals the date and title to anyone who receives it. Do not put private information in the title.

## Limits

- The page must be open to update; it is not a background alarm or notification service.
- Time-zone behavior follows the device. The URL carries a local wall-clock value, not a UTC timestamp.
- Ring progress is a visual scale, not a precision instrument; the center readout is the source to trust.
- Browser storage can be cleared, and private browsing may discard it.

## Tech

- React 19 + Vite 7
- TypeScript
- Hand-built SVG orbit, no chart or animation library
- Custom CSS
- Cloudflare Pages for the static deployment

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before opening a pull request.

```bash
npm ci
npm run build
```

Please describe visual changes with a before/after note and keep the default state free of personal dates.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
