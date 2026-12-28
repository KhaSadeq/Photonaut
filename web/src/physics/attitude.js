
export const j = [0.0867, 0.0667, 0.0333]

export function calc_euler(omega, j, M){
    const jx = j[0]
    const jy = j[1]
    const jz = j[2]

    const wx = omega[0]
    const wy = omega[1]
    const wz = omega[2]

    const mx = M[0]
    const my = M[1]
    const mz = M[2]

    const wx_new = ((jy - jz) * wy * wz + mx) / jx
    const wy_new = ((jz - jx) * wz * wx + my) / jy
    const wz_new = ((jx - jy) * wx * wy + mz) / jz

    const new_omega = [wx_new, wy_new, wz_new]
    return new_omega
}

export function calc_torque(omega, error, k_spring, k_brake){
    const mx = k_spring * error[0] - k_brake * omega[0]
    const my = k_spring * error[1] - k_brake * omega[1]
    const mz = k_spring * error[2] - k_brake * omega[2]
    const M = [mx, my, mz]
    return M
}

export function calc_error(q, q_target){
    let q_t = q.clone().invert()
    let miss = q_t.multiply(q_target)
    if(miss.w < 0){
        miss.x = miss.x * -1
        miss.y = miss.y * -1
        miss.z = miss.z * -1
    }
    miss.x = miss.x * 2
    miss.y = miss.y * 2
    miss.z = miss.z * 2
    return [miss.x, miss.y, miss.z]
}
