import * as THREE from 'three'


const earthForm = new THREE.SphereGeometry(2, 64, 64)
const earthTexture = new THREE.TextureLoader().load('earth.jpg')
earthTexture.colorSpace = THREE.SRGBColorSpace
const earthSurface = new THREE.MeshStandardMaterial({map: earthTexture})
const earth = new THREE.Mesh(earthForm, earthSurface)


export function createEarth(){
    const earth = new THREE.Mesh(earthForm, earthSurface)
    return earth
}