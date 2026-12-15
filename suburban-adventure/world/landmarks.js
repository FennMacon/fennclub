import {addLandmarkTrim} from './suburban-facades.js';
import { createWoodlandTrail } from './trails.js';
import { createClearingDetails } from './forest-clearing-details.js';
import { sampleTrail } from './trail-layout.js';
import { installBoarding, updateRide } from './ride-session.js';
import { createFerrisWheel } from './ferris-wheel.js';
import { createTeacups } from './teacups.js';
import { createCarnivalMidway } from './carnival-midway.js';
import { CARNIVAL_ADDITIONS, createCarnivalRide } from './carnival-rides.js';
import { createZipper } from './zipper.js';
// world/zone-scene.js - Zone and world creation
import * as THREE from 'three';
import { createWireframeMaterial, createTree } from '../utils.js';
import { getFlavorContent } from '../content-loader.js';
import { createBuildingFacade, createTripleDeckerBuilding } from '../buildings.js';
import { GROUND_LAYERS } from './constants.js';

import { MANSION_CONFIG, MANSION_PATH_WAYPOINTS, CARNIVAL_CONFIG, FOREST_CLEARINGS, FOREST_TRAILS, RIVER_CONFIG } from './config.js';
const createWoodsChair = (mat) => {
    const group = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 1), mat(0x333333));
    seat.position.y = 0.5;
    group.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.08), mat(0x333333));
    back.position.set(0, 0.9, -0.5);
    group.add(back);
    for (const [ax, az] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), mat(0x222222));
        leg.position.set(ax, 0.25, az);
        group.add(leg);
    }
    group.rotation.y = 0.4;
    group.rotation.x = 0.08;
    return group;
};

const createStreetLamp = (mat) => {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4, 8), mat(0x444444));
    pole.position.y = 2;
    group.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 1.2), mat(0x444444));
    arm.position.set(0, 4, 0.6);
    arm.rotation.x = Math.PI / 2;
    group.add(arm);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), mat(0x555555));
    head.position.set(0, 4, 1.2);
    group.add(head);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mat(0x444466, 0.25));
    glow.position.set(0, 4, 1.2);
    group.add(glow);
    group.rotation.y = -0.3;
    return group;
};

const createStoneCircle = (mat, count = 9, circleRadius = 4.5) => {
    const group = new THREE.Group();
    const seed = 0.1; // Fixed seed so circle is deterministic
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + seed;
        const r = circleRadius + ((i * 0.1) % 1 - 0.5) * 0.8;
        const sx = Math.cos(angle) * r;
        const sz = Math.sin(angle) * r;
        const stone = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.35 + (i % 3) * 0.06, 0),
            mat(0x3a3a3a)
        );
        stone.position.set(sx, 0.2, sz);
        stone.rotation.set((i % 5) * 0.1, (i * 0.7) % (Math.PI * 2), (i % 4) * 0.08);
        group.add(stone);
    }
    return group;
};

const createOddPatch = (mat) => {
    const group = new THREE.Group();
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), mat(0x1a1a1a));
    chair.position.y = 0.25;
    group.add(chair);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.06, 16), mat(0x222222));
    base.position.y = 0.03;
    group.add(base);
    group.rotation.y = Math.PI / 2 + 0.1;
    return group;
};

const createEmptyTable = (mat) => {
    const group = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.9), mat(0x4a3728));
    tableTop.position.y = 0.76;
    group.add(tableTop);
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), mat(0x3a2a1a));
    leg1.position.set(-0.55, 0.375, -0.35);
    group.add(leg1);
    const leg2 = leg1.clone();
    leg2.position.set(0.55, 0.375, -0.35);
    group.add(leg2);
    const leg3 = leg1.clone();
    leg3.position.set(-0.55, 0.375, 0.35);
    group.add(leg3);
    const leg4 = leg1.clone();
    leg4.position.set(0.55, 0.375, 0.35);
    group.add(leg4);
    const pulledChair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), mat(0x333333));
    pulledChair.position.set(0, 0.5, -0.7);
    pulledChair.rotation.x = -0.05;
    group.add(pulledChair);
    return group;
};

const createTrafficCone = (mat) => {
    const group = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.35, 0.9, 8), mat(0xFF6600));
    cone.position.y = 0.45;
    group.add(cone);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.15, 8), mat(0xFFFFFF));
    stripe.position.y = 0.3;
    group.add(stripe);
    return group;
};

