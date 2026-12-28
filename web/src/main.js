import * as THREE from 'three'
import {j, calc_euler, calc_torque, calc_error} from './physics/attitude.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { step_orbit, calc_orbit_rate, EARTH_RATE} from './physics/orbit.js'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.1, 1000)
const renderer = new THREE.WebGLRenderer({antialias: true})
const SCALE = 2 / 6.371e6

scene.background = new THREE.Color('black')
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
camera.position.z = 6
const orbitControls = new OrbitControls(camera, renderer.domElement)
orbitControls.minDistance = 2.5
orbitControls.maxDistance = 20

// Celestial bodies
const earthForm = new THREE.SphereGeometry(2, 64, 64)
const earthTexture = new THREE.TextureLoader().load('earth.jpg')
earthTexture.colorSpace = THREE.SRGBColorSpace
const earthSurface = new THREE.MeshStandardMaterial({map: earthTexture})
const earth = new THREE.Mesh(earthForm, earthSurface)
earth.position.set(0, 0, 0)

const sun = new THREE.DirectionalLight('white', 3)
sun.position.set(5, 0, 2)
const ambienLight = new THREE.AmbientLight('white', 0.1)

const starForm = new THREE.SphereGeometry(0.05, 6, 6)
const starSurface = new THREE.MeshBasicMaterial({color: 'white'})
for (let i = 0; i < 1000; i++){
  const star = new THREE.Mesh(starForm, starSurface)
  star.position.randomDirection().multiplyScalar(60)
  scene.add(star)
}

scene.add(earth)
scene.add(sun)
scene.add(ambienLight)

// Satellit
const satelliteForm = new THREE.BoxGeometry(0.1, 0.2, 0.3)
const satelliteSurface = new THREE.MeshStandardMaterial({color: 'whitesmoke', metalness: 0, roughness: 0.8})
const satellite = new THREE.Mesh(satelliteForm, satelliteSurface)
satellite.scale.setScalar(0.25)
const panelForm = new THREE.BoxGeometry(0.1, 0.3, 0.005)
const panelSurface = new THREE.MeshStandardMaterial({color: '#2a2d33', metalness: 0, roughness: 0.9})
const panelLeft = new THREE.Mesh(panelForm, panelSurface)
const panelRight = new THREE.Mesh(panelForm, panelSurface)
panelLeft.position.set(0, 0.25, 0)
panelRight.position.set(0, -0.25, 0)
const antennaForm = new THREE.ConeGeometry(0.06, 0.05, 32)
const antennaSurface = new THREE.MeshStandardMaterial({color:'#2a2d33', metalness: 0, roughness: 0.9})
const antenna = new THREE.Mesh(antennaForm, antennaSurface)
antenna.rotateX(Math.PI / 2)
antenna.position.set(0, 0, -0.175)
const solarpanelForm = new THREE.BoxGeometry(0.044, 0.044, 0.008)
const solarpanelSurface = new THREE.MeshStandardMaterial({color: 'midnightblue', roughness: 0.3})
function addCells(panel){
  for(let i = 0; i < 2; i++){
    for(let k = 0; k < 6; k++){
      const solarpanel = new THREE.Mesh(solarpanelForm, solarpanelSurface)
      solarpanel.position.set(-0.025 + i * 0.05, -0.125 + k * 0.05, 0)
      panel.add(solarpanel)
    }
  }
}
addCells(panelLeft)
addCells(panelRight)
const accentForm = new THREE.BoxGeometry(0.102, 0.202, 0.015)
const accentSurface = new THREE.MeshStandardMaterial({color: 'orangered'})
const accent = new THREE.Mesh(accentForm, accentSurface)
accent.position.set(0, 0, 0.1)

satellite.add(accent)
satellite.add(panelLeft)
satellite.add(panelRight)
satellite.add(antenna)
scene.add(satellite)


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

let lastTime = 0
let k_brake = 0.1
let k_spring = 0.05
let r = [6.771e6, 0, 0]
let inclination = 51.6 * Math.PI / 180
let speed = 7672.6
let v = [0, speed * Math.sin(inclination), -speed * Math.cos(inclination)]
let timeScale = 100

let points = []
let line_r = r
let line_v = v
for (let i = 0; i < 5545; i+=2){
  let next = step_orbit(line_r, line_v, 2)
  line_r = next[0]
  line_v = next[1]
  const point = new THREE.Vector3(line_r[0] * SCALE, line_r[1] * SCALE, line_r[2] * SCALE)
  points.push(point)
}
const pointsForm = new THREE.BufferGeometry().setFromPoints(points)
const pointsSurface = new THREE.LineBasicMaterial({color: '#5588aa'})
const orbitLineFromPoints = new THREE.LineLoop(pointsForm, pointsSurface)
scene.add(orbitLineFromPoints)


function animate(time){
  let dt = (time - lastTime) / 1000
  dt = Math.min(dt, 0.05)
  let next = step_orbit(r, v, dt * timeScale)
  r = next[0]
  v = next[1]
  satellite.position.set(r[0] * SCALE, r[1] * SCALE, r[2] * SCALE)
  let target = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), satellite.position.clone().negate().normalize())
  lastTime = time
  let M

  if(brakeOn){
    let rate = calc_orbit_rate(r, v)
    let orbit_rate = new THREE.Vector3(rate[0], rate[1], rate[2]).multiplyScalar(timeScale).applyQuaternion(satellite.quaternion.clone().invert())
    let diffX = omega[0] - orbit_rate.x
    let diffY = omega[1] - orbit_rate.y
    let diffZ = omega[2] - orbit_rate.z
    let error = calc_error(satellite.quaternion, target)
    M = calc_torque([diffX, diffY, diffZ], error, k_spring, k_brake)
  } else
  {
    M = [0, 0, 0]
  }
  let d_omega = calc_euler(omega, j, M)
  satellite.rotateX(omega[0] * dt)
  satellite.rotateY(omega[1] * dt)
  satellite.rotateZ(omega[2] * dt)
  omega = [omega[0] + d_omega[0] * dt, omega[1] + d_omega[1] * dt, omega[2] + d_omega[2] * dt]

  earth.rotateY(EARTH_RATE * timeScale * dt)
  renderer.render(scene, camera)

}

window.addEventListener('keydown', onKey)

renderer.setAnimationLoop(animate)

