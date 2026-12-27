# The building

`scene.js` is the whole block as code. To render it yourself:

```sh
npm install
npm run build
python3 -m http.server
```

Then open `http://localhost:8000/?lit=1&n=700&e=2` for the lit picture and `?lit=0&n=600&e=2` for the dark one. `n` is the number of samples; 24 is enough to see what you are doing. Save both canvases and convert them to `assets/on.webp` and `assets/off.webp`.

If you move the camera or the walls, `window.grid` prints where each bay lands in the picture. Those numbers go at the top of `src/svg.js`.
