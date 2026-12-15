import {createGrohos, createJuniper, createMillArchive, createStudio, createFactory} from './plaza-rooms.js';
import {createParish, createCouncil, createParlor, createWard} from './neighborhood-rooms.js';
import { createMansionInterior } from './mansion-interior.js';
import { INTERIOR_TARGET_SIZE } from './shared.js';
import { createCumbysInterior } from './cumbys-interior.js';
import { createShopInterior } from './shop-interior.js';
import { createChurchInterior } from './church-interior.js';
import { createTownHallInterior } from './town-hall-interior.js';
import { createHouseInterior } from './house-interior.js';
import { createHospitalInterior } from './hospital-interior.js';
import { createModernInterior } from './modern-interior.js';
import { createBrickInterior } from './brick-interior.js';
import { createIndustrialInterior } from './industrial-interior.js';
import { createGraveyardInterior } from './graveyard-interior.js';
export { createCumbysInterior, createShopInterior, createChurchInterior, createTownHallInterior, createHouseInterior, createHospitalInterior, createModernInterior, createBrickInterior, createIndustrialInterior, createGraveyardInterior };
// Interior registry: map scene key → { create(scene), dimensions }
export const INTERIOR_REGISTRY = {
    MANSION_INTERIOR: { create: createMansionInterior, dimensions: { width: 48, depth: 48 } },
    CUMBYS_INTERIOR: {
        create: (scene) => createCumbysInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    GROHOS_INTERIOR: {
        createSuburban: createGrohos,
        create: (scene) => createShopInterior(scene, 'pizza', 'Grohos Pizza', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    CLOTHING_STORE_INTERIOR: {
        create: (scene) => createShopInterior(scene, 'clothing', 'Clothing Store', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    DRYCLEANER_INTERIOR: {
        create: (scene) => createShopInterior(scene, 'drycleaner', 'Dry Cleaners', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    DUNKIN_INTERIOR: {
        create: (scene) => createShopInterior(scene, 'coffee', 'Donut Galaxy', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    FLOWER_SHOP_INTERIOR: {
        create: (scene) => createShopInterior(scene, 'flowers', 'Flower Shop', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    CHURCH_INTERIOR: {
        createSuburban: createParish,
        create: (scene) => createChurchInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    TOWNHALL_INTERIOR: {
        createSuburban: createCouncil,
        create: (scene) => createTownHallInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    HOUSE_INTERIOR: {
        createSuburban: createParlor,
        create: (scene) => createHouseInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    HOSPITAL_INTERIOR: {
        createSuburban: createWard,
        create: (scene) => createHospitalInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    MODERN_INTERIOR: {
        createSuburban: createStudio,
        create: (scene) => createModernInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    BRICK_INTERIOR: {
        createSuburban: createMillArchive,
        create: (scene) => createBrickInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    SHOP_INTERIOR: {
        createSuburban: createJuniper,
        create: (scene) => createShopInterior(scene, 'shop', 'Shop', INTERIOR_TARGET_SIZE, INTERIOR_TARGET_SIZE),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    INDUSTRIAL_INTERIOR: {
        createSuburban: createFactory,
        create: (scene) => createIndustrialInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    },
    GRAVEYARD_INTERIOR: {
        create: (scene) => createGraveyardInterior(scene),
        dimensions: { width: INTERIOR_TARGET_SIZE, depth: INTERIOR_TARGET_SIZE }
    }
};
