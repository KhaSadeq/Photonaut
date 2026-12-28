export const GM = 3.986e14
export const EARTH_RATE = 2 * Math.PI / 86160 //Earths rotation time

export function calc_gravity(r){
    let r_length = Math.hypot(r[0], r[1], r[2])
    let directionX = -r[0] / r_length
    let directionY = -r[1] / r_length
    let directionZ = -r[2] / r_length
    let direction = [directionX, directionY, directionZ]
    let strength = GM / r_length**2
    let acceleration = [direction[0] * strength, direction[1] * strength, direction[2] * strength]
    return acceleration
}

export function step_orbit(r, v, dt){
    let acceleration = calc_gravity(r)
    let new_vX = v[0] + acceleration[0] * dt
    let new_vY = v[1] + acceleration[1] * dt
    let new_vZ = v[2] + acceleration[2] * dt
    let new_postionX = r[0] + new_vX * dt
    let new_postionY = r[1] + new_vY * dt
    let new_postionZ = r[2] + new_vZ * dt
    let position = [new_postionX, new_postionY, new_postionZ]
    let velocity = [new_vX, new_vY, new_vZ]

    return [position, velocity]
}

export function calc_orbit_rate(r, v){
    let r_length = Math.hypot(r[0], r[1], r[2]) ** 2
    let wx = ((r[1] * v[2] - r[2] * v[1]) / r_length)
    let wy = ((r[2] * v[0] - r[0] * v[2]) / r_length)
    let wz = ((r[0] * v[1] - r[1] * v[0]) / r_length)
    
    return [wx, wy, wz]
}