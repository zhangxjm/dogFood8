<template>
  <div ref="containerRef" class="scene-container">
    <div class="scene-overlay">
      <div v-if="hoverInfo" class="hover-tooltip" :style="{ left: hoverInfo.x + 'px', top: hoverInfo.y + 'px' }">
        <div class="tooltip-title">{{ hoverInfo.name }}</div>
        <div class="tooltip-desc">{{ hoverInfo.desc }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, defineExpose } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const props = defineProps({
  ships: { type: Array, default: () => [] },
  containers: { type: Array, default: () => [] },
  cranes: { type: Array, default: () => [] },
  operations: { type: Array, default: () => [] },
  onlineUsers: { type: Array, default: () => [] },
});

const emit = defineEmits(['object-select', 'cursor-move']);

const containerRef = ref(null);
const hoverInfo = ref(null);

let scene, camera, renderer, controls;
let shipMeshes = new Map();
let containerMeshes = new Map();
let craneMeshes = new Map();
let userCursors = new Map();
let raycaster, mouse;
let animationId;
let ambientParticles = [];

const SHIP_COLORS = {
  approaching: 0x4a9eff,
  docked: 0x50c878,
  loading: 0xffaa00,
  unloading: 0xff8c00,
  departing: 0xff6b6b,
  anchored: 0x8899aa,
};

const CONTAINER_COLORS = {
  '20ft': 0x3498db,
  '40ft': 0xe67e22,
  '40hc': 0x9b59b6,
};

const CRANE_COLORS = {
  idle: 0x7f8c8d,
  loading: 0xe74c3c,
  unloading: 0xf39c12,
  moving: 0x3498db,
  maintenance: 0x95a5a6,
};

const statusMap = {
  approaching: '航行中', docked: '已靠泊', loading: '装货中',
  unloading: '卸货中', departing: '离泊中', anchored: '锚泊中',
};

function createShipMesh(ship) {
  const group = new THREE.Group();
  group.userData = { type: 'ship', data: ship, name: ship.name };

  const len = (ship.length || 250) / 10;
  const hullGeo = new THREE.BoxGeometry(len, 2, 5);
  const hullMat = new THREE.MeshPhongMaterial({ color: SHIP_COLORS[ship.status] || 0x4466aa });
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = 1;
  group.add(hull);

  const deckGeo = new THREE.BoxGeometry(3, 1.5, 4);
  const deckMat = new THREE.MeshPhongMaterial({ color: 0xeeeeee });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, 2.5, 0);
  group.add(deck);

  const bridgeGeo = new THREE.BoxGeometry(2, 2, 2.5);
  const bridgeMat = new THREE.MeshPhongMaterial({ color: 0xffffff });
  const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
  bridge.position.set(-len / 2 + 1, 4, 0);
  group.add(bridge);

  const cnt = Math.floor((ship.containersOnBoard || 0) / 30) + 1;
  const colors = [0x3498db, 0xe67e22, 0x9b59b6, 0x2ecc71];
  for (let r = 0; r < Math.min(cnt, 3); r++) {
    for (let c = 0; c < 2; c++) {
      const cb = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.2, 1.8),
        new THREE.MeshPhongMaterial({ color: colors[(r + c) % 4] })
      );
      cb.position.set(-1 + r * 2, 3.3 + c * 1.2, 0);
      group.add(cb);
    }
  }

  const edges = new THREE.EdgesGeometry(hullGeo);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 }));
  line.position.y = 1;
  group.add(line);

  group.position.set(ship.x, ship.y, ship.z);
  group.rotation.y = ship.rotation || 0;
  return group;
}

function createContainerMesh(c) {
  const w = c.size === '20ft' ? 2 : 4;
  const h = 1.2;
  const d = 1.8;
  const geo = new THREE.BoxGeometry(w, h, d);
  const color = CONTAINER_COLORS[c.size] || 0x3498db;
  const mat = new THREE.MeshPhongMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(c.x, (c.y || 0) + h / 2, c.z);
  mesh.userData = { type: 'container', data: c, name: c.code };
  const edges = new THREE.EdgesGeometry(geo);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
  mesh.add(line);
  return mesh;
}

