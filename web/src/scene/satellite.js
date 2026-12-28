import * as THREE from 'three'

const satelliteForm = new THREE.BoxGeometry(0.1, 0.2, 0.3)
const satelliteSurface = new THREE.MeshStandardMaterial({color: 'whitesmoke', metalness: 0, roughness: 0.8})

const panelForm = new THREE.BoxGeometry(0.1, 0.3, 0.005)
const panelSurface = new THREE.MeshStandardMaterial({color: '#2a2d33', metalness: 0, roughness: 0.9})

const antennaForm = new THREE.ConeGeometry(0.06, 0.05, 32)
const antennaSurface = new THREE.MeshStandardMaterial({color:'#2a2d33', metalness: 0, roughness: 0.9})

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


export function createSatellite(){
    const satellite = new THREE.Mesh(satelliteForm, satelliteSurface)
    satellite.scale.setScalar(0.25)

    const panelLeft = new THREE.Mesh(panelForm, panelSurface)
    const panelRight = new THREE.Mesh(panelForm, panelSurface)
    panelLeft.position.set(0, 0.25, 0)
    panelRight.position.set(0, -0.25, 0)

    const antenna = new THREE.Mesh(antennaForm, antennaSurface)
    antenna.rotateX(Math.PI / 2)
    antenna.position.set(0, 0, -0.175)
    addCells(panelLeft)
    addCells(panelRight)

    const accent = new THREE.Mesh(accentForm, accentSurface)
    accent.position.set(0, 0, 0.1)

    satellite.add(accent)
    satellite.add(panelLeft)
    satellite.add(panelRight)
    satellite.add(antenna)
    satellite.userData.panels = [panelLeft, panelRight]
    return satellite
}

