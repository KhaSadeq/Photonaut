import * as THREE from 'three'
import {EARTH_RADIUS, SCALE} from '../physics/constants'

const earthForm = new THREE.SphereGeometry(EARTH_RADIUS * SCALE, 128, 128)
const earthTexture = new THREE.TextureLoader().load('earth.jpg')
earthTexture.colorSpace = THREE.SRGBColorSpace
const earthSurface = new THREE.MeshStandardMaterial({map: earthTexture})
const earth = new THREE.Mesh(earthForm, earthSurface)


export function createEarth(){
    const earth = new THREE.Mesh(earthForm, earthSurface)
    return earth
}