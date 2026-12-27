# danchi

**Every day you pushed something, somebody is home.**

![A Japanese apartment block at night, one window per day of a GitHub year](media/danchi.webp)

A *danchi* is a Japanese public housing block. This one is seven floors high and 53 windows wide, so a GitHub year fits exactly: one window is one day. A quiet week leaves a dark column. A busy one lights the whole stairwell, and the puddles in the car park.

[**Type your username and look**](https://nishida-s-08.github.io/danchi/) &nbsp; [日本語](README.ja.md)

## Put it on your profile

In the repository named after your account, add `.github/workflows/danchi.yml`:

```yaml
name: danchi
on:
  schedule: [{ cron: "0 15 * * *" }]
  workflow_dispatch:
  push: { branches: [main] }
permissions: { contents: write }
jobs:
  lights:
    runs-on: ubuntu-latest
    steps:
      - uses: nishida-s-08/danchi@v1
```

Then add this line to the README there, with your own name in both places:

```md
![My year on GitHub](https://raw.githubusercontent.com/USERNAME/USERNAME/danchi/danchi.svg)
```

The job runs every night and overwrites one file on a branch called `danchi`. Nothing else in the repository is touched, and there is no server that can go down.

### If the picture does not show up

- The branch does not exist until the first run has finished. Open the Actions tab, choose danchi and press "Run workflow" if nothing has run yet.
- If your default branch is `master`, change `main` in the workflow to match.
- On public repositories GitHub turns scheduled workflows off after 60 days without activity. The picture then stops changing. Open danchi in the Actions tab and press "Enable workflow" to start it again.

## Options

| input | default | |
|---|---|---|
| `user` | owner of the repository | whose year to draw |
| `branch` | `danchi` | branch that holds the picture. It is overwritten on every run. Leave it empty to only write the file and use the `file` output yourself |
| `file` | `danchi.svg` | name of the picture |
| `token` | the job's own token | needed only if you want to read with a different account |

Private contributions count if your profile is set to show them.

## How it is made

The block is a three.js scene: about 200,000 triangles of balconies, railings, laundry and bicycles, all written as code. It was path traced twice, once with every room lit and once with every room dark. Those two pictures are the only heavy part, and they never change.

The action writes an SVG that lays the lit picture over the dark one and cuts a hole for each day. A room brings its own light on the balcony ceiling and the railings, because that light is already in the picture. The ground works by column: the more of a week is lit, the more of its reflection shows.

The whole thing is one SVG file with no script inside, so it runs in a README. If your system asks for reduced motion, the lights are simply on.

The scene is in [`render/`](render) if you want to change the building.

The hosted page counts visits with [GoatCounter](https://www.goatcounter.com/): page path, title, referring site and screen width, without cookies. Copies you host yourself are not counted.

## License

MIT
