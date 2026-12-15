import * as THREE from 'three';
import { createCarnivalKit } from './carnival-builders.js';
import { getFlavorContent } from '../content-loader.js';
import { markItemEncountered } from '../dialogue.js';
import { rememberDiscovery } from '../adventure-state.js';
import { openStoryModal, closeStoryModal, storyText, storyButton } from '../story-ui.js';

// Eye positions are local to the animated seat, so a swinging bucket stays
// upright while the Zipper's horizon follows the independent capsule hinge.
const views = {
    CARNIVAL_FERRIS:   ['FerrisBucket1', [0, .61, -.14], Math.PI, -.16, 'Gentle'],
    CARNIVAL_ZIPPER:   ['ZipperCapsule1', [.04, -.14, .11], Math.PI, -.12, 'Intense · full flips'],
    CARNIVAL_FURY:     ['FurySeat', [0, .93, 0], Math.PI, -.19, 'Strong swings'],
    CARNIVAL_FREESTYLE:['FreestyleSeat', [0, .92, 0], Math.PI, -.26, 'Fast spin and tilt'],
    CARNIVAL_WIPEOUT:  ['WipeoutSeat', [0, .92, 0], Math.PI, -.19, 'Spin and tilt'],
    CARNIVAL_CAROUSEL: ['CarouselHorse2', [0, 1.22, -.18], -.18, -.32, 'Gentle'],
    CARNIVAL_YOYO:     ['YoYoSeat2', [0, .86, .08], Math.PI - .38, -.25, 'Spinning swings'],
    CARNIVAL_TEACUPS:  ['Teacup1', [0, 1.25, -.44], Math.PI, -.31, 'Spinning cups']
};
const stations = new WeakMap();
let active = null;

function boardingRamp(group, id) {
    const { box, beam, bulb } = createCarnivalKit();
    const rail = new THREE.Group();
    rail.name = group.name + ' entrance';
    rail.position.set(0, 1, id === 'CARNIVAL_FERRIS' ? 7 : 5.25);
    group.add(rail);
    box(rail, [2.5, .22, 2], [0, -.89, 0], 0xb8d9e4);
    for (const x of [-1.15, 1.15]) {
        for (const z of [-1, 1]) beam(rail, [x, -.8, z], [x, .24, z], .05, 0xb8d9e4);
        beam(rail, [x, .24, -1], [x, .24, 1], .055, 0xffd46b);
        bulb(rail, [x, .34, 1], 0);
    }
    return rail;
}

export function installBoarding(ride, id) {
    const entrance = ride.entrance || boardingRamp(ride.group, id);
    const [seat, eye, yaw, pitch, motion] = views[id];
    const mount = new THREE.Object3D();
    mount.name = 'RiderView';
    mount.position.set(...eye);
    mount.rotation.set(pitch, yaw, 0, 'YXZ');
    ride.group.getObjectByName(seat).add(mount);
    const { name, flavorText } = getFlavorContent(id);
    entrance.userData = { isInteractive: true, name, flavorText, rideId: id, interactionRadius: 4 };
    stations.set(entrance, { mount, motion, carnival: ride.group.parent });
    return entrance;
}

export const isRiding = () => active !== null;
export function leaveRide() {
    if (active) closeStoryModal();
}

export function offerRide(item, camera, resetInteraction) {
    const station = stations.get(item);
    if (!station) return false;
    resetInteraction();
    const { name, flavorText } = item.userData;
    const text = flavorText.join('\n\n');
    markItemEncountered(name);
    rememberDiscovery({ id: 'suburban:PLAZA:Carnival:' + name, name, text, map: 'suburban', area: 'Carnival' });
    openStoryModal(name, body => {
        storyText(body, text);
        storyText(body, station.motion + ' · 20 seconds. Drag to look around. Leave at any time.', 'color:#ffdc9d');
        const board = storyButton('Board ride', () => startRide(station, camera, name));
        board.dataset.boardRide = item.userData.rideId;
        body.append(board);
    });
    return true;
}

function startRide(station, camera, name) {
    const position = camera.position.clone(), rotation = camera.rotation.clone();
    openStoryModal(name, (body, close) => {
        const dialog = body.closest('dialog');
        dialog.dataset.riding = '';
        dialog.style.cssText = 'margin:0;inset:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;border:0;padding:0;touch-action:none;overflow:hidden;';
        dialog.querySelector('h2').hidden = true;
        close.style.cssText += ';position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);white-space:nowrap;';
        close.textContent = 'Leave ride';
        const session = active = { ...station, camera, remaining: 20, yaw: 0, pitch: 0 };
        let drag;
        dialog.addEventListener('pointerdown', event => {
            if (event.target === close || !event.isPrimary) return;
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
            dialog.setPointerCapture(event.pointerId);
        });
        dialog.addEventListener('pointermove', event => {
            if (drag?.id !== event.pointerId) return;
            session.yaw -= (event.clientX - drag.x) * .005;
            session.pitch = THREE.MathUtils.clamp(session.pitch - (event.clientY - drag.y) * .005, -1, 1);
            drag.x = event.clientX; drag.y = event.clientY;
        });
        dialog.addEventListener('lostpointercapture', () => { drag = null; });
        dialog.addEventListener('keydown', event => {
            if (event.code === 'Space' || event.code === 'Escape') {
                event.preventDefault();
                leaveRide();
            }
        });
        updateRide(station.carnival, 0);
        return () => {
            active = null;
            camera.position.copy(position);
            camera.rotation.copy(rotation);
        };
    });
}

export function updateRide(carnival, delta) {
    if (!active || active.carnival !== carnival) return;
    active.remaining -= delta;
    if (active.remaining <= 0) return leaveRide();
    const { mount, camera, yaw, pitch } = active;
    mount.updateWorldMatrix(true, false);
    camera.position.setFromMatrixPosition(mount.matrixWorld);
    camera.quaternion.setFromRotationMatrix(mount.matrixWorld);
    camera.rotateY(yaw);
    camera.rotateX(pitch);
}
