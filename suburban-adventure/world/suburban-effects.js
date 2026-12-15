import * as THREE from 'three';
import { GROUND_LAYERS } from './constants.js';

// One shared radial falloff for amber pools on pavement and halos around bulbs.
// Basic wireframe materials don't respond to point lights.
function lampGlow() {
    const size = 48, pixels = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
        const r = Math.hypot(i % size - 23.5, Math.floor(i / size) - 23.5) / 24;
        pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1-r) ** 2)], i * 4);
    }
    const map = new THREE.DataTexture(pixels, size, size);
    map.magFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    return map;
}

function createLighting(scene, scenery) {
    const map = lampGlow();
    const glow = new THREE.SpriteMaterial({ map, color: 0xffbc61, transparent: true, depthWrite: false });
    const pool = new THREE.MeshBasicMaterial({ map, color: 0xffaa45, transparent: true, depthWrite: false });
    const plane = new THREE.PlaneGeometry(10, 10);
    const lamps = [], windows = [], bulbs = [];
    scene.traverse(node => {
        if (node.userData.streetLamp) lamps.push(node);
        if (node.userData.windowPane) windows.push({ material: node.material, base: node.material.color.clone(), tinted: node.userData.tintedGlass });
    });
    for (const lamp of lamps) {
        scenery.push(lamp);
        const light = lamp.children.find(child => child.isPointLight);
        bulbs.push(lamp.getObjectByName('StreetBulb').material);
        const halo = new THREE.Sprite(glow);
        halo.position.copy(light.position);
        halo.scale.setScalar(2.6);
        halo.name = "LampHalo";
        const spot = new THREE.Mesh(plane, pool);
        spot.rotation.x = -Math.PI / 2;
        spot.position.set(light.position.x, GROUND_LAYERS.concrete + .025, light.position.z);
        spot.name = "LampPool";
        lamp.remove(light);
        lamp.add(halo, spot);
    }
    const amber = new THREE.Color(0xffc76a);
    let last = -1;
    return night => {
        if (night === last) return;
        for (const bulb of bulbs) bulb.color.setHex(0xffad47).multiplyScalar(.1 + night);
        if (last < 0 || (last > 0) !== (night > 0)) {
            for (const lamp of lamps) {
                lamp.getObjectByName('LampHalo').visible = night > 0;
                lamp.getObjectByName('LampPool').visible = night > 0;
            }
        }
        last = night;
        pool.opacity = .5 * night;
        glow.opacity = .85 * night;
        for (const { material, base, tinted } of windows) {
            // Tinted panes multiply this light by the blue vertex color.
            if (tinted) {
                material.color.setRGB(1 + 10 * night, 1 + 2.2 * night, 1 - .38 * night);
                continue;
            }
            material.color.copy(base).lerp(amber, night * .72).multiplyScalar(1 + night * .45);
        }
    };
}

// Cull stationary scenery only. Traffic, clouds and ride mechanisms keep moving.
function createVisibility(groups) {
    const entries = groups.filter(Boolean).map(group => {
        // Box3 updates descendants only. Include each zone's offset before
        // caching bounds, even when the world hasn't rendered its first frame.
        group.updateWorldMatrix(true, false);
        return { group, bounds: new THREE.Box3().setFromObject(group) };
    }).filter(entry => !entry.bounds.isEmpty());
    let x = Infinity, z = Infinity;
    const nearest = new THREE.Vector3();
    return position => {
        if (Math.hypot(position.x-x, position.z-z) < 3) return;
        x = position.x; z = position.z;
        for (const { group, bounds } of entries) {
            bounds.clampPoint(position, nearest);
            // Generous margin for diagonal views beyond the 115-unit fog plane.
            group.visible = Math.hypot(x-nearest.x, z-nearest.z) < 230;
        }
    };
}

function createShower(scene) {
    const count = 640;
    const geometry = new THREE.BufferGeometry();
    const vertices = new THREE.BufferAttribute(new Float32Array(count * 6), 3);
    vertices.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', vertices);
    const drops = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
        color: 0xd7eaff, transparent: true, depthWrite: false
    }));
    drops.name = 'PassingShower';
    drops.frustumCulled = false;
    drops.visible = false;
    scene.add(drops);
    const wrap = value => value - Math.floor(value / 36) * 36 - 18;
    return (position, rain, seconds, low) => {
        // Karaoke is an open room built directly into the exterior.
        const sheltered = Math.abs(position.x) < 10 && position.z < -1 && position.z > -16;
        drops.visible = !sheltered && rain > .01;
        if (!drops.visible) return;
        drops.material.opacity = .34 * rain;
        const active = low ? count / 2 : count;
        geometry.setDrawRange(0, active * 2);
        for (let i = 0; i < active; i++) {
            const x = position.x + wrap(i * 13.739 + seconds * 1.3 - position.x);
            const z = position.z + wrap(i * 7.913 - position.z);
            const y = (i * 1.719 - seconds * 11) / 13;
            const height = (y - Math.floor(y)) * 13 + Math.max(0, position.y - 4);
            vertices.setXYZ(i * 2, x, height, z);
            vertices.setXYZ(i * 2 + 1, x - .045, height + .38, z);
        }
        vertices.needsUpdate = true;
    };
}

export function createSuburbanEffects(scene, scenery) {
    const lights = createLighting(scene, scenery);
    const visibility = createVisibility(scenery);
    const shower = createShower(scene);
    return (camera, atmosphere, seconds, low) => {
        visibility(camera.position);
        lights(1 - atmosphere.daylight);
        shower(camera.position, atmosphere.rain, seconds, low);
    };
}
