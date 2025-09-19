import * as THREE from 'three';
import * as dat from 'lil-gui';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );


const renderer = new THREE.WebGLRenderer();
const controls = new OrbitControls( camera, renderer.domElement );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setAnimationLoop( animate );
document.body.appendChild( renderer.domElement );


const textureLoader = new THREE.TextureLoader();
const sampleTexture = textureLoader.load('/static/textures/tex.jpg');


// Load 3D Model
const gltfLoader = new GLTFLoader();
gltfLoader.load(
  //'/static/models/Characters_Henry.gltf',
  '/static/models/PYRAMIDS.glb',
    (gltf) => {
    scene.add(gltf.scene);
    gltf.scene.scale.set(1, 1, 1);
    gltf.scene.position.set(2, -1.04, 0); // Model next to torus
  }
);


// Load HDR Environment Map
const rgbeLoader = new RGBELoader();
rgbeLoader.load('/static/em/sunflowers_puresky_2k.hdr',
  (environmentMap) => {
    environmentMap.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = environmentMap;
    scene.environment = environmentMap;
  }
);


sampleTexture.colorSpace = THREE.SRGBColorSpace;
sampleTexture.magFilter = THREE.NearestFilter;


// Cube
const geometry = new THREE.ConeGeometry( 1, 2, 3 );
const material = new THREE.MeshToonMaterial( { map: sampleTexture } );
const cube = new THREE.Mesh( geometry, material );
scene.add( cube );
cube.position.x = 1;


// Plane
const planeGeometry = new THREE.PlaneGeometry( 10, 10 );
const planeMaterial = new THREE.MeshStandardMaterial({ color: "grey", side: THREE.DoubleSide });
const plane = new THREE.Mesh( planeGeometry, planeMaterial );
plane.rotation.x = -Math.PI / 2;
plane.position.y = -1.04;
//scene.add(plane);


camera.position.z = 3;


// Lights
const light = new THREE.AmbientLight( 0xFFFFFF );
scene.add( light );


// Torus
const gui = new dat.GUI();
const geometry1 = new THREE.TorusGeometry( 0.5, 0.27, 16, 100);
const material1 = new THREE.MeshStandardMaterial( { color: "gold" } );
const torus = new THREE.Mesh( geometry1, material1 );
scene.add( torus );
gui.add(material1,'metalness').min(0).max(1).step(0.0001);
gui.add(material1,'roughness').min(0).max(1).step(0.0001);


function animate() {
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render( scene, camera );
}
