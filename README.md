# Radiator Springs Picture Book

An interactive, animated picture book for a young Cars fan, plus a small 3D driving game.

- `index.html` – the 3D driving game (the front page)
- `book.html` – the picture book (four pages, tap things to learn, day/night, mini games)

```
npm install
npm run dev
```

The 3D game opens straight into driving as Lightning McQueen; the 🚗 button changes car.

The 🏁 Race button at a speedway starts a three-lap race there (Jackson Storm and Cruz Ramirez come over for the
Florida 500; The King and Chick Hicks race the Piston Cup). Anywhere else it starts the big race: from main street through every place in the world, finishing at the
Piston Cup Speedway. Each checkpoint explains its place out loud. The route and the checkpoints (and what is
said at each) are in `src/drive/tour.js`; the Florida 500 speedway is in `src/drive/florida.js`.

Some scenery (trees, cacti, rocks, guard rails, speedway props) uses free CC0 models by Kenney
(www.kenney.nl), kept in `public/models` with their licence note. They are placed from `src/drive/kit.js`.

A personal, non-commercial fan project. Not affiliated with or endorsed by Disney or Pixar.