const createAbandonedCart = (mat) => {
    const group = new THREE.Group();
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), mat(0x666666));
    basket.position.y = 0.5;
    group.add(basket);
    const wheel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), mat(0x333333));
    wheel1.rotation.x = Math.PI / 2;
    wheel1.position.set(-0.4, 0.12, 0.32);
    group.add(wheel1);
    const wheel2 = wheel1.clone();
    wheel2.position.set(0.4, 0.12, 0.32);
    group.add(wheel2);
    const wheel3 = wheel1.clone();
    wheel3.position.set(-0.4, 0.08, -0.32);
    wheel3.rotation.z = 0.15;
    group.add(wheel3);
    const wheel4 = wheel1.clone();
    wheel4.position.set(0.4, 0.12, -0.32);
    group.add(wheel4);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), mat(0x555555));
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0, 0.6, 0.35);
    group.add(handle);
    group.rotation.y = 0.2;
    return group;
};

const createPropByType = (type, mat) => {
    switch (type) {
        case 'chair': return createWoodsChair(mat);
        case 'lamp': return createStreetLamp(mat);
        case 'stoneCircle': return createStoneCircle(mat);
        case 'oddPatch': return createOddPatch(mat);
        case 'emptyTable': return createEmptyTable(mat);
        case 'trafficCone': return createTrafficCone(mat);
        case 'shoppingCart': return createAbandonedCart(mat);
        default: return createWoodsChair(mat);
    }
};

/** Forest clearings in the southeast. Trees excluded via createUnifiedMapTrees. */
export const createForestClearings = (scene) => {
    const group = new THREE.Group();
    group.name = "ForestClearings";
    const mat = (c, o = 1) => createWireframeMaterial(c, o);
    const interactiveItems = [];

    const trailSamples=FOREST_TRAILS.map(points=>sampleTrail(points));
    FOREST_TRAILS.forEach((points,i)=>group.add(createWoodlandTrail(points,{name:'ClearingTrail'+i,width:3.2})));

    for (const c of FOREST_CLEARINGS) {
        const prop = createPropByType(c.type, mat);
        prop.position.set(c.x, 0, c.z);
        const content = getFlavorContent(c.contentId);
        prop.userData.isInteractive = true;
        prop.userData.name = content.name;
        prop.userData.flavorText = content.flavorText;
        group.add(prop);
        interactiveItems.push(prop);
        const setting=createClearingDetails(c,trailSamples);
        group.add(setting.group);interactiveItems.push(setting.observation);
    }

    scene.add(group);
    return { group, interactiveItems };
};

/** Eight animated rides arranged around the open central road, with inspectable entrances. */
export const createCarnival = (scene) => {
    const group = new THREE.Group();
    group.name = "Carnival";
    const { x: cx, z: cz } = CARNIVAL_CONFIG;
    const interactiveItems = [];

    const ferris = createFerrisWheel(cx, cz);
    group.add(ferris.group);
    interactiveItems.push(installBoarding(ferris, "CARNIVAL_FERRIS"));

    const zipper = createZipper(cx + 55, cz + 45);
    zipper.group.rotation.y = Math.PI;
    group.add(zipper.group);
    interactiveItems.push(installBoarding(zipper, "CARNIVAL_ZIPPER"));

    const addedRides = CARNIVAL_ADDITIONS.map(spec => {
        const ride = createCarnivalRide(spec, cx, cz);

        group.add(ride.group);
        interactiveItems.push(installBoarding(ride, spec.contentId));
        return ride;
    });

    const teacups = createTeacups(cx, cz);
    group.add(teacups.group);
    interactiveItems.push(installBoarding(teacups, "CARNIVAL_TEACUPS"));

    const midway = createCarnivalMidway(cx, cz);
    group.add(midway.group);
    interactiveItems.push(...midway.interactiveItems);


    const updateCarnival = (deltaTime = 1 / 60) => {
        ferris.update(deltaTime);
        addedRides.forEach(ride => ride.update(deltaTime));
        teacups.update(deltaTime);
        zipper.update(deltaTime);
        updateRide(group, deltaTime);
    };

    scene.add(group);
    return { group, updateCarnival, interactiveItems };
};

