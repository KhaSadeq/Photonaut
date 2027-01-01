export function calc_ev100(aperture, time, iso){
    const ev100 = Math.log2(aperture ** 2 / time * 100 / iso)
    return ev100
}

export function calc_exposure(ev100){
    const exposure = 1 / (1.2 * (2 ** ev100))
    return exposure
}

export function calc_luminance(red, green, blue){
    const y = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    return y
}

export function calc_target_ev(ev, luminace, target){
    const ev_new = ev + Math.log2(luminace / target)
    return ev_new
}

export function calc_smooth_ev(ev, target, dt, tau){
    const ev_new = ev + (target - ev) * (1 - Math.exp(-dt / tau))
    return ev_new
}

export function calc_aperture_diameter(fov, aperture){
    const fov_rad = fov * Math.PI / 180
    const h = 0.024
    const f = h / (2 * Math.tan(fov_rad / 2))
    const D = f / aperture
    return D
}