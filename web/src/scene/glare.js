import * as THREE from 'three'
import { SUN_DISTANCE, SUN_RADIUS } from '../physics/constants'


export function createGlare(strength){
    const glareForm = new THREE.PlaneGeometry(2, 2)
    const glarePng = new THREE.TextureLoader().load('glare7.png')
    glarePng.generateMipmaps = false
    glarePng.minFilter = THREE.LinearFilter

    const glareMaterial = new THREE.ShaderMaterial({
        transparent: true, 
        depthWrite: false, 
        depthTest: false, 
        blending: THREE.AdditiveBlending,
        uniforms: {
            strength: {value: strength}, 
            sunSize: {value: SUN_RADIUS / SUN_DISTANCE},
            starMap: {value: glarePng}},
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
        void main() {
            float r = max(length(vPos), 0.00001);
            float theta = atan(r);
            vec2 uv = 0.5 + vPos / r * theta / (2.0 * 0.4852);
            vec3 p = texture2D(starMap, uv).rgb;
            float t = max(theta, sunSize);
            vec3 brightness = p * p * strength / (t * t);
            brightness = min(brightness, 10000.0);
            gl_FragColor = vec4(vec3(brightness), 1.0);
        }
        `,
    })
    return new THREE.Mesh(glareForm, glareMaterial)
}