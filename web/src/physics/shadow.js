import { EARTH_RADIUS } from './constants'

export function is_in_shadow(r, s){
    const along = r[0] * s[0] + r[1] * s[1] + r[2] * s[2]
    const side = [r[0] - along * s[0], r[1] - along * s[1], r[2] - along * s[2]]
    const side_length = Math.hypot(side[0], side[1], side[2])
    return along < 0 && side_length < EARTH_RADIUS
}

