import {getAdventureState,subscribeAdventure} from './adventure-state.js';
import {getStoryModalOpen} from './story-ui.js';
import {resolveExteriorMovement} from './world/traversal.js';
import { resolveInteriorMovement } from './buildings/mansion-layout.js';
import { getPhoneOpenState } from './phone-ui.js';
import { hasActiveConversation } from './dialogue.js';
// controls.js - Desktop input only (keyboard, mouse)
// Mobile touch/joystick logic lives in mobile-controls.js
import { getMobileMovement, getMobileLook, getMobileSprint } from './mobile-controls.js';

let playerSettings=getAdventureState().settings;
subscribeAdventure(state=>{playerSettings=state.settings;});

// Keyboard state
export const keyboard = {
    w: false, a: false, s: false, d: false,
    shift: false, up: false, down: false, left: false, right: false,
    q: false, e: false
};

// Movement configuration
export const moveSpeed = 0.2;
export const sprintMultiplier = 2.0;

// Mouse controls
export let mouseX = 0, mouseY = 0;
export let pitch = 0, yaw = 0;
export const mouseSensitivity = 0.002;
export const maxPitch = Math.PI / 3;

// Drag-to-look state (no pointer lock = no permission prompt)
export let isPointerLocked = false;  // Always false; kept for compatibility

// Mobile detection (used by main.js to branch desktop vs mobile init)
export let isMobile = navigator.maxTouchPoints > 0 && window.matchMedia('(any-pointer: coarse)').matches;

// Initialize controls (keyboard and mouse coexist with the touch overlay)
export const initializeControls = (camera, canvas, shouldRotate180) => {
    if (shouldRotate180) {
        yaw = Math.PI;
    }
    setupKeyboardControls();
    setupMouseControls(canvas);
};

// Keyboard controls
export const resetControls = () => { Object.keys(keyboard).forEach(key => keyboard[key] = false); };
const setupKeyboardControls = () => {
    window.addEventListener('blur', resetControls);
    document.addEventListener('visibilitychange', resetControls);
    document.addEventListener('game-modal-change', resetControls);
    document.addEventListener('keydown', (e) => {
        if (getPhoneOpenState() || getStoryModalOpen() || hasActiveConversation() || e.target.closest?.('input, textarea, button, [contenteditable]')) return;
        if (e.key === 'w' || e.key === 'W') keyboard.w = true;
        if (e.key === 'a' || e.key === 'A') keyboard.a = true;
        if (e.key === 's' || e.key === 'S') keyboard.s = true;
        if (e.key === 'd' || e.key === 'D') keyboard.d = true;
        if (e.key === 'Shift') keyboard.shift = true;
        if (playerSettings.developerMode && (e.key === 'q' || e.key === 'Q')) keyboard.q = true;
        if (playerSettings.developerMode && (e.key === 'e' || e.key === 'E')) keyboard.e = true;
        if (e.key === 'ArrowUp') keyboard.up = true;
        if (e.key === 'ArrowDown') keyboard.down = true;
        if (e.key === 'ArrowLeft') keyboard.left = true;
        if (e.key === 'ArrowRight') keyboard.right = true;
    });

    document.addEventListener('keyup', (e) => {
        if (e.key === 'w' || e.key === 'W') keyboard.w = false;
        if (e.key === 'a' || e.key === 'A') keyboard.a = false;
        if (e.key === 's' || e.key === 'S') keyboard.s = false;
        if (e.key === 'd' || e.key === 'D') keyboard.d = false;
        if (e.key === 'Shift') keyboard.shift = false;
        if (e.key === 'q' || e.key === 'Q') keyboard.q = false;
        if (e.key === 'e' || e.key === 'E') keyboard.e = false;
        if (e.key === 'ArrowUp') keyboard.up = false;
        if (e.key === 'ArrowDown') keyboard.down = false;
        if (e.key === 'ArrowLeft') keyboard.left = false;
        if (e.key === 'ArrowRight') keyboard.right = false;
    });
};

