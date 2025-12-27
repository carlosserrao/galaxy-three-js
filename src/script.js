import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'

/**
 * Base
 */
// Debug
const gui = new GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Galaxy generator
 */
const galaxyParameteres = {}
galaxyParameteres.count = 100000;
galaxyParameteres.size = 0.02;
galaxyParameteres.radius = 7;
galaxyParameteres.branches = 3;
galaxyParameteres.spin = 1;
galaxyParameteres.randomness = 0.2;
galaxyParameteres.randomnessPower = 2;
galaxyParameteres.insideColor = '#d26328';
galaxyParameteres.outsideColor = '#1b3984';


let pointGeometry = null;
let pointMaterial = null;
let galaxyParticles = null;

const galaxyGenerator = () => {
    //Test if the variables are filled
    if(pointGeometry !== null){
        pointGeometry.dispose();
        pointMaterial.dispose();
        scene.remove(galaxyParticles);
    }

    const positions = new Float32Array(galaxyParameteres.count * 3);
    const colors = new Float32Array(galaxyParameteres.count * 3);
    const insideColor = new THREE.Color(galaxyParameteres.insideColor);
    const outsideColor = new THREE.Color(galaxyParameteres.outsideColor);


    for(let i = 0; i < galaxyParameteres.count; i++){
        const i3 = i * 3;
        const starAngle = ((i % galaxyParameteres.branches) / galaxyParameteres.branches) * 2 * Math.PI;
        const starRadius = Math.random() * galaxyParameteres.radius;
        const spinAngle = starRadius * galaxyParameteres.spin;
        
        //Error 
        //const randomX = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * Math.random() < 0.5 ? 1 : -1;
        //const randomY = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * Math.random() < 0.5 ? 1 : -1;
        //const randomZ = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * Math.random() < 0.5 ? 1 : -1;

        const randomX = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * (Math.random() < 0.5 ? 1 : -1);
        const randomY = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * (Math.random() < 0.5 ? 1 : -1);
        const randomZ = Math.pow(Math.random(), galaxyParameteres.randomnessPower) * (Math.random() < 0.5 ? 1 : -1);

        positions[i3] = Math.cos(starAngle + spinAngle) * starRadius + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(starAngle + spinAngle) * starRadius + randomZ;

        const mixedColor = insideColor.clone()
        mixedColor.lerp(outsideColor, starRadius/galaxyParameteres.radius);

        colors[i3] = mixedColor.r;
        colors[i3+1] = mixedColor.g;
        colors[i3+2] = mixedColor.b;
    }

    pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    pointMaterial = new THREE.PointsMaterial({
        size: galaxyParameteres.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors : true
    });

    pointGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    galaxyParticles = new THREE.Points(pointGeometry,pointMaterial);
    scene.add(galaxyParticles);

}

galaxyGenerator();

gui.add(galaxyParameteres, 'count').min(100).max(100000).step(1000).name('Particle number').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'size').min(0.01).max(0.1).step(0.01).name('Particle size').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'radius').min(0.01).max(20).step(0.01).name('Galaxy radius').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'branches').min(2).max(20).step(1).name('Galaxy branches').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'spin').min(-5).max(5).step(0.2).name('Galaxy spin').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'randomness').min(0.0).max(2).step(0.01).name('Galaxy randomness').onFinishChange(galaxyGenerator);
gui.add(galaxyParameteres, 'randomnessPower').min(1).max(10).step(1).name('Galaxy randomness power').onFinishChange(galaxyGenerator);
gui.addColor(galaxyParameteres, 'insideColor').name('Galaxy inner color').onFinishChange(galaxyGenerator);
gui.addColor(galaxyParameteres, 'outsideColor').name('Galaxy outter color').onFinishChange(galaxyGenerator);


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 3
camera.position.y = 3
camera.position.z = 7
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Update controls
    controls.update()

    galaxyParticles.rotation.y = Math.PI * elapsedTime * 0.01;

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()