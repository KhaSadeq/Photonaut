import {SUN_ILLUMINANCE, SPIKE_CONSTANT, SUN_RADIUS, SUN_DISTANCE} from "./constants"

export function calc_spike_width(diameter, wavelength){
    const w = Math.sqrt(3) * wavelength / diameter
    return w
}
export function calc_spike_luminance(angle, width){
    const L = SUN_ILLUMINANCE * SPIKE_CONSTANT * (width / (2 * SUN_RADIUS / SUN_DISTANCE)) / angle**2
    return L
}