# StarStomp landing page

One page, no scrolling: Zippy on his tiny planet, shooting stars, and an email form that saves to SendPulse.
Built with Next.js, React, TypeScript and Three.js.

## Run it

```sh
npm install      # first time only
npm run dev      # then open http://localhost:3000
```

## Connect SendPulse

1. Copy `.env.example` to `.env.local`.
2. In SendPulse, open Settings > API > API keys, press Generate, and paste the key after `SENDPULSE_API_KEY=`.
3. Stop the page with Ctrl+C and run `npm run dev` again.

Sign-ups go into the `starstomp` list. Its number is `LIST_ID` in `app/api/subscribe/route.ts`.

Until then the page runs in test mode: the form works, and says that the email was not saved.

## What each file does

| File | What it does |
| --- | --- |
| `app/page.tsx` | The page itself. It shows `LandingPage`. |
| `app/layout.tsx` | Fonts, browser tab title and description. |
| `lib/site.ts` | The web address, the title and description that Google shows, and the privacy contact email. |
| `app/privacy/page.tsx` | The privacy policy. |
| `app/robots.ts`, `app/sitemap.ts` | Tell search engines which pages to read. |
| `app/opengraph-image.jpg` | The picture shown when someone shares the link. |
| `app/globals.css` | All the styling. The phone layout is near the bottom. |
| `app/api/subscribe/route.ts` | Runs on the server. Checks the email and sends it to SendPulse. |
| `components/LandingPage.tsx` | The words, and the order of the layers. |
| `components/SignupForm.tsx` | The email form and its messages. |
| `components/ZippyScene.tsx` | The 3D scene: Zippy, lights, camera, idle. |
| `components/planet.ts` | Builds the planet: craters, hills, colours. |
| `components/ShootingStars.tsx` | Twinkling and shooting stars. |
| `public/zippy.glb` | Zippy, made smaller for the web, with his 20 second menu idle. |
| `public/zippy-still.webp` | The picture shown while the 3D loads, or where 3D isn't available. |

## Easy things to change

| Setting | Where | Now | Effect |
| --- | --- | --- | --- |
| `TURN_SECONDS` | `ZippyScene.tsx` | 90 | Seconds for the planet to turn once. |
| `GAP` | `ShootingStars.tsx` | 1.8 to 5 | Seconds between shooting stars. |
| `CRATERS` | `planet.ts` | 13 craters | Where each crater faces and its size. |
