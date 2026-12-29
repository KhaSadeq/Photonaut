import * as THREE from 'three'
import { CLOUD_HEIGHT, SCALE, EARTH_RADIUS} from "../physics/constants";

const cloudsForm = new THREE.SphereGeometry((EARTH_RADIUS + CLOUD_HEIGHT) * SCALE, 128, 128)
const cloudsTexture = new THREE.TextureLoader().load('clouds.jpg')
const cloudsSurface = new THREE.MeshStandardMaterial
({
    alphaMap: cloudsTexture,
    color: 'white', 
    transparent: true, 
    depthWrite: false
})

export function createClouds(){
    const clouds = new THREE.Mesh(cloudsForm, cloudsSurface)
    return clouds
}