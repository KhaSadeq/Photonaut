import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32
n = 7

pixels = np.arange(-512, 512)
x, y = np.meshgrid(pixels, pixels)



aperture = np.ones(x.shape, dtype=bool)
for k in range(n):
    alpha = ((2 * np.pi) * k) / n
    aperture = aperture & (x * np.cos(alpha) + y * np.sin(alpha) <= imgRad)


fftA = np.fft.fftshift(np.fft.fft2(aperture))

i = (np.abs(fftA)**2) / (np.abs(fftA)**2).max()
logI = np.log10(i + 1e-10)



pl.imshow(logI, vmin=-8)
pl.show()