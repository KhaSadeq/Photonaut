import * as THREE from 'three'


export function createGlare(){
    const glareForm = new THREE.PlaneGeometry(2, 2)
    const glareMaterial = new THREE.ShaderMaterial({
        transparent: true, 
        depthWrite: false, 
        depthTest: false, 
        blending: THREE.AdditiveBlending,
        vertexShader: `
        void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
        `,
        fragmentShader: `
        void main() {
        gl_FragColor = vec4(0.3, 0.0, 0.0, 1.0);
        }
        `,
    })
    return new THREE.Mesh(glareForm, glareMaterial)
}