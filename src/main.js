import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. 씬, 카메라, 렌더러 설정
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 블렌더와 유사한 색감 보정
document.body.appendChild(renderer.domElement);

// 2. 조명 설정
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// 마우스 시선 회전 변수
let mouseX = 0;
let mouseY = 0;
const maxAngle = 0.15; // 카메라 최대 회전 각도

window.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// [추가] 마우스 휠 상하 이동 변수
let targetCameraY = 2;    // 초기 카메라 높이 (camera.position.y와 동일)
const minCameraY = 0.5;   // 카메라가 내려갈 수 있는 최저 높이
const maxCameraY = 5.0;   // 카메라가 올라갈 수 있는 최고 높이
const scrollSpeed = 0.002; // 휠 한 칸당 이동 속도

window.addEventListener('wheel', (event) => {
  // 휠을 아래로 내리면(event.deltaY > 0) 카메라 높이를 낮춤
  targetCameraY -= event.deltaY * scrollSpeed;
  
  // 설정한 최소~최대 높이 범위 안으로 제한
  targetCameraY = Math.max(minCameraY, Math.min(maxCameraY, targetCameraY));
});

// 애니메이션 시간 계산용 시계 및 믹서 변수
const clock = new THREE.Clock();
let mixer = null;

// 3. 블렌더 .glb 파일 불러오기
const loader = new GLTFLoader();
loader.load('/scene.glb', (gltf) => {
  scene.add(gltf.scene);

  if (gltf.animations && gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(gltf.scene);
    const action = mixer.clipAction(gltf.animations[0]);
    action.play();
  }
});

// 창 크기 조절 대응
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 4. 애니메이션 루프
function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  if (mixer) {
    mixer.update(delta);
  }

  // 마우스 위치에 따른 카메라 회전
  const targetRotationY = -mouseX * maxAngle;
  const targetRotationX = mouseY * maxAngle;

  camera.rotation.y += (targetRotationY - camera.rotation.y) * 0.05;
  camera.rotation.x += (targetRotationX - camera.rotation.x) * 0.05;

  // [추가] 휠 이동에 따른 카메라 높이(Y) 부드러운 업데이트
  camera.position.y += (targetCameraY - camera.position.y) * 0.08;

  renderer.render(scene, camera);
}
animate();
