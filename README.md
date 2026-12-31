# Photonaut

A realistic space simulation in the browser, built on real physics, real sizes and real data. Right now it shows a satellite orbiting Earth under a sky of 119,625 real stars. The long-term goal: send your own probe on a journey and see what it sees.

![Earth and stars in HDR mode](docs/HDREarthStars.png)
![Satellite tracking Earth and Sun](docs/sun-tracking.gif)

## Features

- Orbit from Newtonian gravity: 400 km altitude, 51.6° inclination, like the ISS
- Rigid body rotation using Euler's equations
- PD controller with feedforward that tracks Earth during the whole orbit
- Earth rotating at its real rate, shown in 100x time lapse
- Solar panels that track the sun while the antenna stays pointed at Earth
- Follow camera
- 1:1 scale
- Sun with real size and distance, rendered with HDR and bloom
- Clouds and atmosphere (visual only, not physically simulated yet)
- 119,625 real stars with real direction, brightness and color
- Earth's shadow: the satellite goes dark behind Earth
- Physical camera: aperture, exposure time and ISO decide how bright the image is
- Sunlight and starlight with real brightness values (sunlight: 133,000 lux)
- Auto exposure that measures the image and adapts smoothly, with exposure compensation
- Two view modes: HDR and real camera
- 8K textures for Earth and clouds

## Two ways to see

**Real camera:** one exposure for the whole image, like a real photo. In
daylight, Earth looks right but the stars disappear. On the night side, the
camera adapts and the stars come out.

![Earth through the real camera, no stars visible](docs/cameraEarth.png)

**HDR (default):** Earth and stars are visible at the same time. No single
photo could show this. It combines two exposures, like an HDR photo:

| | Aperture | Exposure time | ISO |
|---|---|---|---|
| Earth | f/14 | 1/1000 s | 400 |
| Stars | f/1.4 | 5 s | 3200 |

## Run it

Browser version:

```
cd web
npm install
npm run dev
```

| Key | What it does |
|---|---|
| Mouse | look around, scroll to zoom |
| `w`/`s`, `a`/`d`, `q`/`e` | spin the satellite |
| `b` | turn the attitude controller on or off |
| `c` | follow the satellite |
| `h` | switch between HDR and real camera |
| `+` / `-` | make the image brighter or darker (real camera only) |
| `o` | show or hide the orbit line |

Python prototypes:

```
cd python
pip install -r requirements.txt
python satellit.py
python orbit.py
```

## How it works

In every time step, the simulation:

1. updates the position and velocity using gravity
2. measures the error between the current and the target orientation
3. calculates the control torque
4. updates the rotation rate and the orientation

## What I learned

- How a PD controller works: the spring part pulls the satellite to the
  target, the damping part stops it from overshooting
- Why a satellite flips when it spins around its middle axis
  (Dzhanibekov effect), even without any external force
- Why a simple Euler simulation makes an orbit spiral outwards, and how
  one small change (semi-implicit Euler) fixes it
- Why a controller lags behind a moving target, and how feedforward solves that
- How to calculate star colors from their temperature using Planck's law
- Why star light of smaller stars and bigger stars add to each other and how it affects simulation if not handled
- Why photos from space show no stars in daylight: Earth is so much brighter
  that the exposure is far too short for them
- How aperture, exposure time and ISO combine into one number, the exposure
  value (EV), and how a camera picks it by itself
- Why objects start to jitter far away from the origin, and how a floating
  origin fixes that

## Roadmap

- [x] v0.1 Attitude control
- [x] v0.2 Orbit
- [x] v0.3 Project restructure, new satellite design, panels that follow the sun
- [x] v0.3.1 Real scale, sun, clouds, atmosphere, Earth's shadow, real stars

**v0.3.x: The path of light.** Where does the light come from, what happens
to it on the way, and what arrives in the camera?

- [x] v0.3.2 A physical camera: aperture, exposure time, ISO
- [ ] v0.3.3 A realistic sun
- [ ] v0.3.4 Night sky (optional)
- [ ] v0.3.5 Real date and time
- [ ] v0.3.6 Physically based atmosphere
- [ ] v0.3.7 Sunrise in orbit
- [ ] v0.3.8 Earth by day
- [ ] v0.3.9 Earth by night (optional)
- [ ] v0.3.10 Moon and eclipses (optional)
- [ ] v0.3.11 Light on the satellite (optional)
- [ ] v0.3.12 Lens flares (optional)
- [ ] v0.3.13 Follow the light: click a point and see where its light came from
- [ ] v0.3.14 Photo proof: compare the simulation with real photos

**Later:** the ISS, planets with NASA data, more detailed orbit physics.

**Long-term goal:** send your own probe on a journey and see what it sees.

## How it started

The first version was a wireframe box in Python:

![First demo](docs/demo.gif)

Then it learned to orbit (v0.2):

![Orbit demo](docs/orbit.gif)

## Credits

- **Earth and cloud textures:** [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Star data:** [HYG Database](https://www.astronexus.com/hyg) by David Nash, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The star file used by the web version is a filtered and converted version of this data and is shared under the same license.