/** Mansion compound in the northeast - wealthy residential corner. */
export const createMansionCompound = (scene) => {
    const group = new THREE.Group();
    group.name = "MansionCompound";

    const { x: centerX, z: centerZ } = MANSION_CONFIG;
    group.position.set(centerX, 0, centerZ);
    group.rotation.y = Math.PI; // Gate and driveway face west toward the center column.
    const zoneX = 0, zoneZ = 0;
    const mat = (c, o = 1) => createWireframeMaterial(c, o);
    const interactiveItems = [];

    // Main mansion (~22 wide, 14 tall, 16 deep) - faces west toward the courtyard
    const mansion = createBuildingFacade(22, 14, 16, 'mansion', '', 0xFFFFFF);
    mansion.position.set(zoneX - 20, 0, zoneZ);
    mansion.rotation.y = Math.PI / 2;
    mansion.name = "MansionHouse";
    addLandmarkTrim(mansion, 'mansion');
    group.add(mansion);
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), mat(0x9a8d73));
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(-12, GROUND_LAYERS.base + .03, 0);
    group.add(walk);
    for (let i = 0; i < 3; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.2, .15 * (i + 1), 5), mat(0xc4b8a8));
        step.position.set(-16.5 - i * 1.2, .075 * (i + 1), 0);
        group.add(step);
    }


    // Small sheltered courtyard and a modest gate, well away from the road.
    const courtyard = new THREE.Mesh(new THREE.CircleGeometry(14, 32), mat(0x716653));
    courtyard.rotation.x = -Math.PI / 2;
    courtyard.position.set(8, GROUND_LAYERS.base + 0.018, 0);
    group.add(courtyard);
    const gateMat = mat(0x6B6560);
    for (const z of [-5, 5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.5, 0.8), gateMat);
        post.position.set(25, 1.75, z);
        group.add(post);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 10), mat(0x8B8680));
        wall.position.set(25, 0.8, z < 0 ? -10 : 10);
        group.add(wall);
    }
    const garage = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 8), mat(0xA09888));
    garage.position.set(-13, 2.5, -20);
    garage.name = "MansionGarage";
    group.add(garage);
    const garageDoor = new THREE.Mesh(new THREE.BoxGeometry(.18,3.5,5), mat(0x594737));
    garageDoor.position.set(-6.9,1.75,-20);group.add(garageDoor);
    const garageRoof = new THREE.Mesh(new THREE.BoxGeometry(13, 1, 9), mat(0x2a2a2a));
    garageRoof.position.set(-13, 5.5, -20);
    group.add(garageRoof);

    const trail=createWoodlandTrail(MANSION_PATH_WAYPOINTS.map(p=>({x:centerX-p.x,z:centerZ-p.z})),{name:'MansionApproach'});
    trail.children[1].name='MansionTrail';
    group.add(trail);

    scene.add(group);
    group.updateMatrixWorld(true);
    const position = group.localToWorld(new THREE.Vector3(-19.7, 2, 0));
    const returnPosition = group.localToWorld(new THREE.Vector3(-14, 2, 0));
    const buildingPortals = [{ style: 'mansion', name: 'Woodland Mansion', zoneKey: 'PLAZA',
        position, returnPosition, returnYaw: Math.PI / 2 }];
    return { group, interactiveItems, buildingPortals };
};

/** River running through the west column (ZONE_NW, ZONE_W, ZONE_SW). Flow lines move right-to-left (+z toward -z). */
export const createRiver = (scene) => {
    const group = new THREE.Group();
    group.name = "River";

    const { x, halfWidth, zMin, zMax } = RIVER_CONFIG;
    const length = zMax - zMin;
    const width = halfWidth * 2;

    const riverGeometry = new THREE.PlaneGeometry(width, length);
    const riverMaterial = new THREE.MeshBasicMaterial({
        color: 0x3a7090,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
    });
    const river = new THREE.Mesh(riverGeometry, riverMaterial);
    river.rotation.x = -Math.PI / 2;
    river.position.set(x, GROUND_LAYERS.base + 0.01, (zMin + zMax) / 2);
    group.add(river);

    // Flow lines - white segments that move right-to-left (like cars on vertical road)
    const flowGroup = new THREE.Group();
    flowGroup.name = "RiverFlowLines";
    const flowLineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    const FLOW_LINE_LENGTH = 8;
    const FLOW_LINE_WIDTH = 0.4;
    const FLOW_SPEED = 0.08;
    const flowLines = [];
    const numLines = 12;
    for (let i = 0; i < numLines; i++) {
        const seg = new THREE.Mesh(
            new THREE.PlaneGeometry(FLOW_LINE_WIDTH, FLOW_LINE_LENGTH),
            flowLineMaterial.clone()
        );
        seg.rotation.x = -Math.PI / 2;
        seg.position.set(x + (Math.random() - 0.5) * (width - 4), GROUND_LAYERS.base + 0.02, zMin + (i / numLines) * length);
        flowGroup.add(seg);
        flowLines.push({ mesh: seg });
    }
    group.add(flowGroup);

    const updateFlow = (deltaTime = 1 / 60) => {
        flowLines.forEach(({ mesh }) => {
            mesh.position.z -= FLOW_SPEED * deltaTime * 60;
            if (mesh.position.z < zMin) mesh.position.z = zMax;
        });
    };

    scene.add(group);
    return { group, flowLines, updateFlow };
};

