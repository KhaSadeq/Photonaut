import csv
import math
import json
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
  
result = []
for star in stars:
    ra = float(star['ra'])
    dec = float(star['dec'])
    bog = calc_direction(ra, dec)
    dist = float(star['dist'])
    absmag = float(star['absmag'])
    ci = star['ci']
    if ci == "":
         ci = 0.6
    else:
         ci = float(ci)
    result.append([round(bog[0], 5), round(bog[1], 5), round(bog[2], 5), dist, absmag, ci])
with open(folder.parent / 'web' / 'public' / 'stars.json', 'w') as file:
     json.dump(result, file)

