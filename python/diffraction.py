import numpy as np
import matplotlib.pyplot as pl
from scipy.ndimage import map_coordinates
from scipy.signal import fftconvolve

imgSize = 8192
imgRad = 1.035e-3
n = 9
N = 10
C = 0.007
dx = 0.5e-6
E = 133000
H = 1.7e-5

pixels = np.arange(-imgSize // 2, imgSize // 2) * dx
x, y = np.meshgrid(pixels, pixels)
randomDice = np.random.default_rng(0)
bladeOffset = randomDice.normal(0, 0.012, n)
bladeTilt = randomDice.normal(0, np.radians(0.8), n)
bladeCurve = randomDice.uniform(4, 8, n)
bladeRoughRdm = randomDice.normal(0, 3e-4, (n, 2000))
bladeRough = np.cumsum(bladeRoughRdm, axis=1)
edgePos = np.linspace(-1.3, 1.3, 2000)

scratches = 16
scratchAngle = randomDice.uniform(0, np.pi, scratches)
scratchX = randomDice.uniform(-0.7 * imgRad, 0.7 * imgRad, scratches)
scratchY = randomDice.uniform(-0.7 * imgRad, 0.7 * imgRad, scratches)
scratchWidth = randomDice.uniform(0.5e-6, 1.4e-6, scratches)
scratchLength = randomDice.uniform(0.06 * imgRad, 0.35 * imgRad, scratches)
scratchDark = randomDice.uniform(0.3, 0.8, scratches)

def calc_psf(radius, blades):
    aperture = np.ones(x.shape, dtype=bool)
    for k in range(blades):
        t = bladeTilt[k]	
        d = bladeOffset[k]	
        alpha = ((2 * np.pi) * k) / blades + t

        u = x * np.cos(alpha) + y * np.sin(alpha)
        v = -x * np.sin(alpha) + y * np.cos(alpha)
        R = radius * (1 + d)
        B = R * bladeCurve[k]
        aperture = aperture & (u <= R - v**2 / (2 * B) + radius * np.interp(v / radius, edgePos, bladeRough[k]))

    for k in range(scratches):
        u = (x - scratchX[k]) * np.cos(scratchAngle[k]) + (y - scratchY[k]) * np.sin(scratchAngle[k])
        v = -(x - scratchX[k]) * np.sin(scratchAngle[k]) + (y - scratchY[k]) * np.cos(scratchAngle[k])
        onScratch = (np.abs(u) < scratchWidth[k] / 2) & (np.abs(v) < scratchLength[k] / 2)
        aperture = aperture * (1 - scratchDark[k] * onScratch)
        
    fftA = np.fft.fftshift(np.fft.fft2(aperture))

    i = (np.abs(fftA)**2) / (np.abs(fftA)**2).sum()
    return i
outSize = 1600
da = 550e-9 / (imgSize * dx)
step = 2 * np.radians(27.8) / (outSize * da)
pixelsp = np.arange(-outSize // 2, outSize // 2) * step
psf550 = calc_psf(imgRad, n)
px, py = np.meshgrid(pixelsp, pixelsp)



def calc_band(start, end):
    total = 0
    for i in np.linspace(start, end, N):
        s = 550 / i
        total += map_coordinates(psf550, [imgSize // 2 + py * s, imgSize // 2 + px * s], order = 1) * s**2
    return total / N


red = calc_band(600, 700)
blue = calc_band(400, 500)
green = calc_band(500, 600)



theta = np.hypot(px, py) * da
sun = theta < (6.957e8 / 1.496e11)
sun = sun / sun.sum()
red = fftconvolve(red, sun, mode="same")
blue = fftconvolve(blue, sun, mode="same")
green = fftconvolve(green, sun, mode="same")

glare = np.dstack([red, green, blue]) * E * H / da**2
phi = np.arctan2(py, px)
glare = glare * (1 + 0.55 * np.cos(n * phi))[:, :, None]

thetaMin = np.maximum(theta, 6.957e8 / 1.496e11)
flat = glare * (thetaMin**2)[:, :, None]
S = flat[theta > np.radians(2)].max()
p = np.sqrt(np.clip(flat / S, 0, 1))
fade = np.clip((np.radians(27.8) - theta) / np.radians(3), 0, 1)
p = p * fade[:, :, None]
print(S, S / (E * H))
pl.imsave(f'web/public/glare7_{n}.png', p)


pl.imshow(np.clip(glare, 0, 1) ** (1 / 2.2))
pl.show()