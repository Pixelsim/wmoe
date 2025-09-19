import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

let menuScene, modelScene, camera, renderer, controls;
let buttons = [];
let currentScreen = "menu";
let testSphere;

init();
animate();

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 2, 6);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.update();

  // Menu Scene
  menuScene = new THREE.Scene();
  menuScene.background = new THREE.Color(0x000022);

  const menuLight = new THREE.DirectionalLight(0xffffff, 1);
  menuLight.position.set(5, 10, 7);
  menuScene.add(menuLight, new THREE.AmbientLight(0x404040, 1.5));

  createButtons();

  // Model Scene
  modelScene = new THREE.Scene();
  modelScene.background = new THREE.Color(0x111111);

  const modelLight = new THREE.DirectionalLight(0xffffff, 1);
  modelLight.position.set(5, 10, 7);
  modelScene.add(modelLight, new THREE.AmbientLight(0x404040, 1.5));

  // Add test sphere so model screen is never empty
  const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
  const sphereMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
  testSphere = new THREE.Mesh(sphereGeo, sphereMat);
  testSphere.position.set(0, 0, 0);
  modelScene.add(testSphere);

  window.addEventListener('resize', onWindowResize);
  window.addEventListener('click', onClick);
}

function createButtons() {
  const geometry = new THREE.BoxGeometry(1, 0.4, 0.2);
  const material = new THREE.MeshStandardMaterial({ color: 0x00aaff, metalness: 0.5, roughness: 0.2 });

  for (let i = 0; i < 5; i++) {
    const button = new THREE.Mesh(geometry, material.clone());
    button.position.set((i - 2) * 1.5, 0, 0);
    button.userData = { id: i };
    menuScene.add(button);
    buttons.push(button);
  }
}

function loadModel() {
  const loader = new GLTFLoader();
  loader.load(
    'https://threejs.org/examples/models/gltf/Duck/glTF/Duck.gltf',
    (gltf) => {
      console.log("✅ Model loaded");
      gltf.scene.position.set(0, -1, 0);
      modelScene.add(gltf.scene);

      // remove test sphere once model loads
      if (testSphere) {
        modelScene.remove(testSphere);
        testSphere = null;
      }
    },
    undefined,
    (error) => console.error('❌ Model load error:', error)
  );
}

function onClick(event) {
  if (currentScreen !== "menu") return;

  const mouse = new THREE.Vector2(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(buttons);

  if (intersects.length > 0) {
    currentScreen = "model";
    document.getElementById("title").innerText = "3D Model Screen";
    loadModel();
  }
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  if (currentScreen === "menu") {
    buttons.forEach((b, i) => {
      b.rotation.y += 0.01;
      b.position.y = Math.sin(Date.now() * 0.002 + i) * 0.2;
    });
    renderer.render(menuScene, camera);
  } else {
    if (testSphere) testSphere.rotation.y += 0.01;
    renderer.render(modelScene, camera);
  }
}
