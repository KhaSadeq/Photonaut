import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32
n = 6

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

red = calc_psf((imgRad * 550) / 650, n)
blue = calc_psf((imgRad * 550) / 450, n)
green = calc_psf((imgRad * 550) / 550, n)
imgStack = np.dstack([red, green, blue])
logC = np.log10(imgStack / imgStack.max() + 1e-10)
pl.imshow(np.clip((logC + 7) / 7, 0, 1))

pl.show()