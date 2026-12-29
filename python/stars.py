import csv
import math
from pathlib import Path
folder = Path(__file__).parent

with open(folder / 'data' / 'hyg.csv', encoding='utf-8') as file:
        stars = list(csv.DictReader(file))

def calc_direction(ra, dec):
    ra = math.radians((ra / 24) * 360)
    dec = math.radians(dec)
    x = math.cos(dec) * math.cos(ra)
    y = math.cos(dec) * math.sin(ra)
    z = math.sin(dec)
    return [x, y, z]    

for star in stars:
    if star['proper'] == 'Sirius':
        ra = float(star['ra'])
        dec = float(star['dec'])
        bog = calc_direction(ra, dec)
        print(bog)