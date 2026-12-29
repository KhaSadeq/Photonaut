import * as THREE from 'three'
import { SCALE } from '../physics/constants'

const satelliteForm = new THREE.BoxGeometry(0.1, 0.2, 0.3)
const satelliteSurface = new THREE.MeshStandardMaterial({color: 'whitesmoke', metalness: 0, roughness: 0.8})

const panelForm = new THREE.BoxGeometry(0.1, 0.3, 0.005)
const panelSurface = new THREE.MeshStandardMaterial({color: '#2a2d33', metalness: 0, roughness: 0.9})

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

const accentForm = new THREE.BoxGeometry(0.102, 0.202, 0.015)
const accentSurface = new THREE.MeshStandardMaterial({color: 'orangered'})

const dishPoints = []
for (let i = 0; i < 11; i++){
  let x = i * 0.007
  let y = 5 * x**2
  dishPoints.push(new THREE.Vector2(x, y))
}
const dishForm = new THREE.LatheGeometry(dishPoints, 32)
const dishSurface = new THREE.MeshStandardMaterial({color: 'whitesmoke', side: THREE.DoubleSide})

const receiverForm = new THREE.SphereGeometry(0.008, 16, 16)
const receiverSurface = new THREE.MeshStandardMaterial({color: 'orangered'})

const armForm = new THREE.CylinderGeometry(0.005, 0.005, 0.06, 16)
const armSurface = new THREE.MeshStandardMaterial({color: '#8a8d93'})

const nozzleForm = new THREE.CylinderGeometry(0.035, 0.015, 0.05, 32, 1, true)
const nozzleSurface = new THREE.MeshStandardMaterial({color: '#2a2d33', side: THREE.DoubleSide})

const markerSurface = new THREE.SpriteMaterial({color: 'orangered', sizeAttenuation: false})

export function createSatellite(){
    const satellite = new THREE.Mesh(satelliteForm, satelliteSurface)
    satellite.scale.setScalar(SCALE)

    const panelLeft = new THREE.Mesh(panelForm, panelSurface)
    const panelRight = new THREE.Mesh(panelForm, panelSurface)
    panelLeft.position.set(0, 0.31, 0)
    panelRight.position.set(0, -0.31, 0)

    addCells(panelLeft)
    addCells(panelRight)

    const accent = new THREE.Mesh(accentForm, accentSurface)
    accent.position.set(0, 0, 0.1)

    const dish = new THREE.Mesh(dishForm, dishSurface)
    dish.rotateX(-Math.PI / 2)
    dish.position.set(0, 0, -0.15)

    const receiver = new THREE.Mesh(receiverForm, receiverSurface)
    receiver.position.set(0, 0.05, 0)
    dish.add(receiver)

    const armLeft = new THREE.Mesh(armForm, armSurface)
    const armRight = new THREE.Mesh(armForm,armSurface)
    armLeft.position.set(0, 0.13, 0)
    armRight.position.set(0, -0.13, 0)

    const nozzle = new THREE.Mesh(nozzleForm, nozzleSurface)
    nozzle.rotateX(Math.PI / 2)
    nozzle.position.set(0, 0, 0.175)

    const marker = new THREE.Sprite(markerSurface)
    marker.scale.setScalar(0.008)
    marker.visible = true

    satellite.add(accent, panelLeft, panelRight, dish, armLeft, armRight, nozzle, marker)
    satellite.userData.panels = [panelLeft, panelRight]
    satellite.userData.marker = marker
    
    return satellite
}

