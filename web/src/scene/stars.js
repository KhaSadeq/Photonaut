import * as THREE from 'three'
import {KM} from '../physics/constants'
import { calc_magnitude, calc_light, calc_color, calc_temperature} from '../physics/stars'

export async  function  createStars(factor){
    const response = await fetch('stars.json')
    const starsPoints = await response.json()
    let points = []
    let colors = []
    for(let i = 1; i < starsPoints.length; i++){
        const star = new THREE.Vector3(starsPoints[i][0], starsPoints[i][2], -starsPoints[i][1])
        const light = calc_light(calc_magnitude(starsPoints[i][4], starsPoints[i][3]))
        star.setLength(4e8 * KM)
        const T = calc_temperature(starsPoints[i][5])
        const portion = calc_color(T)
        colors.push(light * 5 * portion[0], light * 5 * portion[1], light * 5 * portion[2])
        points.push(star)
    }

    
    const starsForm  = new THREE.BufferGeometry().setFromPoints(points)
    starsForm.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    const starsMaterial = new THREE.PointsMaterial({color: 'white', size: 2, sizeAttenuation: false, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false})
    const starsLineFromPoints = new THREE.Points(starsForm, starsMaterial)
    return starsLineFromPoints
}