// Mouse controls (desktop only) - click-and-drag to look (no pointer lock, no permission prompt)
const setupMouseControls = (canvas) => {
    let isDragging = false;

    const onMouseMove = (event) => {
        if (!getPhoneOpenState() && !getStoryModalOpen() && !hasActiveConversation() && isDragging && (event.buttons & 1)) {
            yaw -= event.movementX * mouseSensitivity * playerSettings.sensitivity;
            pitch -= event.movementY * mouseSensitivity * playerSettings.sensitivity;
            pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch));
        }
    };

    canvas.addEventListener('mousedown', (event) => {
        if (event.button === 0) isDragging = true;
    });

    document.addEventListener('mouseup', (event) => {
        if (event.button === 0) isDragging = false;
    });

    document.addEventListener('mousemove', onMouseMove);
};

// Apply collision and height clamp (shared)
const applyCollisionAndBounds = (camera, PLAZA_CONFIG, streetElements, previousPosition) => {
    if(!PLAZA_CONFIG?.IS_INTERIOR&&!playerSettings.developerMode) {
        const resolved=resolveExteriorMovement(previousPosition,camera.position,streetElements?.exteriorCollisionRects);
        camera.position.x=resolved.x;camera.position.z=resolved.z;camera.position.y=2;
    }
    if (PLAZA_CONFIG?.IS_INTERIOR && streetElements?.interiorCollisionRects) {
        const resolved = resolveInteriorMovement(previousPosition, camera.position, streetElements.interiorCollisionRects);
        camera.position.x = resolved.x; camera.position.z = resolved.z;
    }
    camera.position.y = Math.max(2, camera.position.y);
    if (PLAZA_CONFIG && PLAZA_CONFIG.IS_INTERIOR && streetElements && streetElements.interiorBounds) {
        const bounds = streetElements.interiorBounds;
        camera.position.x = Math.max(bounds.minX, Math.min(bounds.maxX, camera.position.x));
        camera.position.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, camera.position.z));
        camera.position.y = Math.max(bounds.minY, Math.min(bounds.maxY, camera.position.y));
    }
};

// Touch capability controls the overlay. Physical keys and a mouse still work on hybrids.
const updateMovement = (camera, config, elements, deltaTime, touch) => {
    const move = touch ? getMobileMovement() : null;
    const look = touch ? getMobileLook() : null;
    const speed = moveSpeed * 60 * deltaTime * (keyboard.shift || (touch && getMobileSprint()) ? sprintMultiplier : 1);
    const x = Number(keyboard.d || keyboard.right) - Number(keyboard.a || keyboard.left) + (move?.x || 0);
    const z = Number(keyboard.s || keyboard.down) - Number(keyboard.w || keyboard.up) + (move?.y || 0);
    const step = speed / Math.max(1, Math.hypot(x,z));
    const previousPosition = { x: camera.position.x, z: camera.position.z };
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    camera.position.x += (z*sin + x*cos)*step;
    camera.position.z += (z*cos - x*sin)*step;
    if (keyboard.q) camera.position.y -= speed;
    if (keyboard.e) camera.position.y += speed;
    if (look) {
        const sensitivity = 1.2 * deltaTime * playerSettings.sensitivity;
        yaw -= look.x * sensitivity;
        pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch - look.y * sensitivity));
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    applyCollisionAndBounds(camera, config, elements, previousPosition);
};

export const updateCameraPositionDesktop = (camera, config, elements, deltaTime = 1/60) =>
    updateMovement(camera, config, elements, deltaTime, false);
export const updateCameraPositionMobile = (camera, config, elements, deltaTime = 1/60) =>
    updateMovement(camera, config, elements, deltaTime, true);

// Unified entry - branches based on isMobile
export const updateCameraPosition = (camera, PLAZA_CONFIG = null, streetElements = null, deltaTime = 1 / 60) => {
    if (document.getElementById('startup') || getPhoneOpenState() || getStoryModalOpen() || hasActiveConversation()) return;
    if (isMobile) {
        updateCameraPositionMobile(camera, PLAZA_CONFIG, streetElements, deltaTime);
    } else {
        updateCameraPositionDesktop(camera, PLAZA_CONFIG, streetElements, deltaTime);
    }
};

// Export setters for external modification (used when restoring camera after scene switch)
export const setPitch = (value) => { pitch = value; };
export const setYaw = (value) => { yaw = value; };
