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
            float brightness = 0.0;
            for (int k = 0; k < 7; k++){
                float alpha = (float(k) * 2.0 * 3.14159265) / 7.0;
                float along = vPos.x * cos(alpha) + vPos.y * sin(alpha);
                float theta = max(abs(along), sunSize);
                float across = -vPos.x * sin(alpha) + vPos.y * cos(alpha);
                if( abs(across) < sunSize){
                    float q = across / sunSize;
                    float P = 1.273 * sqrt(1.0 - q * q);
                    brightness = brightness + P * (strength / (theta * theta));
                }
            }
            brightness = min(brightness, 10000.0);
            gl_FragColor = vec4(vec3(brightness), 1.0);
        }
        `,
    })
    return new THREE.Mesh(glareForm, glareMaterial)
}