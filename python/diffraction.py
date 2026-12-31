import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32

pixels = np.arange(-512, 512)
x, y = np.meshgrid(pixels, pixels)

aperture = x**2 + y**2 <= imgRad**2
print(aperture.sum())
pl.imshow(aperture)
pl.show()