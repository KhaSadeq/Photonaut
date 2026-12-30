export function calc_magnitude(absmag, dist){
    const mag = absmag + 5 * Math.log10(dist / 10)
    return mag
}

export function calc_light(mag){
    const light = 10 ** (-0.4 * mag)
    return light
}