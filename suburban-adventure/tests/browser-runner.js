const output = document.getElementById('results');
const mobile = new URLSearchParams(location.search).has('mobile');
if (mobile) {
    Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });
    const original = window.matchMedia.bind(window);
    window.matchMedia = query => query === '(any-pointer: coarse)' ? { matches: true } : original(query);
}
const errors = [];
window.addEventListener('error', event => errors.push(event.message));
window.addEventListener('unhandledrejection', event => errors.push(String(event.reason)));
const saved = Object.fromEntries(Object.entries(localStorage));
const lines = [];
let game;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const check = async (name, run) => {
    try { await run(); lines.push(`PASS ${name}`); }
    catch (error) { lines.push(`FAIL ${name}: ${error.message}`); }
    output.textContent = lines.join('\n');
};
try {
    // Test fixtures stay on the test page's origin and are restored afterward.
    localStorage.setItem('suburbanAdventureScene', 'PLAZA');
    localStorage.setItem('suburbanAdventureMap', 'suburban');
    for (const key of ['busStopCameraPosition', 'interiorCameraPosition', 'buildingPortalPosition']) localStorage.removeItem(key);
    game = await import('../main.js');
    document.getElementById('startup')?.remove();
    const THREE = await import('three');
    const controls = await import('../controls.js');
    const phone = await import('../phone-ui.js');
    const mobileControls = await import('../mobile-controls.js');
    const dialogue = await import('../dialogue.js');
    const npcs = await import('../npcs.js');
    const scenes = await import('../scenes.js');
    const buildings = await import('../buildings.js');
    const renderer = await import('../renderer.js');
    const canvas = renderer.getRenderer().domElement;
    await (await import('./weather-browser-checks.js')).runWeatherChecks({game,check,assert,renderer});
    await check('suburban outer columns, roads and subway move together', async () => {
        const { scene, streetElements } = game.getRuntimeState();
        const { CARNIVAL_CONFIG, MANSION_CONFIG, FOREST_CLEARINGS, RIVER_CONFIG } = await import('../world/config.js');
        const { getHorizontalBounds } = await import('../roads.js');
        scene.updateMatrixWorld(true);
        const ferris = scene.getObjectByName('FerrisWheel').getWorldPosition(new THREE.Vector3());
        assert(Math.abs(ferris.x - (CARNIVAL_CONFIG.x - 25)) < 1e-9 && ferris.x > 0, 'Carnival east');
        const mansion = scene.getObjectByName('MansionCompound');
        assert(mansion.position.x === MANSION_CONFIG.x && Math.abs(mansion.rotation.y - Math.PI) < 1e-9, 'Mansion east, entrance inward');
        assert(mansion.getObjectByName('MansionTrail').geometry.attributes.position.count > 200, 'Continuous winding approach is built');
        const house = mansion.getObjectByName('MansionHouse');
        const normal = new THREE.Vector3(0, 0, 1).transformDirection(house.matrixWorld);
        assert(normal.x < -.99, 'Mansion facade faces courtyard to west');
        assert(house.getObjectByName('MansionRoof'), 'Roof closes the mansion');
        const footprint = new THREE.Box3().setFromObject(house);
        assert(footprint.min.x > MANSION_CONFIG.x - MANSION_CONFIG.width / 2 && footprint.max.x < MANSION_CONFIG.x + MANSION_CONFIG.width / 2, 'House inside tree clearing');
        const garage = mansion.getObjectByName('MansionGarage').getWorldPosition(new THREE.Vector3());
        assert(Math.abs(garage.x - MANSION_CONFIG.x) < MANSION_CONFIG.width / 2 && Math.abs(garage.z - MANSION_CONFIG.z) < MANSION_CONFIG.depth / 2, 'Garage inside grounds');
        const river = scene.getObjectByName('River').children.find(object => object.isMesh);
        assert(river.getWorldPosition(new THREE.Vector3()).x === RIVER_CONFIG.x && RIVER_CONFIG.x < 0, 'River west');
        const clearing = scene.getObjectByName('ForestClearings');
        for (const prop of clearing.children.filter(object => object.userData.isInteractive))
            assert(FOREST_CLEARINGS.some(config => Math.abs(config.x - prop.getWorldPosition(new THREE.Vector3()).x) < 1e-9), 'Clearing moved');
        const subway = scene.getObjectByName('SubwayStop').getWorldPosition(new THREE.Vector3());
        assert(subway.x === -290 && subway.z === -333, 'Subway southwest');
        const bounds=getHorizontalBounds('suburban');
        const network=scene.getObjectByName('SuburbanRoadNetwork');
        assert(network&&!scene.getObjectByName('ConnectorRoads'),'One shared suburban road network');
        const horizontal=network.userData.surfacePlan.roads.filter(r=>r.axis==='x');
        assert(horizontal.length===3&&horizontal.every(r=>r.min===bounds.xMin&&r.max===bounds.xMax),'Suburban road limits preserved');
        assert(streetElements.nearSidewalk.children.length===0&&streetElements.roadLines.children.length===0,'Legacy suburban pavement disabled');
        assert(streetElements.cars.filter(car => car.userData.roadType === 'horizontal').every(car => car.userData.bounds.xMin === bounds.xMin && car.userData.bounds.xMax === bounds.xMax), 'Traffic bounds moved');
        for(const car of streetElements.cars) {
            const expected=car.userData.direction==='right'?3:-3;
            if(car.userData.roadType==='vertical')assert(Math.abs(car.position.x-car.userData.connectorX-expected)<1e-8,'Connector car must stay in its right-hand lane');
            else assert(car.position.z===expected,'East/west traffic must stay in separate right-hand lanes');
        }
        for(const bus of streetElements.buses) {
            assert(bus.userData.direction==='left'&&bus.position.z<0,'Storefront bus must travel east beside its stop');
            assert(new THREE.Vector3(-1,0,0).applyQuaternion(bus.quaternion).x>.99,'Bus nose must face its movement');
        }
    });
    await check('suburban tree canopies and park trees leave every sidewalk clear', async () => {
        const { scene, streetElements } = game.getRuntimeState();
        const { treeCanopyHalfWidth } = await import('../world/tree-clearance.js');
        const { createTree } = await import('../utils.js');
        const { disposeObjectResources } = await import('../world/resource-lifecycle.js');
        const pavement = scene.getObjectByName('SuburbanRoadNetwork').userData.surfacePlan.rectangles;
        const clearsPavement = (left, right, front, back) => pavement.every(r =>
            right + .74 < r.left || left - .74 > r.right || back + .74 < r.front || front - .74 > r.back);
        const registry = streetElements.unifiedMapTrees.registry;
        assert(registry.length > 1000, 'Woodland remains populated');
        for (const tree of registry) {
            const reach = treeCanopyHalfWidth(tree.species, tree.scale);
            assert(clearsPavement(tree.x - reach, tree.x + reach, tree.z - reach, tree.z + reach), 'Streamed canopy overlaps pavement');
        }
        // Check actual geometry at random extremes, so mesh changes cannot silently outgrow the placement envelope.
        const random = Math.random;
        try {
            for (const species of new Set(registry.map(tree => tree.species))) for (const scale of [.6, 1]) for (const value of [0, .5, .999999]) {
                Math.random = () => value;
                const tree = createTree(0, 0, scale, species);
                const box = new THREE.Box3().setFromObject(tree), reach = treeCanopyHalfWidth(species, scale) + .00001;
                assert(Math.max(Math.abs(box.min.x), Math.abs(box.max.x), Math.abs(box.min.z), Math.abs(box.max.z)) <= reach, `${species} canopy outgrew placement envelope`);
                disposeObjectResources(tree);
            }
        } finally { Math.random = random; }
        let parkTrees = 0;
        scene.updateMatrixWorld(true);
        scene.traverse(tree => {
            if (tree.name !== 'ParkTree') return;
            parkTrees++;
            const box = new THREE.Box3().setFromObject(tree);
            assert(clearsPavement(box.min.x, box.max.x, box.min.z, box.max.z), 'Curated park tree overlaps sidewalk');
        });
        assert(parkTrees > 40, 'Curated park trees checked in world coordinates');
    });
    await check('suburban sky, clock, fog and cloud layers stay synchronized across the map', async () => {
        const { scene, streetElements, camera } = game.getRuntimeState();
        const { updateNightSky } = await import('../nightsky.js');
        const { updateSkybox } = await import('../skybox.js');
        const { updateZoneFog } = await import('../fog.js');
        const savedPosition = camera.position.clone(), savedPhase = scene.userData.dayProgress;
        const sky = scene.userData.nightSky, dome = scene.getObjectByName('SuburbanSky');
        assert(dome && !dome.material.depthWrite, 'World-space horizon dome');
        try {
            for (const phase of [0, .25, .5, .75, .999999]) {
                let relativeSun;
                for (const position of [[-333,333],[0,0],[333,-333]]) {
                    camera.position.set(position[0],2.5,position[1]);
                    updateZoneFog(scene,camera,streetElements,false,phase);
                    updateSkybox(scene);updateNightSky(scene,1,phase,camera);
                    const relative=sky.sun.position.clone().sub(camera.position);
                    if(relativeSun)assert(relative.distanceTo(relativeSun)<1e-8,'Sun direction must not depend on map section');
                    relativeSun=relative;
                    assert(dome.position.distanceTo(camera.position)<1e-8,'Sky follows player');
                    assert(dome.material.uniforms.horizon.value.equals(scene.fog.color),'Fog matches horizon');
                    assert(scene.fog.far<=115&&scene.fog.near>=10,'Readable close range and hidden draw distance');
                    assert(sky.sun.visible===(scene.userData.atmosphere.sunOpacity>.001),'Sun follows daylight');
                    assert(Math.abs(scene.userData.daylight.directional.intensity-(.2+scene.userData.atmosphere.daylight*.6))<1e-8,'Lighting follows the same clock');
                }
            }
            const clouds=streetElements.pondElements.clouds;
            assert(clouds.length===80,'Cloud draw calls reduced');
            for(const cloud of clouds)for(const particle of cloud.children) {
                assert(particle.material.transparent&&!particle.material.depthWrite,'Transparent clouds must not block depth');
                assert(cloud.renderOrder===0&&sky.moonGlow.renderOrder===0&&sky.moon.renderOrder===0,'Neutral groups keep sky meshes in one sort layer');
                assert(particle.renderOrder>sky.sun.renderOrder&&particle.renderOrder>sky.moonGlow.children[0].renderOrder,'Clouds draw over celestial layer');
            }
            for(const root of [sky.sun,sky.moon,sky.moonGlow]) root.traverse(object=>{
                if(object.material)assert(object.material.transparent&&!object.material.depthWrite,'Celestial fades leave depth intact');
            });
        } finally {
            camera.position.copy(savedPosition);updateZoneFog(scene,camera,streetElements,false,savedPhase);updateSkybox(scene);updateNightSky(scene,1,savedPhase,camera);
        }
    });
    await check('glowing doors render nearby and disappear completely past the fog distance', () => {
        const { scene } = game.getRuntimeState();
        let buildingShaders = 0;
        scene.traverse(object => {
            const material = object.material;
            if (!material?.isShaderMaterial || !material.uniforms.baseColor) return;
            buildingShaders++;
            assert(material.fog && material.uniforms.fogColor && material.fragmentShader.includes('<fog_fragment>'), 'Door/wall shader bypasses fog');
        });
        assert(buildingShaders > 20, 'Actual suburban doors and custom walls checked');
        const gpu = renderer.getRenderer(), target = new THREE.WebGLRenderTarget(64,64);
        const previousTarget = gpu.getRenderTarget(), clearColor = gpu.getClearColor(new THREE.Color()), clearAlpha = gpu.getClearAlpha();
        const fixture = new THREE.Scene(); fixture.fog = new THREE.Fog(0x000000,10,20);
        const material = buildings.createGlowingWireframeMaterial(0xff3300,1,.4);
        const door = new THREE.Mesh(new THREE.BoxGeometry(2,3,.2,2,3,1),material);door.position.y=1.5;fixture.add(door);
        const camera = new THREE.PerspectiveCamera(50,1,.1,200), pixels = new Uint8Array(64*64*4);
        const coloredPixels = distance => {
            camera.position.set(0,1.5,distance);camera.lookAt(0,1.5,0);
            gpu.render(fixture,camera);gpu.readRenderTargetPixels(target,0,0,64,64,pixels);
            let count=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]>8||pixels[i+1]>8||pixels[i+2]>8)count++;return count;
        };
        try {
            gpu.setRenderTarget(target);gpu.setClearColor(0x000000,1);
            assert(coloredPixels(5)>20,'Door must remain visible nearby');
            assert(coloredPixels(40)===0,'Door must blend fully into the fog beyond its far distance');
        } finally {
            gpu.setRenderTarget(previousTarget);gpu.setClearColor(clearColor,clearAlpha);
            target.dispose();door.geometry.dispose();material.dispose();
        }
    });
    await check('pond paths clear campsite furniture and trees; neighbors match the shore and fire', async () => {
        const {scene,streetElements}=game.getRuntimeState(),pond=streetElements.pondElements;
        const {POND_TRAILS,sampleTrail,nearTrail}=await import('../world/trail-layout.js');
        const {treeCanopyHalfWidth}=await import('../world/tree-clearance.js');
        const {GROUND_LAYERS}=await import('../world/constants.js');
        scene.updateMatrixWorld(true);
        const origin=pond.leftPath.parent.getWorldPosition(new THREE.Vector3());
        const campPath=sampleTrail(POND_TRAILS.campsite).map(p=>({x:p.x+origin.x,z:p.z+origin.z}));
        for(const object of [pond.tent1,pond.tent2,pond.picnicTable,pond.picnicTable2,...pond.logBenches,...pond.stumps]) {
            const box=new THREE.Box3().setFromObject(object);
            for(const p of campPath)assert(Math.hypot(Math.max(box.min.x-p.x,0,p.x-box.max.x),Math.max(box.min.z-p.z,0,p.z-box.max.z))>.8,'Campsite furniture blocks the walking route');
        }
        for(const tent of [pond.tent1,pond.tent2])assert(Math.abs(new THREE.Box3().setFromObject(tent).min.y-GROUND_LAYERS.base)<.0001,'Tent rests on ground');
        const paths=Object.values(POND_TRAILS).map(points=>sampleTrail(points).map(p=>({x:p.x+origin.x,z:p.z+origin.z})));
        for(const tree of streetElements.unifiedMapTrees.registry)assert(!paths.some(samples=>nearTrail(tree.x,tree.z,samples,treeCanopyHalfWidth(tree.species,tree.scale)+3.49)),'Tree canopy blocks pond trail');
        const water=pond.pond.getWorldPosition(new THREE.Vector3());
        assert(water.x===0&&water.z===-233,'Pond and steam center retained');
        assert(pond.pond.children.filter(child=>child.userData.isMist).length===30,'All original mist particles retained');
        assert(pond.pond.getObjectByName('PondSurface')&&pond.pond.getObjectByName('PondBank'),'Continuous water and readable shore');
        const fire=pond.campfire.getWorldPosition(new THREE.Vector3());
        for(const name of ['Maya','Jake']) {
            const npc=streetElements.npcs.find(npc=>npc.userData.name===name&&npc.userData.zoneKey==='POND');
            assert(npc&&npc.getWorldPosition(new THREE.Vector3()).distanceTo(fire)<8,`${name} stands by fire`);
        }
        for(const name of ['Alex','Sam']) {
            const npc=streetElements.npcs.find(npc=>npc.userData.name===name&&npc.userData.zoneKey==='POND');
            assert(npc&&npc.getWorldPosition(new THREE.Vector3()).distanceTo(water)<32,`${name} stands by pond`);
        }
    });
    await check('woodland settings and smooth pond trails are connected and discoverable', () => {
        const { scene,streetElements }=game.getRuntimeState();
        const clearings=scene.getObjectByName('ForestClearings');
        assert(clearings.children.filter(o=>o.name.startsWith('ClearingSetting:')).length===7,'Seven developed woodland settings');
        const observations=streetElements.interactiveItems.filter(o=>o.parent?.name.startsWith('ClearingSetting:'));
        assert(observations.length===7 && observations.every(o=>o.userData.flavorText&&!o.userData.name.includes('Unknown')),'New observations have authored content');
        for(const name of ['PondApproachTrail','CampsiteTrail','PondShoreTrail','ClearingTrail0','ClearingTrail1']) {
            const trail=scene.getObjectByName(name);
            assert(trail&&trail.children[1].geometry.attributes.position.count>100,'Smooth trail '+name);
        }
    });
    await check('clearings use forest ground and pond water is solid with steam retained', () => {
        const {scene,streetElements}=game.getRuntimeState();
        const settings=scene.getObjectByName('ForestClearings').children.filter(o=>o.name.startsWith('ClearingSetting:'));
        assert(settings.every(setting=>!setting.children.some(o=>o.geometry?.type==='ShapeGeometry')),'Clearing ground patches remain');
        const pond=streetElements.pond;
        const surface=pond.getObjectByName('PondSurface');
        assert(surface&&!surface.material.wireframe&&surface.material.color.getHex()===0x1a3a52,'Solid unified water surface');
        assert(pond.children.filter(o=>o.userData.isMist).length===30,'Pond steam changed');
    });
    await check('number keys teleport across areas, respect editing and modals, and leave interiors', async () => {
        const press=(number,extra={})=>document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit'+number,key:String(number),bubbles:true,...extra}));
        for(let number=1;number<=9;number++) {
            press(number);const pos=scenes.getAreaTestPosition(number,'suburban');
            assert(game.getRuntimeState().camera.position.distanceTo(new THREE.Vector3(pos.x,2,pos.z))<1e-8,'Area '+number);
        }
        const before=game.getRuntimeState().camera.position.clone();
        press(1,{ctrlKey:true});press(1,{repeat:true});
        assert(game.getRuntimeState().camera.position.equals(before),'Modified/repeated shortcut moved camera');
        const input=document.createElement('input');document.body.append(input);input.focus();press(1);
        assert(game.getRuntimeState().camera.position.equals(before),'Typing caused teleport');input.remove();
        phone.togglePhone();press(1);
        assert(game.getRuntimeState().camera.position.equals(before),'Phone allowed teleport');phone.togglePhone();
        dialogue.startConversation('Maya','PLAZA');press(1);
        assert(game.getRuntimeState().camera.position.equals(before),'Conversation allowed teleport');dialogue.endConversation();
        game.switchScene('MANSION_INTERIOR');await frame();press(6);await frame();
        assert(game.getRuntimeState().sceneKey==='PLAZA'&&game.getRuntimeState().camera.position.distanceTo(new THREE.Vector3(333,2,0))<1e-8,'Interior shortcut exit');
        document.dispatchEvent(new KeyboardEvent('keydown',{code:'Numpad5',key:'5',bubbles:true}));
        assert(game.getRuntimeState().camera.position.distanceTo(new THREE.Vector3(0,2,0))<1e-8,'Numpad shortcut');
        assert(renderer.getRenderer().domElement===canvas,'Teleport replaced renderer');
    });
    await check('carnival builds eight rides and food/game alleys; animation stays finite', async () => {
        const { createCarnival } = await import('../world/landmarks.js');
        const { CARNIVAL_ADDITIONS } = await import('../world/carnival-motion.js');
        const carnival = createCarnival(new THREE.Scene());
        assert(carnival.interactiveItems.length === 19, 'Expected eleven booths and eight entrances');
        for (const spec of CARNIVAL_ADDITIONS) {
            assert(carnival.group.getObjectByName(spec.name), spec.name);
            assert(carnival.interactiveItems.some(sign => sign.name === spec.name + ' entrance' && sign.userData.flavorText), 'Missing discovery');
        }
        const zipper = carnival.group.getObjectByName('Zipper');
        assert(Math.abs(zipper.rotation.y - Math.PI) < 1e-9, 'Zipper must face road');
        const teacups = carnival.group.getObjectByName('TeacupRide');
        const rotor = teacups.getObjectByName('TeacupTurntable');
        assert(rotor.children.filter(child => /^Teacup[1-6]$/.test(child.name)).length === 6, 'Six independent cups');
        assert(carnival.group.getObjectByName('FOOD ALLEY') && carnival.group.getObjectByName('GAME ALLEY'), 'Separate alleys');
        const { MIDWAY_STALLS } = await import('../world/carnival-midway-layout.js');
        carnival.group.updateMatrixWorld(true);
        for (const spec of MIDWAY_STALLS) {
            const counter = carnival.group.getObjectByName(spec.label + ' counter');
            const position = counter.getWorldPosition(new THREE.Vector3());
            const visitor = position.clone().add(new THREE.Vector3(Math.sin(spec.rotation), 0, 0));
            visitor.y = 2;
            assert(visitor.distanceTo(position) < 2.5, 'Counter approachable from aisle');
        }

        for (let i = 0; i < 600; i++) carnival.updateCarnival(1 / 60);
        assert(teacups.rotation.y === 0 && rotor.rotation.y !== 0, 'Only teacup turntable rotates');
        assert(carnival.interactiveItems.every(item => item.userData.flavorText), 'Discoveries have text');
        carnival.group.updateMatrixWorld(true);
        const q = new THREE.Quaternion(), world = new THREE.Vector3();
        const ferris = carnival.group.getObjectByName('FerrisWheel');
        const ferrisRotor = ferris.getObjectByName('FerrisRotor');
        const gondolas = ferrisRotor.children.filter(child => /^FerrisGondola[0-9]+$/.test(child.name));
        assert(gondolas.length === 16, 'Sixteen evenly spaced rim pivots');
        for (const pivot of gondolas) {
            assert(Math.abs(pivot.position.length() - 12) < 1e-9, 'Hinge sits on rim');
            assert(Math.abs(pivot.getWorldQuaternion(q).x) < 1e-8, 'Cart remains upright');
            const bucket = pivot.children.find(child => /^FerrisBucket/.test(child.name));
            const delta = bucket.getWorldPosition(world).sub(pivot.getWorldPosition(new THREE.Vector3()));
            assert(Math.abs(delta.y + 1.55) < 1e-8 && Math.abs(delta.z) < 1e-8, 'Bucket hangs beneath actual hinge');
        }
        for (const [rideName, prefix, facing, direction] of [['Carousel', 'CarouselHorse', -1, 1], ['Yo-Yo', 'YoYoSeat', 1, -1]]) {
            const ride = carnival.group.getObjectByName(rideName);
            const center = ride.getWorldPosition(new THREE.Vector3());
            ride.traverse(object => {
                if (!object.name.startsWith(prefix)) return;
                const radial = object.getWorldPosition(new THREE.Vector3()).sub(center);
                const tangent = new THREE.Vector3(radial.z * direction, 0, -radial.x * direction).normalize();
                const forward = new THREE.Vector3(0, 0, facing).applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
                assert(forward.dot(tangent) > 0.99, rideName + ' riders face travel');
            });
        }
        const carousel = carnival.group.getObjectByName('Carousel');
        const chariot = carousel.getObjectByName('CarouselChariot');
        assert(chariot, 'Chariot has its own station');
        carousel.traverse(object => {
            if (object.name.startsWith('CarouselHorse'))
                assert(Math.hypot(object.position.x - chariot.position.x, object.position.z - chariot.position.z) > 1.4, 'Chariot clears horse stations');
        });
        for (let i = 1; i <= 6; i++) {
            const handle = teacups.getObjectByName('TeacupHandle' + i).children[0];
            const angle = handle.rotation.z;
            assert(Math.cos(angle) < 0 && Math.cos(angle + Math.PI * 1.6) < 0, 'Both handle tips face bowl');
        }
        for (const name of ['Pharaoh’s Fury', 'Carousel']) assert(Math.abs(carnival.group.getObjectByName(name).rotation.y - Math.PI) < 1e-9, 'Entrance faces road');
        carnival.group.traverse(object => {
            const materials = object.material ? (Array.isArray(object.material) ? object.material : [object.material]) : [];
            assert(materials.every(material => !material.map), 'No printed ride or booth signs');
        });

        carnival.group.traverse(object => assert([...object.position.toArray(), ...object.quaternion.toArray()].every(Number.isFinite), object.name));
        const geometries = new Set(), materials = new Set();
        carnival.group.traverse(object => { if (object.geometry) geometries.add(object.geometry); if (object.material) materials.add(object.material); });
        geometries.forEach(geometry => geometry.dispose());
        materials.forEach(material => { material.map?.dispose(); material.dispose(); });
    });
    await check('movement matches at 30, 60, 120 and 240 FPS', () => {
        const distances = [];
        controls.resetControls(); controls.setYaw(0); controls.keyboard.w = true;
        for (const fps of [30, 60, 120, 240]) {
            const camera = new THREE.PerspectiveCamera(); camera.position.set(0, 2, 0);
            for (let i = 0; i < fps; i++) controls.updateCameraPositionDesktop(camera, null, null, 1 / fps);
            distances.push(camera.position.length());
        }
        assert(Math.max(...distances) - Math.min(...distances) < 1e-8, distances.join(','));
        controls.resetControls();
    });
    await check('diagonal movement has the same speed', () => {
        const camera = new THREE.PerspectiveCamera(); camera.position.set(0, 2, 0);
        controls.keyboard.w = controls.keyboard.d = true;
        controls.updateCameraPositionDesktop(camera, null, null, 1);
        assert(Math.abs(Math.hypot(camera.position.x, camera.position.z) - 12) < 1e-8, 'diagonal speed');
        controls.resetControls();
    });
    await check('physical keys and drag-look work with or without touch hardware', () => {
        const view = new THREE.PerspectiveCamera();
        view.position.set(0,2,0);
        controls.setYaw(0); controls.resetControls();
        document.dispatchEvent(new KeyboardEvent('keydown', {key:'w',bubbles:true}));
        controls.updateCameraPosition(view,null,null,1/60);
        controls.resetControls();
        assert(view.position.z < -.19, 'Physical movement ignored');
        canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,buttons:1}));
        document.dispatchEvent(new MouseEvent('mousemove',{buttons:1,movementX:50}));
        document.dispatchEvent(new MouseEvent('mouseup',{button:0}));
        assert(controls.yaw < 0,'Physical mouse ignored');
        controls.setYaw(0);
    });
    await check('window blur clears held keys', () => {
        controls.keyboard.w = controls.keyboard.shift = true;
        window.dispatchEvent(new Event('blur'));
        assert(!controls.keyboard.w && !controls.keyboard.shift, 'keys stuck');
    });
    await check('F opens only the phone, and modal blocks movement', () => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', code: 'KeyF', bubbles: true }));
        assert(phone.getPhoneOpenState() && !dialogue.hasActiveConversation(), 'F conflict');
        const { camera } = game.getRuntimeState(); const before = camera.position.clone();
        controls.keyboard.w = true;
        controls.updateCameraPosition(camera, null, null, 1);
        assert(before.equals(camera.position), 'phone allows movement');
        controls.resetControls();
    });
    await check('phone fits viewport and refresh preserves audio and scroll', () => {
        const rect = document.getElementById('phone-ui').getBoundingClientRect();
        assert(rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight, 'phone exceeds viewport');
        const audio = document.querySelector('audio'); const journal = document.querySelector('#phone-content > div');
        const content = document.getElementById('phone-content'); content.scrollTop = 30;
        const scroll = content.scrollTop;
        phone.updatePhoneDebugInfo({ fps: 30, cameraSpeed: 5 });
        assert(document.querySelector('audio') === audio && document.querySelector('#phone-content > div') === journal, 'phone nodes replaced');
        assert(content.scrollTop === scroll, 'scroll reset');
        phone.togglePhone();
    });
    await check('discovered song rows control the shared player; locked tracks excluded', async () => {
        const library = await import('../music-library.js');
        dialogue.resetGameProgress();
        phone.togglePhone();
        phone.updatePhoneDebugInfo({ fps: 60 });
        assert(!document.querySelector('[data-song]'), 'locked song exposed');
        assert(!document.querySelector('#phone-panel-music select'), 'unrestricted dropdown still present');
        dialogue.startConversation('Maya', 'PLAZA');
        dialogue.unlockCurrentSong('Maya'); dialogue.endConversation();
        phone.updatePhoneDebugInfo({ fps: 60 });
        const button = document.querySelector('[data-song="Consistency"]');
        assert(button, 'unlocked song not playable');
        button.click(); await frame();
        const audio = document.querySelector('audio');
        assert(audio.src === library.getRecordingURL(library.getRecording('Consistency')), 'wrong recording');
        assert(new URL(audio.src).pathname.startsWith('/music/'), 'nested asset path incorrect');
        audio.pause();
        const player = audio;
        phone.updatePhoneDebugInfo({ fps: 45 });
        assert(document.querySelector('audio') === player, 'player replaced');
        dialogue.resetGameProgress(); phone.updatePhoneDebugInfo({ fps: 60 });
        assert(!document.querySelector('[data-song]') && !audio.getAttribute('src'), 'reset retained song');
        phone.togglePhone();
    });
    await check('rapid close/open keeps phone interactive', async () => {
        phone.togglePhone(); phone.togglePhone(); phone.togglePhone();
        await new Promise(resolve => setTimeout(resolve, 350));
        assert(document.getElementById('phone-ui').style.pointerEvents === 'auto', 'close timer hides open phone');
        phone.togglePhone();
    });
    if (mobile) {
        await check('mobile pointer cancellation and multitouch ownership', () => {
            const base = document.querySelector('.joystick.movement');
            // Synthetic pointers have no browser active-pointer entry. Stub capture only.
            base.setPointerCapture = () => {}; base.hasPointerCapture = () => false;
            const rect = base.getBoundingClientRect();
            const send = (type, id, x, y) => base.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true }));
            send('pointerdown', 1, rect.left + 80, rect.top + 40);
            assert(mobileControls.getMobileMovement().x > .9, 'stick does not move');
            send('pointerdown', 2, rect.left, rect.top + 40);
            assert(mobileControls.getMobileMovement().x > .9, 'second finger stole stick');
            send('pointercancel', 1, 0, 0);
            assert(mobileControls.getMobileMovement().x === 0, 'cancelled stick stuck');
            send('pointerdown', 3, rect.left, rect.top);
            assert(Math.hypot(...Object.values(mobileControls.getMobileMovement())) <= 1.001, 'stick exceeds unit circle');
            send('lostpointercapture', 3, 0, 0);
        });
        await check('running toggles independently of nearby actions', () => {
            const button = document.querySelector('.sprint-button');
            button.click();
            assert(mobileControls.getMobileSprint() && button.getAttribute('aria-pressed') === 'true', 'run toggle did not enable');
            mobileControls.updateMobileActionButton('talk', 'TALK');
            assert(mobileControls.getMobileSprint(), 'nearby action cleared run toggle');
            button.click();
            assert(!mobileControls.getMobileSprint(), 'run toggle did not disable');
            button.click();
        });
        await check('phone resets and hides mobile controls', () => {
            phone.togglePhone();
            assert(document.getElementById('mobile-controls').hidden, 'controls visible behind phone');
            assert(!mobileControls.getMobileSprint() && mobileControls.getMobileMovement().x === 0, 'modal retains touch state');
            phone.togglePhone();
            assert(!document.getElementById('mobile-controls').hidden, 'controls remain hidden');
        });
    }
    for (const key of Object.keys(buildings.INTERIOR_REGISTRY)) {
        await check(`${key}: enter/exit without reload and build interactables`, async () => {
            game.switchScene(key);
            await frame();
            const state = game.getRuntimeState();
            assert(state.sceneKey === key && state.streetElements.interiorBounds && state.streetElements.exitPortal, 'interior incomplete');
            assert(state.streetElements.npcs.every(npc => npc.parent), 'NPC detached');
            assert(renderer.getRenderer().domElement === canvas, 'renderer replaced');
            game.switchScene('PLAZA');
            await frame();
            assert(game.getRuntimeState().sceneKey === 'PLAZA', 'exit failed');
        });
    }
    await check('mansion front door enters a collision-aware maze and exits toward its courtyard', async () => {
        const state = game.getRuntimeState();
        const portal = state.streetElements.buildingPortals.find(p => p.style === 'mansion');
        assert(portal && scenes.getBuildingPortalDestination('mansion').key === 'MANSION_INTERIOR', 'Mansion portal registered');
        const returnPosition = portal.returnPosition.clone();
        state.camera.position.copy(portal.position);
        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
        await frame();
        let inside = game.getRuntimeState();
        assert(inside.sceneKey === 'MANSION_INTERIOR', 'Actual front door did not enter mansion');
        assert(inside.streetElements.interactiveItems.length === 9 && inside.streetElements.interiorCollisionRects.length > 15, 'Maze rooms and walls built');
        const mansion=inside.streetElements.interiorGroup;
        assert(mansion.userData.floatingCandles.length===27&&mansion.userData.candleLights.length===9,'Floating candles light all chambers');
        const before=mansion.userData.floatingCandles[0].group.position.y;
        inside.streetElements.interiorUpdate(.1);
        assert(mansion.userData.floatingCandles[0].group.position.y!==before,'Candles float');
        assert(mansion.userData.candleLights.every(light=>light.intensity>17&&light.distance===24&&!light.castShadow),'Warm lights remain bounded for mobile');
        inside.camera.position.set(0,2,0); controls.setYaw(0); controls.keyboard.d=true;
        controls.updateCameraPositionDesktop(inside.camera,inside.config,inside.streetElements,1);
        controls.resetControls();
        assert(inside.camera.position.x < 8, 'Movement passed through mansion partition');
        inside.camera.position.set(0,2,22.2);
        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
        await frame();
        const outside=game.getRuntimeState();
        assert(outside.sceneKey === 'PLAZA' && outside.camera.position.distanceTo(returnPosition)<1e-8, 'Exit does not return to courtyard');
        assert(Math.abs(controls.yaw-Math.PI/2)<1e-8, 'Exit must face west toward trail');
        assert(renderer.getRenderer().domElement === canvas, 'Mansion replaced renderer');
    });
    await check('subway switches maps without recreating renderer', async () => {
        assert(game.performMapSwitch(), 'map switch unavailable'); await frame();
        assert(scenes.getCurrentMap() === 'city' && game.getRuntimeState().sceneKey === 'CITY_PLAZA', 'city arrival failed');
        const city=game.getRuntimeState().streetElements.cityDistricts;
        assert(city.plan.lots.length>=300&&city.interactiveItems.length===9,'All nine city districts populated');
        const cityScene=game.getRuntimeState().scene;
        assert(cityScene.getObjectByName('CityRoadNetwork')&&!cityScene.getObjectByName('CityConnectorRoads')&&!cityScene.getObjectByName('CityIntersection'),'Single shared road surface system');
        assert(game.getRuntimeState().streetElements.nearSidewalk.children.length===0&&game.getRuntimeState().streetElements.roadLines.children.length===0,'Legacy pavement layers disabled in city');
        for(const chunk of city.group.userData.chunks)for(const mesh of chunk.group.children)if(!mesh.material.map)assert(mesh.material.wireframe,'Building wireframe restored');
        const signs=city.group.children.filter(o=>o.name.startsWith('AbstractStoreSign:'));
        assert(new Set(signs.map(sign=>sign.name.toLowerCase())).size===signs.length,'Every visible storefront has a unique identity');
        assert(signs.length>200&&new Set(signs.map(o=>o.userData.signStyle)).size>=6,'Varied abstract shop identities');
        assert(signs.every(sign=>Math.abs(new THREE.Vector3(0,0,1).applyQuaternion(sign.quaternion).z)>.999),'Every city sign must be parallel to its storefront');
        assert(signs.every(o=>o.children.some(child=>child.isLineSegments)&&o.children.filter(child=>child.isMesh).every(child=>child.material.transparent)),'Signs use line art and transparent lettering');

        const fogModule=await import('../fog.js');
        for(let number=1;number<=9;number++) {
            game.teleportToArea(number);await frame();
            const state=game.getRuntimeState();city.update(state.camera);fogModule.updateZoneFog(state.scene,state.camera,state.streetElements,false);
            assert(state.scene.fog.far===118&&state.scene.background.equals(state.scene.fog.color),'Fog and sky match in area '+number);
            const position=state.camera.position;
            for(const chunk of city.group.userData.chunks) {
                const distance=Math.hypot(Math.max(chunk.minX-position.x,0,position.x-chunk.maxX),Math.max(chunk.minZ-position.z,0,position.z-chunk.maxZ));
                if(distance<118)assert(chunk.group.visible,'Visible block missing after teleport '+number);
            }
        }
        assert(!game.getRuntimeState().scene.getObjectByName('CitySkyline'),'City should stay low-rise');
        const door=city.buildingPortals.find(p=>p.style==='pho');
        assert(door,'Outer district has an enterable business');
        game.getRuntimeState().camera.position.copy(door.position);
        document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));await frame();
        assert(game.getRuntimeState().config.IS_INTERIOR,'Outer business door enters an interior');
        assert(game.getRuntimeState().config.name===door.name,'Business keeps its storefront name inside');
        const exit=game.getRuntimeState().streetElements.exitPortal.getWorldPosition(new THREE.Vector3());
        game.getRuntimeState().camera.position.set(exit.x,2,exit.z-1);
        document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));await frame();
        assert(game.getRuntimeState().sceneKey==='CITY_PLAZA'&&game.getRuntimeState().camera.position.distanceTo(door.returnPosition)<1e-8,'Outer business returns to correct street');

        assert(game.teleportToArea(3) && game.getRuntimeState().camera.position.distanceTo(new THREE.Vector3(333,2,333))<1e-8,'City area shortcut');
        assert(game.getRuntimeState().streetElements.zoneRootGroups.length === 3, 'city missing zones');
        assert(game.performMapSwitch(), 'return unavailable'); await frame();
        assert(scenes.getCurrentMap() === 'suburban', 'suburban arrival failed');
        assert(game.getRuntimeState().camera.position.distanceTo(new THREE.Vector3(-290, 2, -328)) < 1e-9, 'Return to west subway');
        assert(renderer.getRenderer().domElement === canvas, 'canvas changed');
    });
    await check('reward dismissal works with mobile action button', () => {
        const { camera, streetElements } = game.getRuntimeState();
        const maya = streetElements.npcs.find(npc => npc.userData.name === 'Maya');
        const pos = new THREE.Vector3(); maya.getWorldPosition(pos); camera.position.copy(pos); camera.position.y = 2;
        npcs.checkNearbyNPCs(camera, streetElements.npcs);
        dialogue.resetGameProgress();
        npcs.handleInteractionInput('PLAZA');
        assert(dialogue.hasActiveConversation(), 'conversation did not start');
        for (let i = 0; i < 30 && !dialogue.getUnlockedSongs().length; i++) npcs.handleInteractionInput('PLAZA');
        assert(dialogue.getUnlockedSongs().length === 1, 'song not awarded');
        assert(npcs.getMobileInteraction().text === 'CONTINUE', 'wrong reward action');
        npcs.handleInteractionInput('PLAZA');
        assert(!dialogue.hasActiveConversation(), 'reward cannot dismiss');
    });
    await check('conversation can be cancelled without walking away', () => {
        const { camera, streetElements } = game.getRuntimeState();
        const maya = streetElements.npcs.find(npc => npc.userData.name === 'Maya');
        const position = new THREE.Vector3(); maya.getWorldPosition(position); camera.position.copy(position); camera.position.y = 2;
        npcs.checkNearbyNPCs(camera, streetElements.npcs);
        npcs.handleInteractionInput('PLAZA');
        assert(dialogue.hasActiveConversation(), 'conversation did not start');
        const close = document.querySelector('[data-close-conversation]');
        assert(close, 'missing mobile close button');
        close.click();
        assert(!dialogue.hasActiveConversation(), 'close did not end conversation');
    });
    await (await import('./ride-browser-checks.js')).runRideChecks({game,THREE,check,assert,frame,scenes,dialogue,npcs,controls});
    await (await import('./adventure-browser-checks.js')).runAdventureChecks({game,THREE,check,assert,frame,scenes,dialogue,npcs});
    await (await import('./phone-adventure-checks.js')).runPhoneAdventureChecks({game,THREE,check,assert,frame,scenes,dialogue,npcs,phone,controls});
    await (await import('./story-browser-checks.js')).runStoryActivityChecks({game,THREE,check,assert,frame,scenes,dialogue,npcs});
    await check('no asynchronous runtime errors', () => assert(errors.length === 0, errors.join('; ')));
} catch (error) { lines.push(`FAIL setup: ${error.stack}`); }
finally {
    game?.setRuntimePersistenceEnabled(false);
    localStorage.clear();
    for (const [key, value] of Object.entries(saved)) localStorage.setItem(key, value);
    output.textContent = `${mobile ? 'MOBILE' : 'DESKTOP'}: ${lines.filter(line => line.startsWith('PASS')).length} passed; ${lines.filter(line => line.startsWith('FAIL')).length} failed\n\n${lines.join('\n')}`;
    document.title = lines.some(line => line.startsWith('FAIL')) ? 'FAIL: Adventure checks' : 'PASS: Adventure checks';
}
