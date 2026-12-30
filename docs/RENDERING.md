# Rendering rules

The graphics card stores only about 7 significant digits per number. Far away
from the origin, the steps between two numbers get too large and objects start
to jitter. Near Earth's surface the smallest step is about 0.5 m, at Neptune's
distance it is more than 500 km.

## Rules

1. Always calculate physics in 64 bit.
2. Always subtract the camera position before sending anything to the graphics card.
3. Never use absolute world positions in custom shaders.
4. Use a logarithmic or reversed depth buffer.
5. Later, every star system gets its own origin.

## Test

Place the satellite at Neptune's distance and look at it from up close.
It must not jitter.