import numpy as np
import matplotlib.pyplot as pl

imgSize = 2048
imgRad = 1.035e-3
n = 7
N = 20
C = 0.007
dx = 2e-6
pixels = np.arange(-imgSize // 2, imgSize // 2) * dx
x, y = np.meshgrid(pixels, pixels)
randomDice = np.random.default_rng(0)
bladeOffset = randomDice.normal(0, 0.012,n)
bladeTilt = randomDice.normal(0, np.radians(0.8), n)


def calc_psf(radius, blades):
    aperture = np.ones(x.shape, dtype=bool)
    for k in range(blades):
        t = bladeTilt[k]	
        d = bladeOffset[k]	
        alpha = ((2 * np.pi) * k) / blades + t
        aperture = aperture & (x * np.cos(alpha) + y * np.sin(alpha) <= radius * (1 + d))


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
logC = np.log10(imgStack / imgStack.max() + 1e-12)
pl.imshow(np.clip((logC + 9) / 9, 0, 1))

pl.show()

r = np.arange(1, imgSize // 2)
ray = green[imgSize // 2, imgSize // 2 + 1:]
u = C / r**2
print(bladeOffset)
print(np.degrees(bladeTilt))
pl.loglog(r, ray)
pl.loglog(r, u)
pl.show()