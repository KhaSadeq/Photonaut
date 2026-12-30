export function calc_magnitude(absmag, dist){
    const mag = absmag + 5 * Math.log10(dist / 10)
    return mag
}

export function calc_light(mag){
    const light = 10 ** (-0.4 * mag)
    return light
}

export function calc_temperature(ci){
    const T = 4600 * (1 / (0.92 * ci + 1.7) + 1/ (0.92 * ci + 0.62))
    return T
}
export function calc_color(T){
    let red = (Math.exp(23587 / 5772) - 1) / (Math.exp(23587 / T) - 1)
    let green = (Math.exp(26160 / 5772) - 1) / (Math.exp(26160 / T) - 1)
    let blue = (Math.exp(30942 / 5772) - 1) / (Math.exp(30942 / T) - 1)

    return [red / green, 1, blue / green]
}