import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. 씬, 카메라, 렌더러 설정
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 블렌더와 유사한 색감 보정
document.body.appendChild(renderer.domElement);

// 2. 조명 및 컨트롤
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

const controls = new OrbitControls(camera, renderer.domElement);

// [추가] 애니메이션 시간 계산용 시계 및 믹서 변수
const clock = new THREE.Clock();
let mixer = null;

// 3. 블렌더 .glb 파일 불러오기
const loader = new GLTFLoader();
loader.load('/scene.glb', (gltf) => {
    scene.add(gltf.scene);

    // [추가] 모델에 애니메이션이 포함되어 있으면 첫 번째 애니메이션 실행
    if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        const action = mixer.clipAction(gltf.animations[0]);
        action.play();
    }
});

// 4. 애니메이션 루프
function animate() {
    requestAnimationFrame(animate);

    // [추가] 매 프레임마다 애니메이션 시간 업데이트
    const delta = clock.getDelta();
    if (mixer) {
        mixer.update(delta);
    }

    controls.update();
    renderer.render(scene, camera);
}
animate();
