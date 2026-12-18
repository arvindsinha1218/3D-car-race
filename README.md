# Ten track racer 3D

**[Play now in your browser](https://arvindsinha1218.github.io/3D-car-race/)**

![The start screen: rival cars cross the start line under a START / FINISH banner on the Moon Base track, with a crowd in the stands, and below them the cards for all ten tracks, the paint colours and the Race button](screenshot.png)

A 3D arcade racing game that runs in the browser. Race seven computer drivers over ten tracks, from a windmill meadow to a moon base. Drift through corners to fill your nitro, and finish in the top three to open the next track.

It works with a keyboard, a touch screen or a gamepad.

## How to play

**The goal:** finish each race in the top three to open the next track, and win all ten.

### Before the race

1. **Pick a track** from the row of cards at the bottom. Locked tracks show a padlock. Each open track shows the stars you have earned on it.
2. **Pick a paint colour** for your car. There are six.
3. **Press Race.**

### The race

- **You start at the back**, in 8th place, behind seven rivals.
- **Wait for the lights.** Three red lights come on one by one, then they all turn green and the race starts. Hold the accelerator as they turn green for a quicker start.
- **Drive the laps.** Levels 1 and 2 are three laps, and the rest are two. You'll see *Final lap* when you start the last one.
- **Stay on the road.** On the grass your top speed drops to about 100 km/h. The barriers won't stop you, but you lose speed when you scrape along them.
- **Push past rivals.** Cars bump each other. A hit from behind shoves the car in front.

If you spin round, the game warns you with *Wrong way*. If you get stuck, press **R** to put your car back in the middle of the road, facing the right way.

### Drifting and nitro

- **Drift:** hold the drift button while you steer through a corner above about 50 km/h. The back of the car slides out, so you turn more sharply. The longer and wider the slide, the faster your nitro bar fills.
- **Nitro:** hold the nitro button while you accelerate. Your top speed goes up from about 216 km/h to about 284 km/h until the bar runs out. A full bar lasts about three seconds. Nitro doesn't work off the road.

You start each race with half a bar.

### Things on the road

| You see | What it does |
| --- | --- |
| Yellow arrow pads | A burst of speed as you drive over them |
| Floating blue canisters | Fill part of your nitro bar. They come back a few seconds after you pick them up |
| Dark, shiny patches | Make your car wobble and lose grip for a moment. They start on level 3 and get more common on later tracks |
| Ramps and crests | Send you into the air. You can't steer much while you're flying |

### Results

| Finish | Stars |
| --- | --- |
| 1st | 3 |
| 2nd | 2 |
| 3rd | 1 |
| 4th or worse | 0. Try again |

Finishing in the top three opens the next track, and the results screen offers **Next level**. A track keeps the most stars you have earned on it, and the game remembers your best time on each track. Win the last track and you are the champion.

### The tracks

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

Rivals get faster with each level. On the last track they are almost as fast as you.

### Tips

- Brake before a hairpin, not in it, then drift out of it.
- Save nitro for long straights. Using it in a corner just puts you in the barrier.
- Drift through every corner you can. On the later tracks, nitro is how you catch up.
- On Frozen Pass and Monsoon Jungle the road is slippery, so start turning early.
- Steer round the dark patches. The rivals do.

### Reading the screen

- **Top left:** your place and the lap.
- **Top right:** your race time, with your best time on this track under it, and the Pause button.
- **Map,** under the time: every car on the track. You are the biggest dot, with a white ring.
- **Bottom right:** your speed and the nitro bar.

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

There are three camera views: behind the car, on the bonnet and high up. Press **C** to cycle through them.

On a touch screen the car accelerates by itself. Hold **Brake** to slow down or reverse. The touch buttons appear as soon as you touch the screen.

The game pauses itself if you switch to another tab. From the pause screen you can carry on, restart the race or go back to the track list.

## Run it yourself

Download or clone the repo. There is nothing to install or build.

```
git clone https://github.com/arvindsinha1218/3D-car-race.git
cd 3D-car-race
python -m http.server 5240
```

Then open http://localhost:5240. Opening `index.html` straight from the folder works in most browsers too.

You need an internet connection, because three.js (r128) and the fonts load from the web, and a browser with WebGL (3D graphics) turned on.

The game saves your progress and best times in your browser, so you can close the page and carry on later.

## How it's made

Plain HTML, CSS and JavaScript, with [three.js](https://threejs.org/) for the 3D graphics. The cars, tracks and scenery are built in code, and the engine and other sounds are generated in the browser, so there are no model or audio files.

- `index.html`: the screens and styles
- `js/tracks.js`: the ten levels (control points, laps, rival speed, look) and the code that turns the points into a smooth road
- `js/world.js`: renderer, terrain, road, sky, weather and road items
- `js/themes.js`: the scenery for each level
- `js/game.js`: cars, driving physics, rivals, effects, sound, menus and the main loop

To add a track, add an entry to `LEVELS` in `js/tracks.js`. Keep separate stretches of road at least about 40 m apart, and corners no tighter than about 20 m radius.

## License

Released under the [MIT License](LICENSE).