/** MBTA-style subway entrance - canopy, T sign (Green Line colors), stairs. Use at world (x, z). */
export const createSubwayStop = (x, z) => {
    const subwayGroup = new THREE.Group();
    subwayGroup.name = "SubwayStop";

    // Platform/base
    const platformGeometry = new THREE.BoxGeometry(5, 0.3, 3, 4, 1, 2);
    const platformMaterial = createWireframeMaterial(0x666666);
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = 0.15;
    subwayGroup.add(platform);

    // Canopy roof (Green Line green)
    const roofGeometry = new THREE.BoxGeometry(4.5, 0.15, 2.5, 4, 1, 2);
    const roofMaterial = createWireframeMaterial(0x00843d, 0.95);  // MBTA Green Line
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 3.2;
    subwayGroup.add(roof);

    // Support pillars
    const pillarGeometry = new THREE.BoxGeometry(0.2, 3.2, 0.2, 2, 6, 2);
    const pillarMaterial = createWireframeMaterial(0x555555);
    for (const [px, pz] of [[-1.8, 0.8], [1.8, 0.8], [-1.8, -0.8], [1.8, -0.8]]) {
        const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        pillar.position.set(px, 1.6, pz);
        subwayGroup.add(pillar);
    }

    // A raised four-sided roundel is visible from the road and river approaches.
    const mint = new THREE.MeshBasicMaterial({ color: 0xb3ffe1 });
    const ink = new THREE.MeshBasicMaterial({ color: 0x062222 });
    const green = new THREE.MeshBasicMaterial({ color: 0x00af72 });
    const mast = new THREE.Mesh(new THREE.BoxGeometry(.25, 2.5, .25), green);
    mast.position.y = 4.5;
    subwayGroup.add(mast);
    for (const side of [-1, 1]) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(4.6, .2, .14), green);
        band.position.set(0, 3.2, side * 1.27);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(4.5, .05, .1), mint);
        strip.position.set(0, 3.06, side * 1.26);
        subwayGroup.add(band, strip);
    }
    for (let i = 0; i < 4; i++) {
        const face = new THREE.Group();
        face.name = 'SubwayRoundel';
        face.position.y = 6;
        face.rotation.y = Math.PI * i / 2;
        const rim = new THREE.Mesh(new THREE.CircleGeometry(1.18, 24), green);
        rim.position.z = 1.18;
        const disk = new THREE.Mesh(new THREE.CircleGeometry(1.06, 24), mint);
        disk.position.z = 1.21;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, .32, .07), ink);
        cap.position.set(0, .48, 1.27);
        const stem = new THREE.Mesh(new THREE.BoxGeometry(.34, 1, .07), ink);
        stem.position.set(0, -.18, 1.27);
        face.add(rim, disk, cap, stem);
        subwayGroup.add(face);
    }

    // Stairs going down
    const stepGeometry = new THREE.BoxGeometry(2.5, 0.25, 1.2, 2, 1, 2);
    const stepMaterial = createWireframeMaterial(0x888888);
    for (let i = 0; i < 4; i++) {
        const step = new THREE.Mesh(stepGeometry, stepMaterial);
        step.position.set(-0.5, 0.125 + i * 0.25, -1.2 - i * 0.4);
        subwayGroup.add(step);
    }

    subwayGroup.position.set(x, 0, z);
    return subwayGroup;
};

/** City zone content - triple-decker apartments (CITY_NW) lining the roads */
export const createTripleDeckers = (scene) => {
    const group = new THREE.Group();
    group.name = "TripleDeckers";
    const setback = 18;  // Distance from road center to building
    // Along left connector x=-255 (west side, facing road)
    const road255West = [
        { x: -255 - setback, z: 380 },
        { x: -255 - setback, z: 320 },
        { x: -255 - setback, z: 260 },
        { x: -255 - setback, z: 200 },
        { x: -255 - setback, z: 140 }
    ];
    // Along connector x=-85 (west side, in CITY_NW)
    const road85West = [
        { x: -85 - setback, z: 350 },
        { x: -85 - setback, z: 280 },
        { x: -85 - setback, z: 210 }
    ];
    [...road255West, ...road85West].forEach(({ x, z }) => {
        const building = createTripleDeckerBuilding();  // Random from 5 models
        building.position.set(x, 0, z);
        building.rotation.y = Math.PI / 2;  // Face the road (east)
        group.add(building);
    });
    scene.add(group);
    return { group };
};

