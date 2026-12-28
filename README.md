# SatelliteSIM

A physics-based simulation of a tumbling satellite that stabilizes itself
and turns to a target orientation using a PD controller.

![Demo](demo.gif)

## How it works

In every time step, the simulation:

1. measures the error between the current and the target orientation
2. calculates the control torque with a PD controller
3. updates the rotation rate using Euler's equations
4. updates the orientation

## What I learned

- How a PD controller works: the spring part pulls the satellite to the
  target, the damping part stops it from overshooting
- Why a satellite flips when it spins around its middle axis
  (Dzhanibekov effect), even without any external force
- How to describe orientations with rotation matrices, and why the
  order of multiplication matters
- How to simulate motion step by step with NumPy

## Run it

```
pip install -r requirements.txt
python satellit.py
```

## Next steps

A 3D version in the browser with planets and live controls.

## credits
Earth texture by [Solar System Scope](https://www.solarsystemscope.com/textures/),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)