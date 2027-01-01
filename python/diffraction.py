import numpy as np
import matplotlib.pyplot as pl

imgSize = 1024
imgRad = 32
n = 6
N = 20
C = 0.0225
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

def calc_band(start, end):
    total = 0
    for i in np.linspace(start, end, N):
        total += calc_psf((imgRad * 550) / i, n)
    return total / N


red = calc_band(600, 700)
blue = calc_band(400, 500)
green = calc_band(500, 600)
imgStack = np.dstack([red, green, blue])
logC = np.log10(imgStack / imgStack.max() + 1e-10)
pl.imshow(np.clip((logC + 7) / 7, 0, 1))

pl.show()

r = np.arange(1, 512)
ray = green[512, 513:]
u = C / r**2
pl.loglog(r, ray)
pl.loglog(r, u)
pl.show()