import {WAVELENGTH_BLUE, WAVELENGTH_GREEN, WAVELENGTH_RED, BOLTZMANN, PLANCK, LIGHT_SPEED, SUN_TEMPERATURE} from "./constants"

const K_RED = (PLANCK * LIGHT_SPEED) / (WAVELENGTH_RED * BOLTZMANN)
const K_GREEN = (PLANCK * LIGHT_SPEED) / (WAVELENGTH_GREEN * BOLTZMANN)
const K_BLUE = (PLANCK * LIGHT_SPEED) / (WAVELENGTH_BLUE * BOLTZMANN)

export function calc_magnitude(absmag, dist){
    const mag = absmag + 5 * Math.log10(dist / 10)
    return mag
}

export function calc_solid_angle(size, fov, height){
    fov = fov / ( 180 / Math.PI)
    const solid_angle = (size * 2 * Math.tan(fov / 2) / height) ** 2
    const value = solid_angle
    return value
}


export function calc_light(mag){
    const light = 10 ** (-0.4 * mag)
    return light
}

export function calc_temperature(ci){
    const T = 4600 * (1 / (0.92 * ci + 1.7) + 1/ (0.92 * ci + 0.62))
    return T
}

function calc_ratio(k, T){
    let color = (Math.exp(k / SUN_TEMPERATURE) - 1) / (Math.exp(k / T) - 1)
    return color
}

export function calc_color(T){
    let red = calc_ratio(K_RED, T)
    let green = calc_ratio(K_GREEN, T)
    let blue = calc_ratio(K_BLUE, T)
    return [red / green, 1, blue / green]
}