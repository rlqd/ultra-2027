# ULTRA 2027

Find six tools and get five machines running in a snowy factory town. Each new game gives every machine one to three faults and requires all six tools. The maintenance system draws on the [GTNH multiblock guide](https://wiki.gtnewhorizons.com/wiki/Multiblock_Machines#Maintenance_Hatch). Canvas draws the original artwork at runtime.

## Playing

Open dist/index.html after building, or use the development server. Progress, sound and language preferences are stored locally when browser storage is available. English and Russian are selected automatically. Use the language button to switch.

- Drag to pan. Use pinch, the wheel, or the zoom buttons to inspect details.
- Open chests and pick up loose tools. Select an empty slot for a hint.
- Open a machine marked with ! and read the console. Find the damaged component inside the open maintenance hatch, select a collected tool, then click or tap that component. Each controller bar represents one remaining fault. Green lights mean the machine is running.
- Open the gear panel to check the machines. The help panel lets you restart.
- Keyboard controls include arrow keys to pan, + and − to zoom, 1–6 for tools, and Escape to close a panel.

## Docker

Build and serve the game at [localhost:8080](http://localhost:8080) with Docker.

```sh
docker build -t ultra-2027:local .
docker run --rm -p 127.0.0.1:8080:80 ultra-2027:local
```

## Development

Use Node.js 22.12+ and npm. Run `npm ci` and `npm run dev`. Run `npm run build` to type-check and generate a standalone HTML file with embedded fonts, scripts and styles.

Install the test browsers with `npx playwright install`. Run `npm test` for Chromium or `npm test -- --browser=all` for Chromium, Firefox and WebKit. The pinch test and the phone playthrough that pans across the entire map use Chromium’s debugging protocol. All three engines run full playthroughs with mouse and tap controls.

To run the tests against the standalone file with networking disabled, set ULTRA_OFFLINE=1 after building and run the same Playwright commands.