function createCraneMesh(crane) {
  const group = new THREE.Group();
  group.userData = { type: 'crane', data: crane, name: crane.name };
  const color = CRANE_COLORS[crane.status] || 0x888888;

  const baseGeo = new THREE.BoxGeometry(2, 1, 2);
  const baseMat = new THREE.MeshPhongMaterial({ color: 0x444444 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.5;
  group.add(base);

  const legGeo = new THREE.BoxGeometry(0.6, 12, 0.6);
  const legMat = new THREE.MeshPhongMaterial({ color });
  const positions = [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]];
  for (const [x, z] of positions) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 6.5, z);
    group.add(leg);
  }

  const beamGeo = new THREE.BoxGeometry(12, 0.8, 0.8);
  const beamMat = new THREE.MeshPhongMaterial({ color });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 12.5;
  group.add(beam);

  const trolleyGroup = new THREE.Group();
  const trolleyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.8, 1.2),
    new THREE.MeshPhongMaterial({ color: 0xffff00 })
  );
  trolleyGroup.add(trolleyMesh);

  const liftH = crane.liftHeight || 15;
  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, liftH),
    new THREE.MeshBasicMaterial({ color: 0xaaaaaa })
  );
  rope.position.y = -liftH / 2 - 0.4;
  trolleyGroup.add(rope);

  const hook = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshPhongMaterial({ color: 0xffcc00 })
  );
  hook.position.y = -liftH - 0.4;
  trolleyGroup.add(hook);

  trolleyGroup.position.set((crane.trolleyX || crane.x) - crane.x, 12.5, 0);
  group.add(trolleyGroup);
  group.userData.trolley = trolleyGroup;

  group.position.set(crane.x, crane.y, crane.z);
  group.rotation.y = crane.rotation || 0;
  return group;
}

function createUserCursor(user) {
  const group = new THREE.Group();
  const color = new THREE.Color(user.color || 0xff6b6b);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.8, 16),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  group.add(ring);
  const pointer = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 12),
    new THREE.MeshBasicMaterial({ color })
  );
  group.add(pointer);
  group.position.set(user.cursorX || 0, (user.cursorY || 0) + 0.2, user.cursorZ || 0);
  group.userData = { type: 'user', data: user };
  return group;
}

function createPortEnvironment() {
  const group = new THREE.Group();

  const waterGeo = new THREE.PlaneGeometry(400, 400);
  const waterMat = new THREE.MeshPhongMaterial({ color: 0x1a4a7a, transparent: true, opacity: 0.8 });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.1;
  water.position.z = -150;
  group.add(water);

  const dockGeo = new THREE.BoxGeometry(320, 1, 40);
  const dockMat = new THREE.MeshPhongMaterial({ color: 0x555555 });
  const dock = new THREE.Mesh(dockGeo, dockMat);
  dock.position.y = 0.5;
  dock.position.z = -100;
  group.add(dock);

  for (let i = 0; i < 4; i++) {
    const berth = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.3, 4),
      new THREE.MeshPhongMaterial({ color: 0x888888 })
    );
    berth.position.set(-80 + i * 40, 1.2, -85);
    group.add(berth);
  }

  const yardGeo = new THREE.BoxGeometry(320, 0.3, 120);
  const yardMat = new THREE.MeshPhongMaterial({ color: 0x3a3a3a });
  const yard = new THREE.Mesh(yardGeo, yardMat);
  yard.position.y = 0.15;
  yard.position.z = 30;
  group.add(yard);

  for (let y = 0; y < 3; y++) {
    for (let b = 0; b < 6; b++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.2, 20),
        new THREE.MeshPhongMaterial({ color: 0x2a2a2a })
      );
      box.position.set(-60 + y * 60 + b * 8, 0.3, 20);
      group.add(box);
    }
  }

  const buildingColors = [0x4466aa, 0x667788, 0x5588aa];
  for (let i = 0; i < 6; i++) {
    const bh = 8 + Math.random() * 12;
    const bw = 10 + Math.random() * 6;
    const bd = 10 + Math.random() * 6;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshPhongMaterial({ color: buildingColors[i % 3] })
    );
    building.position.set(-150 + i * 15, bh / 2, 100);
    group.add(building);
  }

  const lighthouse = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 2, 8),
    new THREE.MeshPhongMaterial({ color: 0xffffff })
  );
  lighthouse.position.set(150, 4, -180);
  group.add(lighthouse);

  const lightTop = new THREE.Mesh(
    new THREE.SphereGeometry(1.2),
    new THREE.MeshBasicMaterial({ color: 0xff4444 })
  );
  lightTop.position.set(150, 10, -180);
  group.add(lightTop);

  for (let i = 0; i < 200; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
    );
    p.position.set(
      (Math.random() - 0.5) * 400,
      Math.random() * 50 + 5,
      (Math.random() - 0.5) * 400 - 50
    );
    group.add(p);
    ambientParticles.push(p);
  }
  return group;
}

