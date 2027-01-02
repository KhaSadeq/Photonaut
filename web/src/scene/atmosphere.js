import * as THREE from 'three'
import {ATMOSPHERE_HEIGHT, EARTH_RADIUS, SCALE} from '../physics/constants.js'

const atmosphereForm = new THREE.SphereGeometry((EARTH_RADIUS + ATMOSPHERE_HEIGHT) * SCALE, 60, 60)

export function createAtmosphere(sunDirection){
    const atmosphereSurface = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
            sunDirection: {value: sunDirection}, 
            brightness: {value: 1}},
        depthWrite: false,
        vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        centroid varying vec3 vNormal;
        centroid varying vec3 vPosition;
        centroid varying vec3 vWorldNormal;
        void main() {
        vWorldNormal = normal;
        vNormal = normalMatrix * normal;
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
        }
        `,
        fragmentShader: `
        #include <logdepthbuf_pars_fragment>
        centroid varying vec3 vNormal;
        centroid varying vec3 vPosition;
        uniform vec3 sunDirection;
        uniform float brightness;
        centroid varying vec3 vWorldNormal;
        void main() {
        vec3 arrow = normalize(vNormal);
        vec3 view = normalize(-vPosition);
        float rand = 1.0 -dot(arrow, view);
        float day = smoothstep(-0.17, 0.3, dot(normalize(vWorldNormal), sunDirection));
        float opacity = pow(rand, 3.0);
        #include <logdepthbuf_fragment>
        gl_FragColor = vec4(0.3 * brightness, 0.6 * brightness, 1.0 * brightness, opacity * day);
        }
        `
    })

    const atmosphere = new THREE.Mesh(atmosphereForm, atmosphereSurface)
    return atmosphere
}