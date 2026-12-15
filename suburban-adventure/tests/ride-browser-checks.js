import { isRiding } from '../world/ride-session.js';
import { closeStoryModal } from '../story-ui.js';
import { getAdventureState } from '../adventure-state.js';

export async function runRideChecks({ game, THREE, check, assert, npcs }) {
    await check('all eight rides follow moving seats and restore the entrance view on exit', () => {
        const { camera, streetElements } = game.getRuntimeState();
        const gates = streetElements.interactiveItems.filter(item => item.userData.rideId);
        assert(gates.length === 8, 'Missing boarding gates');
        const position = camera.position.clone(), rotation = camera.rotation.clone();
        try {
            for (const [index, gate] of gates.entries()) {
                const point = gate.getWorldPosition(new THREE.Vector3());
                camera.position.copy(point).setY(2);
                camera.position.z += 1;
                camera.rotation.set(0, 0, 0, 'YXZ');
                const start = camera.position.clone();
                game.handleActionInput();
                const board = document.querySelector('dialog[open] [data-board-ride]');
                assert(board?.dataset.boardRide === gate.userData.rideId, gate.name + ' boarding prompt');
                board.click();
                assert(isRiding() && !game.teleportToArea(5), 'Ride must block teleports');
                const first = camera.position.clone(), checkpoint = JSON.stringify(getAdventureState().checkpoint);
                // Sample a short arc, since the pendulum can be at a turning point.
                let displacement = 0;
                for (let step = 0; step < 4; step++) {
                    streetElements.carnivalUpdate(.1);
                    displacement = Math.max(displacement, camera.position.distanceTo(first));
                }
                const mount = gate.parent.getObjectByName('RiderView');
                assert(displacement > .001, gate.name + ' stationary view');
                assert(camera.position.distanceTo(mount.getWorldPosition(new THREE.Vector3())) < 1e-6, gate.name + ' detached camera');
                window.dispatchEvent(new Event('pagehide'));
                assert(JSON.stringify(getAdventureState().checkpoint) === checkpoint, 'Midride position saved');
                const dialog = document.querySelector('dialog[data-riding]');
                if (!index) streetElements.carnivalUpdate(20);
                else if (index === 1) dialog.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
                else dialog.querySelector('button').click();
                assert(!isRiding() && !dialog.open && start.equals(camera.position) && camera.quaternion.w === 1, gate.name + ' exit');
            }
        } finally {
            closeStoryModal();
            npcs.resetNPCInteraction();
            camera.position.copy(position);
            camera.rotation.copy(rotation);
        }
    });
}
