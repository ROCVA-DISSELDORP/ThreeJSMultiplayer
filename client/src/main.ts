import * as THREE from "three";
import { Client, Room, getStateCallbacks } from "colyseus.js";
import { createClient } from "@supabase/supabase-js";

type NetworkPlayer = {
  x: number;
  y: number;
  z: number;
  name: string;
  onChange: (callback: () => void) => void;
};

const appElement = document.getElementById("app") as HTMLDivElement | null;
const statusElement = document.getElementById("status") as HTMLDivElement | null;

if (appElement === null || statusElement === null) {
  throw new Error("Kan app of status element niet vinden");
}

const app = appElement;
const statusText = statusElement;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#a7d0ff");

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 6, 9);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
app.appendChild(renderer.domElement);

const ambient = new THREE.AmbientLight("#ffffff", 0.7);
scene.add(ambient);
const directional = new THREE.DirectionalLight("#ffffff", 1);
directional.position.set(5, 10, 3);
scene.add(directional);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ color: "#5ca36f" })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const localPlayer = new THREE.Mesh(
  new THREE.BoxGeometry(1, 2, 1),
  new THREE.MeshStandardMaterial({ color: "#2489ff" })
);
localPlayer.position.y = 1;
scene.add(localPlayer);

const remotePlayers = new Map<string, THREE.Mesh>();
const keys = new Set<string>();
let room: Room | null = null;
let sessionId = "";

window.addEventListener("keydown", (event) => keys.add(event.key.toLowerCase()));
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function moveLocalPlayer(deltaSeconds: number) {
  const speed = 4;
  let moveX = 0;
  let moveZ = 0;

  if (keys.has("w")) moveZ -= 1;
  if (keys.has("s")) moveZ += 1;
  if (keys.has("a")) moveX -= 1;
  if (keys.has("d")) moveX += 1;

  const length = Math.hypot(moveX, moveZ);
  if (length > 0) {
    moveX /= length;
    moveZ /= length;
  }

  localPlayer.position.x += moveX * speed * deltaSeconds;
  localPlayer.position.z += moveZ * speed * deltaSeconds;

  camera.position.x = localPlayer.position.x;
  camera.position.z = localPlayer.position.z + 8;
  camera.lookAt(localPlayer.position.x, 0, localPlayer.position.z);

  if (room) {
    room.send("move", {
      x: localPlayer.position.x,
      y: localPlayer.position.y,
      z: localPlayer.position.z
    });
  }
}

async function loginGuest() {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (!url || !anonKey) {
    return `guest-${crypto.randomUUID().slice(0, 8)}`;
  }

  const supabase = createClient(url, anonKey);
  const result = await supabase.auth.signInAnonymously();

  if (result.error || !result.data.user) {
    return `guest-${crypto.randomUUID().slice(0, 8)}`;
  }

  return result.data.user.id.slice(0, 12);
}

function createRemotePlayer(id: string) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 2, 1),
    new THREE.MeshStandardMaterial({ color: "#ff8a3d" })
  );
  mesh.position.y = 1;
  scene.add(mesh);
  remotePlayers.set(id, mesh);
}

async function connectMultiplayer() {
  statusText.textContent = "Status: gast inloggen...";
  const guestName = await loginGuest();

  statusText.textContent = "Status: verbinden met room...";
  const colyseusUrl =
    (import.meta.env.VITE_COLYSEUS_URL as string | undefined) ?? "ws://localhost:2567";

  const client = new Client(colyseusUrl);
  room = await client.joinOrCreate("world", { guestName });
  sessionId = room.sessionId;
  const $ = getStateCallbacks(room);

  statusText.textContent = `Status: verbonden als ${guestName}`;

  $(room.state).players.onAdd((player: NetworkPlayer, id: string) => {
    if (id === sessionId) return;
    createRemotePlayer(id);

    $(player).onChange(() => {
      const mesh = remotePlayers.get(id);
      if (!mesh) return;
      mesh.position.set(player.x, player.y, player.z);
    });
  });

  $(room.state).players.onRemove((_player: NetworkPlayer, id: string) => {
    const mesh = remotePlayers.get(id);
    if (!mesh) return;
    scene.remove(mesh);
    remotePlayers.delete(id);
  });

  room.onLeave(() => {
    statusText.textContent = "Status: verbinding gesloten";
  });
}

const clock = new THREE.Clock();

function loop() {
  const delta = clock.getDelta();
  moveLocalPlayer(delta);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

connectMultiplayer().catch((error) => {
  console.error(error);
  const message = error instanceof Error ? error.message : "onbekende fout";
  statusText.textContent = `Status: fout bij verbinden (${message})`;
});

loop();