function initScene() {
  const container = containerRef.value;
  const w = container.clientWidth;
  const h = container.clientHeight;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1530);
  scene.fog = new THREE.Fog(0x0a1530, 200, 500);

  camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 2000);
  camera.position.set(100, 80, 100);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.minDistance = 30;
  controls.maxDistance = 400;
  controls.target.set(0, 5, -20);

  const ambient = new THREE.AmbientLight(0x6688aa, 0.6);
  scene.add(ambient);

  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(100, 150, 80);
  dir.castShadow = true;
  scene.add(dir);

  const hemi = new THREE.HemisphereLight(0x88aaff, 0x224466, 0.4);
  scene.add(hemi);

  const env = createPortEnvironment();
  scene.add(env);

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('mousemove', onMouseMove);
  renderer.domElement.addEventListener('click', onClick);
  window.addEventListener('resize', onResize);
}

function onResize() {
  if (!containerRef.value) return;
  const w = containerRef.value.clientWidth;
  const h = containerRef.value.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

function findUserData(obj) {
  let cur = obj;
  while (cur && cur.parent && !cur.userData?.type) cur = cur.parent;
  return cur?.userData || null;
}

function collectMeshes() {
  const all = [];
  shipMeshes.forEach(m => all.push(m));
  containerMeshes.forEach(m => all.push(m));
  craneMeshes.forEach(m => all.push(m));
  return all;
}

function onMouseMove(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(collectMeshes(), true);
  if (intersects.length > 0) {
    const ud = findUserData(intersects[0].object);
    if (ud && ud.data) {
      const data = ud.data;
      let desc = '';
      if (ud.type === 'ship') desc = '状态: ' + (statusMap[data.status] || data.status);
      else if (ud.type === 'container') desc = '尺寸: ' + data.size;
      else if (ud.type === 'crane') desc = '类型: ' + data.type;
      hoverInfo.value = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top - 60,
        name: data.name || data.code || ud.name,
        desc,
      };
      return;
    }
  }
  hoverInfo.value = null;
}

function onClick(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(collectMeshes(), true);
  if (intersects.length > 0) {
    const ud = findUserData(intersects[0].object);
    if (ud && ud.data) {
      emit('object-select', { ...ud });
    }
  }
}

function animate() {
  animationId = requestAnimationFrame(animate);
  controls.update();

  for (const p of ambientParticles) {
    p.position.y += 0.01;
    if (p.position.y > 60) p.position.y = 5;
  }

  renderer.render(scene, camera);
}

function syncShips(newShips) {
  const ids = new Set();
  for (const ship of newShips) {
    ids.add(ship.id);
    let mesh = shipMeshes.get(ship.id);
    if (!mesh) {
      mesh = createShipMesh(ship);
      scene.add(mesh);
      shipMeshes.set(ship.id, mesh);
    } else {
      mesh.position.set(ship.x, ship.y, ship.z);
      mesh.rotation.y = ship.rotation || 0;
      mesh.userData.data = ship;
    }
  }
  for (const [id, mesh] of shipMeshes) {
    if (!ids.has(id)) {
      scene.remove(mesh);
      shipMeshes.delete(id);
    }
  }
}

