import * as THREE from 'three'
import {SCALE, SUN_RADIUS, SUN_DISTANCE} from '../physics/constants.js'

const sunForm = new THREE.SphereGeometry(SUN_RADIUS * SCALE, 60, 60)
const sunSurface = new THREE.MeshBasicMaterial({color: new THREE.Color('white').multiplyScalar(50)})

const sunLight = new THREE.DirectionalLight('white', 3)

export function createSun(){
    const sun = new THREE.Mesh(sunForm, sunSurface)
    sun.position.set(5, 0, 2).setLength(SUN_DISTANCE * SCALE)
    sun.add(sunLight)
    sun.userData.sunLight = sunLight
    sunLight.position.set(0, 0, 0)
    return sun
}