import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32

pixels = np.arange(-512, 512)
x, y = np.meshgrid(pixels, pixels)

aperture = x**2 + y**2 <= imgRad**2
fftA = np.fft.fftshift(np.fft.fft2(aperture))

i = (np.abs(fftA)**2) / (np.abs(fftA)**2).max()
print(np.log10(i + 1e-10))
pl.imshow(np.log10(i + 1e-10))
pl.show()