function syncContainers(newContainers) {
  const visible = newContainers.slice(0, 100);
  const ids = new Set();
  for (const c of visible) {
    ids.add(c.id);
    let mesh = containerMeshes.get(c.id);
    if (!mesh) {
      mesh = createContainerMesh(c);
      scene.add(mesh);
      containerMeshes.set(c.id, mesh);
    } else {
      mesh.position.set(c.x, (c.y || 0) + 0.6, c.z);
      mesh.userData.data = c;
    }
  }
  for (const [id, mesh] of containerMeshes) {
    if (!ids.has(id)) {
      scene.remove(mesh);
      containerMeshes.delete(id);
    }
  }
}

function syncCranes(newCranes) {
  for (const crane of newCranes) {
    let mesh = craneMeshes.get(crane.id);
    if (!mesh) {
      mesh = createCraneMesh(crane);
      scene.add(mesh);
      craneMeshes.set(crane.id, mesh);
    } else {
      mesh.position.set(crane.x, crane.y, crane.z);
      mesh.rotation.y = crane.rotation || 0;
      if (mesh.userData.trolley) {
        mesh.userData.trolley.position.x = (crane.trolleyX || crane.x) - crane.x;
      }
      mesh.userData.data = crane;
    }
  }
}

function syncUsers(users) {
  const ids = new Set();
  for (const u of users) {
    const key = u.socketId || u.sessionId;
    if (!key) continue;
    ids.add(key);
    let cursor = userCursors.get(key);
    if (!cursor) {
      cursor = createUserCursor(u);
      scene.add(cursor);
      userCursors.set(key, cursor);
    } else {
      cursor.position.set(u.cursorX || 0, (u.cursorY || 0) + 0.5, u.cursorZ || 0);
    }
  }
  for (const [key, cursor] of userCursors) {
    if (!ids.has(key)) {
      scene.remove(cursor);
      userCursors.delete(key);
    }
  }
}

watch(() => props.ships, syncShips, { deep: true });
watch(() => props.containers, syncContainers, { deep: true });
watch(() => props.cranes, syncCranes, { deep: true });
watch(() => props.onlineUsers, syncUsers, { deep: true });

function setView(view) {
  const views = {
    overview: { pos: [100, 80, 100], target: [0, 5, -20] },
    berth: { pos: [0, 30, -150], target: [0, 5, -120] },
    yard: { pos: [0, 60, 60], target: [0, 5, 30] },
    ship: { pos: [-80, 40, -80], target: [-80, 5, -120] },
    top: { pos: [0, 200, 0.1], target: [0, 0, 0] },
  };
  const v = views[view] || views.overview;
  const startPos = camera.position.clone();
  const startTarget = controls.target.clone();
  const endPos = new THREE.Vector3(...v.pos);
  const endTarget = new THREE.Vector3(...v.target);
  let t = 0;
  function step() {
    t += 0.05;
    if (t >= 1) return;
    camera.position.lerpVectors(startPos, endPos, t);
    controls.target.lerpVectors(startTarget, endTarget, t);
    requestAnimationFrame(step);
  }
  step();
}

defineExpose({ setView });

onMounted(() => {
  initScene();
  animate();
  if (props.ships.length) syncShips(props.ships);
  if (props.containers.length) syncContainers(props.containers);
  if (props.cranes.length) syncCranes(props.cranes);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(animationId);
  window.removeEventListener('resize', onResize);
  if (renderer && renderer.domElement) {
    renderer.domElement.removeEventListener('mousemove', onMouseMove);
    renderer.domElement.removeEventListener('click', onClick);
    renderer.dispose();
  }
});
</script>

<style scoped>
.scene-container {
  width: 100%;
  height: 100%;
  position: relative;
}
.scene-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.hover-tooltip {
  position: absolute;
  background: rgba(10, 20, 50, 0.95);
  border: 1px solid rgba(100, 150, 255, 0.5);
  border-radius: 6px;
  padding: 8px 12px;
  pointer-events: none;
  transform: translate(-50%, -100%);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}
.tooltip-title {
  font-size: 13px;
  font-weight: 600;
  color: #7ec8ff;
}
.tooltip-desc {
  font-size: 12px;
  color: #aaccff;
  margin-top: 3px;
}
</style>
