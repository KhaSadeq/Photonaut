import * as THREE from 'three'

const starForm = new THREE.SphereGeometry(0.05, 6, 6)
const starSurface = new THREE.MeshBasicMaterial({color: 'white'})

export function createStars(){
    const stars = new THREE.Group()
    for (let i = 0; i < 1000; i++){
    const star = new THREE.Mesh(starForm, starSurface)
    star.position.randomDirection().multiplyScalar(60)
    stars.add(star)
    }
    return stars
}