/** City zone content - record stores, vintage (CITY_NE) */
export const createRecordStrip = (scene) => {
    const group = new THREE.Group();
    group.name = "RecordStrip";
    const zoneX = 333;
    const zoneZ = 333;
    const stores = [
        { x: zoneX - 80, z: zoneZ - 40 },
        { x: zoneX - 40, z: zoneZ + 30 },
        { x: zoneX, z: zoneZ - 70 },
        { x: zoneX + 50, z: zoneZ + 50 }
    ];
    stores.forEach(({ x, z }, i) => {
        const b = createBuildingFacade(8, 5, 6, 'storefront_urban', '', 0xFFFFFF);
        b.position.set(x, 0, z);
        b.rotation.y = i * 0.2;
        group.add(b);
    });
    scene.add(group);
    return { group };
};

/** City zone content - residential block (CITY_W) - triple deckers along roads */
export const createResidentialBlock = (scene) => {
    const group = new THREE.Group();
    group.name = "ResidentialBlock";
    const setback = 18;
    // Along connector x=-255 (west side)
    const road255 = [
        { x: -255 - setback, z: 100 },
        { x: -255 - setback, z: 50 },
        { x: -255 - setback, z: 0 },
        { x: -255 - setback, z: -50 },
        { x: -255 - setback, z: -100 }
    ];
    // Along connector x=-85 (both sides - west and east)
    const road85West = [
        { x: -85 - setback, z: 80 },
        { x: -85 - setback, z: 0 },
        { x: -85 - setback, z: -80 }
    ];
    const road85East = [
        { x: -85 + setback, z: 60 },
        { x: -85 + setback, z: -60 }
    ];
    [...road255, ...road85West, ...road85East].forEach(({ x, z }) => {
        const b = createTripleDeckerBuilding();  // Random from 5 models
        b.position.set(x, 0, z);
        b.rotation.y = (x < -85) ? Math.PI / 2 : -Math.PI / 2;  // Face the road
        group.add(b);
    });
    scene.add(group);
    return { group };
};

/** City zone content - international food row (CITY_E) */
export const createFoodRow = (scene) => {
    const group = new THREE.Group();
    group.name = "FoodRow";
    const zoneX = 333;
    const zoneZ = 0;
    const positions = [
        { x: zoneX - 100, z: zoneZ - 50 },
        { x: zoneX - 60, z: zoneZ + 40 },
        { x: zoneX - 20, z: zoneZ - 80 },
        { x: zoneX + 30, z: zoneZ + 60 },
        { x: zoneX + 70, z: zoneZ - 30 }
    ];
    positions.forEach(({ x, z }) => {
        const b = createBuildingFacade(7, 4, 5, 'storefront_urban', '', 0xFF6600);
        b.position.set(x, 0, z);
        b.rotation.y = 0.5;
        group.add(b);
    });
    scene.add(group);
    return { group };
};

/** City zone content - urban park (CITY_SW) */
export const createUrbanPark = (scene) => {
    const group = new THREE.Group();
    group.name = "UrbanPark";
    const zoneX = -333;
    const zoneZ = -333;
    const mat = (c, o = 1) => createWireframeMaterial(c, o);
    // Benches
    const benchPositions = [
        { x: zoneX - 80, z: zoneZ - 60 },
        { x: zoneX - 40, z: zoneZ + 40 },
        { x: zoneX + 20, z: zoneZ - 30 },
        { x: zoneX + 60, z: zoneZ + 70 }
    ];
    benchPositions.forEach(({ x, z }) => {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2, 0.4, 0.8), mat(0x8B4513));
        bench.position.set(x, 0.2, z);
        bench.rotation.y = (Math.random() - 0.5) * 0.5;
        group.add(bench);
    });
    // Sparse trees
    const treePositions = [
        { x: zoneX - 60, z: zoneZ - 40 },
        { x: zoneX, z: zoneZ + 50 },
        { x: zoneX + 50, z: zoneZ - 60 }
    ];
    treePositions.forEach(({ x, z }) => {
        const tree = createTree(x, z, 0.5 + Math.random() * 0.3, 'Red Maple');
        group.add(tree);
    });
    scene.add(group);
    return { group };
};

// Perpendicular roads connecting the 3 rows of zones - full corridor (sidewalk | road | sidewalk) matching zone streets
