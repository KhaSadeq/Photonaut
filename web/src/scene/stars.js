import * as THREE from 'three'
import {KM} from '../physics/constants'

const starForm = new THREE.SphereGeometry(3.2e5 * KM, 6, 6)
const starSurface = new THREE.MeshBasicMaterial({color: 'white'})

export function createStars(){
    const stars = new THREE.Group()
    for (let i = 0; i < 1000; i++){
    const star = new THREE.Mesh(starForm, starSurface)
    star.position.randomDirection().setLength(4e8 * KM)
    stars.add(star)
    }
    return stars
}