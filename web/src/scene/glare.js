import * as THREE from 'three'
import { SUN_DISTANCE, SUN_RADIUS } from '../physics/constants'


export function createGlare(strength){
    const glareForm = new THREE.PlaneGeometry(2, 2)
    const glareMaterial = new THREE.ShaderMaterial({
        transparent: true, 
        depthWrite: false, 
        depthTest: false, 
        blending: THREE.AdditiveBlending,
        uniforms: {
            strength: {value: strength}, 
            sunSize: {value: SUN_RADIUS / SUN_DISTANCE}},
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
        void main() {
        float theta = max(abs(vPos.x), sunSize);
        float brightness = strength / (theta * theta);
        if(abs(vPos.y) > sunSize){
            brightness = 0.0;
        }
        gl_FragColor = vec4(vec3(brightness), 1.0);
        }
        `,
    })
    return new THREE.Mesh(glareForm, glareMaterial)
}