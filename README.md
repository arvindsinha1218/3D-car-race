# Ten track racer 3D

**[Play now in your browser](https://arvindsinha1218.github.io/3D-car-race/)**

![The game in play: a red car drifts through a bend on the Candy Kingdom track, chasing pink, yellow, teal and orange rivals past giant lollipops, candy canes and cupcakes](screenshot.png)

A 3D arcade racing game that runs in the browser. Race seven computer drivers over ten tracks, and finish in the top three to open the next one.

| Level | Track | What's special |
| --- | --- | --- |
| 1 | Windmill Meadow | Gentle and wide, 3 laps |
| 2 | Palm Beach | Sea on every side, 3 laps |
| 3 | Maple Forest | Twisty, with falling leaves |
| 4 | Red Canyon | Long straights, tight hairpins, a jump |
| 5 | Midnight City | Square corners at night |
| 6 | Frozen Pass | Snow on the road, so less grip |
| 7 | Lava Ridge | The tightest hairpin, round a volcano |
| 8 | Monsoon Jungle | Heavy rain, slippery bends |
| 9 | Candy Kingdom | Two jumps, fast rivals |
| 10 | Moon Base Final | Low gravity, three long jumps |

Rivals get faster each level, and from level 3 on there are slippery patches on the road.

## Controls

| Action | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Accelerate | Up or W | Automatic | A or right trigger |
| Brake and reverse | Down or S | Brake | B or left trigger |
| Steer | Left/Right or A/D | Arrow buttons | Left stick or d-pad |
| Drift | Space | Drift | X or right bumper |
| Nitro | Shift or N | Nitro | Y or left bumper |
| Change camera | C | | |
| Back on the road | R | | |
| Pause | P or Esc | Pause | |
| Sound on/off | M | Sound button | |

Drifting through corners fills the nitro bar, and so do the floating blue canisters. Yellow arrow pads on the road give a burst of speed.

Stars: 3 for a win, 2 for second, 1 for third. Progress and best times are kept in the browser's local storage.

## Running it

It is a static page with no build step. Serve the folder and open it:

```powershell
python -m http.server 5240 --directory car-racing
```

Then go to http://localhost:5240. Three.js r128 loads from cdnjs, so the first load needs internet.

## Files

- `index.html`: the screens and styles
- `js/tracks.js`: the ten levels (control points, laps, rival speed, look) and the code that turns points into a smooth road
- `js/world.js`: renderer, terrain, road, sky, weather and road items
- `js/themes.js`: the scenery for each level
- `js/game.js`: cars, driving physics, rivals, effects, sound, menus and the main loop

To add a track, add an entry to `LEVELS` in `js/tracks.js`. Keep separate stretches of road at least about 40 m apart, and corners no tighter than about 20 m radius.

## License

Released under the [MIT License](LICENSE).
