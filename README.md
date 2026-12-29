# SatelliteSIM

A physics-based simulation of a satellite orbiting Earth, live in the browser.
It stops its own tumbling, keeps its antenna pointed at Earth and turns
its solar panels toward the sun.

![Satellite tracking Earth and Sun](docs/sun-tracking.gif)

## Features

- Orbit from Newtonian gravity: 400 km altitude, 51.6° inclination, like the ISS
- Rigid body rotation using Euler's equations
- PD controller with feedforward that tracks Earth during the whole orbit
- Earth rotating at its real rate, shown in 100x time lapse
- Solar panels that track the sun while the antenna stays pointed at Earth
- Follow camera

## Run it

Browser version:

```
cd web
npm install
npm run dev
```

Controls: W/S, A/D, Q/E to spin, B to turn the controller on or off, c to follow the satellite,
mouse to look around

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

## Roadmap

- [x] v0.1 Attitude control
- [x] v0.2 Orbit
- [x] v0.3 Project restructure, new satellite design, panels that follow the sun
- [ ] v0.4 Real scale, realistic sun and lighting, star catalog, NASA data
- [ ] v0.5 Moon and planets
- [ ] v1.0 Earth's shadow, drag, reaction wheels, sensor noise

## How it started

The first version was a wireframe box in Python:

![First demo](docs/demo.gif)

Then it learned to orbit (v0.2):

![Orbit demo](docs/orbit.gif)

## Credits

- **Earth and cloud textures:** [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Star data:** [HYG Database](https://www.astronexus.com/hyg) by David Nash, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The star file used by the web version is a filtered and converted version of this data and is shared under the same license.