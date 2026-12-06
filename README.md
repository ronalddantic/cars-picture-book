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

Tokyo is a grid of criss-crossing streets with a highway up on legs over them and a tunnel under them. The Race
button there starts the two-lap Tokyo Grand Prix (Lightning and Francesco come over to race the World Grand Prix
cars): up over the highway, down through the tunnel and across the crossroads, following the beam of light to
each gate. The city, its levels and the race are in `src/drive/tokyo.js`.

Race team trailers stand in the middle of both speedways (Lightning's, with Mack hitched to it, The King's, Chick
Hicks's and Mater's at the Piston Cup; Jackson Storm's, Cruz Ramirez's and Francesco's at the Florida 500). Drive up
a ramp, or press the green door button (or E), to go inside. Each is done up for its owner and has buttons for a
disco, a nap, a car wash, a spin and one special thing of the owner's. Where they stand and how they look is in
`src/drive/trailers.js`; what happens inside is in `src/drive/room.js`.

The 🅿️ car park beside the road from the Piston Cup to the Florida 500 has the traffic jam puzzle: drive onto the
yellow ring, then slide the other cars out of the way so yours can reach the exit. The levels and the rules are in
`src/drive/jamlogic.js`, the car park itself in `src/drive/jam.js`.

Some scenery (trees, cacti, rocks, guard rails, speedway props) uses free CC0 models by Kenney
(www.kenney.nl), kept in `public/models` with their licence note. They are placed from `src/drive/kit.js`.

A personal, non-commercial fan project. Not affiliated with or endorsed by Disney or Pixar.
