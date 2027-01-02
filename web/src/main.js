import * as THREE from 'three'
import {j, calc_euler, calc_torque, calc_error} from './physics/attitude.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createStars} from './scene/stars.js'
import {createEarth} from './scene/earth.js'
import {createSun} from './scene/sun.js'
import {createSatellite} from './scene/satellite.js'
import {createAtmosphere} from './scene/atmosphere.js'
import {createClouds} from './scene/clouds.js'
import {calc_sun_visibility, is_in_shadow} from './physics/shadow.js'
import {SCALE, EARTH_RATE, KM, SUN_ILLUMINANCE, STAR_LIGHT_E0, GLARE_SCALE, SCATTER_SCALE} from './physics/constants.js'
import {step_orbit} from './physics/orbit.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {calc_ev100, calc_exposure, calc_luminance, calc_target_ev, calc_smooth_ev} from './physics/camera.js'
import {calc_solid_angle} from './physics/stars.js'
import {createGlare} from './scene/glare.js'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.1, 1e13)
const renderer = new THREE.WebGLRenderer({antialias: true, logarithmicDepthBuffer: true})
const miniImg = new THREE.WebGLRenderTarget(64, 36, {type: THREE.FloatType})
const world = new THREE.Group()

THREE.ShaderChunk.normal_pars_vertex = THREE.ShaderChunk.normal_pars_vertex.replace('varying vec3 vNormal', 'centroid varying vec3 vNormal')
THREE.ShaderChunk.normal_pars_fragment = THREE.ShaderChunk.normal_pars_fragment.replace('varying vec3 vNormal', 'centroid varying vec3 vNormal')

scene.background = new THREE.Color('black')
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.toneMapping = THREE.LinearToneMapping
const renderTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {type: THREE.HalfFloatType, samples: 4})
document.body.appendChild(renderer.domElement)
camera.position.z = 20000 * KM

const composer = new EffectComposer(renderer, renderTarget)
composer.addPass(new RenderPass(scene, camera))
composer.addPass(new OutputPass())


const orbitControls = new OrbitControls(camera, renderer.domElement)
orbitControls.minDistance = 8000 * KM
orbitControls.maxDistance = 100000 * KM

// sun
const sun = createSun()
const isoDay = 400
const exposureTimeDay = 1 / 1000
const apertureDay = 14
const isoNight = 3200
const exposureTimeNight = 5
const apertureNight = 1.4
let ev = calc_ev100(apertureDay, exposureTimeDay, isoDay)
let evDay = ev
let evNight = calc_ev100(apertureNight, exposureTimeNight, isoNight)
let evTarget = ev
let kEv = 0
const sunDayIntensity = calc_exposure(evDay) * SUN_ILLUMINANCE

const earth = createEarth()

const sunVector = new THREE.Vector3(sun.position.clone().normalize().x, sun.position.clone().normalize().y, sun.position.clone().normalize().z,)
const clouds = createClouds()
const atmosphere = createAtmosphere(sunVector)

earth.add(clouds)

const stars = await createStars()
updateExposure(evDay, evNight)
const satellite = createSatellite()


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
  if (event.key === 'c'){
    pressSatellitefollow()
  }
  if (event.key === '+' && !hdrOn){
    kEv = THREE.MathUtils.clamp(kEv - 1, -12, 12)
  }
  if (event.key === '-' && !hdrOn){
    kEv = THREE.MathUtils.clamp(kEv + 1, -12, 12)
  }
  if (event.key === 'h'){
    pressHDR()
  }
  if (event.key === 'o'){
    pressShowOrbitLine()
  }
  if (event.key === 'l'){
    pressLens()
  }
  if (event.key === 'f'){
    pressAperture()
  }
  if (event.key === 't'){
  timeScale = timeScale === 100 ? 5 : 100  
}
}

function onResize(){
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  composer.setSize(window.innerWidth, window.innerHeight)
  if(hdrOn){
    updateExposure(evDay, evNight)
  }
}

let brakeOn = false
function pressBrakes(){
  brakeOn = !brakeOn
}

let followOn = false
function pressSatellitefollow(){
  followOn = !followOn
  if (followOn){
    orbitControls.minDistance = 0.5
    camera.position.set(2, 2, 2)
  } else{
    orbitControls.target.set(0, 0, 0) 
    orbitControls.minDistance = 8000 * KM
    camera.position.set(0, 0, 20000 * KM)
  }
}

let hdrOn = true
function pressHDR(){
  hdrOn = !hdrOn
  if(hdrOn){
    updateExposure(evDay, evNight)
  }else{
    updateExposure(ev, ev)
  }
}

function pressLens(){
  lensIndex = (lensIndex + 1) % 3
  glare.material.uniforms.starMap.value = glare.userData.starMaps[lenses[lensIndex]]
}

function pressAperture(){
  apertureIndex = (apertureIndex + 1) % apertures.length
}

function updateExposure(ev, evStars){
  const sunExposure = calc_exposure(ev)
  const sunExposureStars = calc_exposure(evStars)
  sun.userData.sunLight.intensity = Math.min(sunExposure * SUN_ILLUMINANCE, 1000)
  stars.material.color.setScalar(STAR_LIGHT_E0 / calc_solid_angle(2, camera.fov, window.innerHeight) * sunExposureStars)
  atmosphere.material.uniforms.brightness.value = sun.userData.sunLight.intensity / sunDayIntensity
}

