import { SUBWAY_POSITIONS, getBusStopArrivalPosition, UNIFIED_MAP_ZONE_OFFSETS, SCENE_CONFIGS } from '../scenes.js';
import { CARNIVAL_CONFIG, FOREST_PATH_WAYPOINTS, MANSION_PATH_WAYPOINTS } from './config.js';
import { POND_TRAILS } from './trail-layout.js';

// World north is +Z. At zero yaw the camera looks toward -Z.
export const mapPoint = ({ x, z }) => ({
    left: Math.max(1, Math.min(99, 50 + Number(x) / 10)),
    top: Math.max(1, Math.min(99, 50 - Number(z) / 10))
});
export function bearing(from, to, yaw) {
    const x = to.x - from.x, z = to.z - from.z;
    return {
        distance: Math.hypot(x, z),
        angle: Math.atan2(x * Math.cos(yaw) - z * Math.sin(yaw), -x * Math.sin(yaw) - z * Math.cos(yaw))
    };
}

const shore = POND_TRAILS.pond.at(-1);
const landmarks = [
    ['CITY_SW', 'Basketball court', { x: -344, z: -385 }],
    ['CITY_SW', 'Community garden', { x: -465, z: -385 }],
    ['CITY_NE', 'Music hall alley', { x: 350, z: 373 }],
    ['CITY_N', 'Rail platform', { x: 120, z: 354 }],
    ['PLAZA', 'Karaoke stage', { x: 0, z: 0 }],
    ['FOREST_SUBURBAN', 'Gazebo', { x: 0, z: UNIFIED_MAP_ZONE_OFFSETS.FOREST_SUBURBAN.z - 26 }],
    ['ZONE_NE', 'Mansion trail', MANSION_PATH_WAYPOINTS[0]],
    ['ZONE_E', 'Carnival', CARNIVAL_CONFIG],
    ['ZONE_SE', 'Forest trail', FOREST_PATH_WAYPOINTS[0]],
    ['POND', 'Pond shore', { x: shore.x, z: shore.z + UNIFIED_MAP_ZONE_OFFSETS.POND.z + SCENE_CONFIGS.POND.FRONT_SHOPS_Z }],
    ['POND', 'Campsite', { x: 50, z: UNIFIED_MAP_ZONE_OFFSETS.POND.z + SCENE_CONFIGS.POND.FRONT_SHOPS_Z - 20 }]
];

export function destinations(map, state, portals = [], signals = []) {
    const visited = new Set(state.visited[map].map(area => area.key));
    const points = [];
    const add = (name, position, kind) => points.push({ name, x: position.x, z: position.z, kind, map });
    if (visited.has(map === 'city' ? 'CITY_SE' : 'ZONE_SW')) add('Subway', SUBWAY_POSITIONS[map], 'Transit');
    for (const {key, label} of state.visited[map]) {
        if (!SCENE_CONFIGS[key]) continue;
        const point = getBusStopArrivalPosition(key);
        add('Bus · ' + label, { x: point.x, z: point.z - 3 }, 'Transit');
    }
    for (const [key, name, point] of landmarks) {
        if (visited.has(key)) add(name, point, 'Landmarks');
    }
    for (const signal of signals) if (state.discoveries.some(entry => entry.id === signal.id)) {
        add(signal.name, signal.position, 'Landmarks');
    }
    const known = new Set(state.businesses.map(entry => entry.name));
    for (const portal of portals) if (known.has(portal.name)) add(portal.name, portal.position, 'Places visited');
    return points;
}
