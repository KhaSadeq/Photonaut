import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32
n = 7

pixels = np.arange(-512, 512)
x, y = np.meshgrid(pixels, pixels)






def calc_psf(radius, blades):
    aperture = np.ones(x.shape, dtype=bool)
    for k in range(blades):
        alpha = ((2 * np.pi) * k) / blades
        aperture = aperture & (x * np.cos(alpha) + y * np.sin(alpha) <= radius)


    fftA = np.fft.fftshift(np.fft.fft2(aperture))

    i = (np.abs(fftA)**2) / (np.abs(fftA)**2).sum()
    return i

i = calc_psf(imgRad, n)
logI = np.log10(i + 1e-10)


pl.imshow(logI, vmin=-8)
pl.show()