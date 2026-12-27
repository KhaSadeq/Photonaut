import * as THREE from 'three'
import {j, calc_euler, calc_torque} from './physics.js'
console.log(THREE.REVISION)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000)
const renderer = new THREE.WebGLRenderer()

scene.background = new THREE.Color('black')
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const planetForm = new THREE.SphereGeometry(2, 64, 64)
const planetSurface = new THREE.MeshStandardMaterial({color: 'royalblue'})
const planet = new THREE.Mesh(planetForm, planetSurface)

planet.position.set(-2, -1, -4)

const sun = new THREE.DirectionalLight('white', 3)
sun.position.set(5, 0, 2)

scene.add(planet)
scene.add(sun)
camera.position.z = 1

const satellitForm = new THREE.BoxGeometry(0.1, 0.2, 0.3)
const satellitSurface = new THREE.MeshStandardMaterial({color: 'silver'})
const satellit = new THREE.Mesh(satellitForm, satellitSurface)

scene.add(satellit)

let omega = [0.02, 1.5, 0]
function onKey(event) {
  if (event.key === 'w') {
    omega[0] = omega[0] + 0.5
  }
  if (event.key === 's') {
    omega[0] = omega[0] - 0.5
  }
  if (event.key === 'a') {
    omega[1] = omega[1] + 0.5
  }
  if (event.key === 'd') {
    omega[1] = omega[1] - 0.5
  }
  if (event.key === 'q') {
    omega[2] = omega[2] + 0.5
  }
  if (event.key === 'e') {
    omega[2] = omega[2] - 0.5
  }
  if (event.key === 'b'){
    pressBrakes()
  }
}
let brakeOn = false

function pressBrakes(){
  brakeOn = !brakeOn
}

let dt = 1 / 60
let k_brake = 0.02
let k_spring = 0.05

function animate(){
  let M
  if(brakeOn){
    M = calc_torque(omega, [0, 0, 0], k_spring, k_brake)
  } else
  {
    M = [0, 0, 0]
  }
  let d_omega = calc_euler(omega, j, M)
  satellit.rotateX(omega[0] * dt)
  satellit.rotateY(omega[1] * dt)
  satellit.rotateZ(omega[2] * dt)
  omega = [omega[0] + d_omega[0] * dt, omega[1] + d_omega[1] * dt, omega[2] + d_omega[2] * dt]


  renderer.render(scene, camera)
}

window.addEventListener('keydown', onKey)

renderer.setAnimationLoop(animate)

