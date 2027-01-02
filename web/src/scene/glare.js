import * as THREE from 'three'
import { SUN_DISTANCE, SUN_RADIUS } from '../physics/constants'


export function createGlare(strength){
    const glareForm = new THREE.PlaneGeometry(8, 8)

    const starMaps = {}

    for (const n of [5, 7, 9]){
        starMaps[n] = new THREE.TextureLoader().load(`glare7_${n}.png`)
        starMaps[n].generateMipmaps = false
        starMaps[n].minFilter = THREE.LinearFilter
    }




    const glareMaterial = new THREE.ShaderMaterial({
        transparent: true, 
        depthWrite: false, 
        depthTest: false, 
        blending: THREE.AdditiveBlending,
        uniforms: {
            strength: {value: strength}, 
            sunSize: {value: SUN_RADIUS / SUN_DISTANCE},
            starMap: {value: starMaps[7]},
            scatter: {value: 0}},
        vertexShader: `
        varying vec2 vPos;
        void main() {
            vPos = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
        `,
        fragmentShader: `
        varying vec2 vPos;
        uniform float strength;
        uniform float sunSize;
        uniform sampler2D starMap;
        uniform float scatter;
        void main() {
            float r = max(length(vPos), 0.00001);
            float theta = atan(r);
            vec2 uv = 0.5 + vPos / r * theta / (2.0 * 0.4852);
            vec3 p = texture2D(starMap, uv).rgb;
            float t = max(theta, sunSize);
            vec3 brightness = p * p * strength / (t * t);
            vec3 L = scatter / pow(t, 2.5) * vec3(0.89, 1.0, 1.16);
            brightness = brightness + L;
            brightness = min(brightness, 10000.0);
            gl_FragColor = vec4(vec3(brightness), 1.0);
        }
        `,
    })
    const glare = new THREE.Mesh(glareForm, glareMaterial)
    glare.userData.starMaps = starMaps
    return glare
}