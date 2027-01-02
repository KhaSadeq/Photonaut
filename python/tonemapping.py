import numpy as np
import matplotlib.pyplot as pl

x = np.linspace(0, 5, 501)
v = x / 0.6
yAces = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081)
yHard = np.minimum(1, x)
yAces = np.clip(yAces, 0 ,1)

pl.plot(x, yAces, label='ACES')
pl.plot(x, yHard, label='Hart')
pl.xlabel('Licht')
pl.ylabel('Helligkeit am Monitor')
pl.legend()
pl.show()