function measureBrightness(){
  orbitLineFromPoints.visible = false
  stars.visible = false
  satellite.userData.marker.visible = false
  glare.visible = false

  renderer.setRenderTarget(miniImg)
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)

  orbitLineFromPoints.visible = true
  
  stars.visible = true
  glare.visible = true
  satellite.userData.marker.visible = !followOn
  const pixels = new Float32Array(64 * 36 * 4);
  renderer.readRenderTargetPixels(miniImg, 0, 0, 64, 36, pixels)
  let luminances = []
  for (let i = 0; i < pixels.length; i += 4){
    let tmp = calc_luminance(pixels[i], pixels[i + 1], pixels[i + 2])
    luminances.push(tmp)
  }
  luminances.sort((a, b) => a - b)
  let spot = Math.floor(0.999 * luminances.length)

  return luminances[spot]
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

let showOrbitLine = false
function pressShowOrbitLine(){
  showOrbitLine = !showOrbitLine
}

const glare = createGlare(0)
const lenses = [5, 7, 9]
let lensIndex = 1
const apertures = [1.4, 2.8, 5.6, 14, 22]
let apertureIndex = 3



world.add(orbitLineFromPoints, earth, atmosphere, satellite, sun)
scene.add(world, stars, glare)

let lastTarget = null
let sunDirection = [sunVector.x, sunVector.y, sunVector.z]
let evTimer = 0
const shadowSatelitMaterial = new THREE.MeshBasicMaterial({color: 'black'})

satellite.traverse(function (part) {
  if (part.isMesh) {
    part.userData.material = part.material.clone()
  }
})

function animate(time){
  let dt = (time - lastTime) / 1000
  dt = Math.min(dt, 0.05)
  let next = step_orbit(r, v, dt * timeScale)
  r = next[0]
  v = next[1]

  satellite.position.set(r[0] * SCALE, r[1] * SCALE, r[2] * SCALE)
  if(followOn){
    world.position.copy(satellite.position).negate()
  } else{
    world.position.set(0, 0, 0)
  }

  const in_Shadow = is_in_shadow(r, sunDirection)
  if(in_Shadow){
    satellite.traverse(function (part) {
      if (part.isMesh) {
        part.material = shadowSatelitMaterial
      }
    })
    satellite.userData.marker.material.color.set('deepskyblue')
  }else{
    satellite.userData.marker.material.color.set('orangered')
    satellite.traverse(function (part) {
      if (part.isMesh) {
        part.material = part.userData.material
      }
    })
  }

  const yAxis = new THREE.Vector3().crossVectors(satellite.position, sun.position).normalize()
  const zAxis = satellite.position.clone().normalize()
  const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis)
  let target = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis))
  if(lastTarget == null)
    lastTarget = target

  lastTime = time
  let M

  if(brakeOn){
    let targetRate = calc_error(lastTarget, target)
    targetRate[0] = targetRate[0] / dt
    targetRate[1] = targetRate[1] / dt
    targetRate[2] = targetRate[2] / dt

    let diffX = omega[0] - targetRate[0]
    let diffY = omega[1] - targetRate[1]
    let diffZ = omega[2] - targetRate[2]
    let error = calc_error(satellite.quaternion, target)
    M = calc_torque([diffX, diffY, diffZ], error, k_spring, k_brake)

    let satelliteSunPerspective = sun.position.clone().applyQuaternion(satellite.quaternion.clone().invert())
    let sunAngle = Math.atan2(satelliteSunPerspective.x, satelliteSunPerspective.z)
    for (let i = 0; i < 2; i++){
    satellite.userData.panels[i].rotation.y = sunAngle
    }
  } else
  {
    M = [0, 0, 0]
  }


  orbitControls.update()
  glare.quaternion.copy(camera.quaternion)
  glare.position.copy(camera.position).add(sunVector)
  const toEarth = world.position.clone().sub(camera.position)
  const phi = sunVector.angleTo(toEarth)
  const glareVisibility = calc_sun_visibility(phi, toEarth.length())
  const exposureGlare = hdrOn ? calc_exposure(evDay) : calc_exposure(ev)
  const apertureStrength = apertures[apertureIndex] / apertureDay
  const glareStrength = SUN_ILLUMINANCE * GLARE_SCALE[lenses[lensIndex]]

  glare.material.uniforms.strength.value = glareStrength * glareVisibility * exposureGlare * apertureStrength
  glare.material.uniforms.scatter.value = SUN_ILLUMINANCE * SCATTER_SCALE * exposureGlare * glareVisibility


  const angleSun  = sunVector.angleTo(camera.getWorldDirection(new THREE.Vector3()))
  let evMin = evNight
  if(glareVisibility > 0 &&  angleSun < 90 * Math.PI / 180){
    evMin = evDay
  }else{
    evMin = evNight
  }
  stars.position.set(camera.position.x, camera.position.y, camera.position.z)
  let d_omega = calc_euler(omega, j, M)
  satellite.rotateX(omega[0] * dt)
  satellite.rotateY(omega[1] * dt)
  satellite.rotateZ(omega[2] * dt)
  omega = [omega[0] + d_omega[0] * dt, omega[1] + d_omega[1] * dt, omega[2] + d_omega[2] * dt]

  lastTarget = target

  earth.rotateY(EARTH_RATE * timeScale * dt)
  if(!hdrOn){
  evTimer += dt
  if(evTimer > 0.2){
    let brightness = measureBrightness()
    evTarget = THREE.MathUtils.clamp(calc_target_ev(ev, brightness, 0.7), evMin, 18) + kEv

    evTimer = 0
  }
  ev = calc_smooth_ev(ev, evTarget, dt, 0.7)
  updateExposure(ev, ev)
  }
  orbitLineFromPoints.visible = showOrbitLine
  satellite.userData.marker.visible = !followOn && showOrbitLine 
  composer.render()
}


window.addEventListener('keydown', onKey)
window.addEventListener('resize', onResize)
renderer.setAnimationLoop(animate)

