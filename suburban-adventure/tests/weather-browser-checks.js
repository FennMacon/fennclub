import { getSuburbanAtmosphere } from '../world/suburban-atmosphere.js';
import { getAdventureState, setAdventureSettings } from '../adventure-state.js';

export async function runWeatherChecks({ game, check, assert, renderer }) {
    await check('streetlights, shop windows, showers and distant scenery follow the suburban view', () => {
        const { camera, scene, streetElements } = game.getRuntimeState();
        const update = streetElements.updateSuburbanEffects;
        const rain = scene.getObjectByName('PassingShower');
        const mansion = scene.getObjectByName('MansionCompound');
        const lamp = streetElements.streetLamps[0].children.find(node => node.isSprite);
        let pane;
        scene.traverse(node => { if (node.userData.windowPane) pane = node; });
        try {
            update(camera, getSuburbanAtmosphere(.5), 0, false);
            const daylight = pane.material.color.clone();
            assert(lamp.material.opacity === 0 && !rain.visible, 'Noon should be dry and lamps off');
            update(camera, getSuburbanAtmosphere(0), 0, false);
            assert(lamp.material.opacity > .5 && !pane.material.color.equals(daylight), 'Evening windows and lamps');
            update({position: { x: 0, y: 2, z: 12 }}, getSuburbanAtmosphere(.57), 1, true);
            assert(!mansion.visible && rain.visible && rain.geometry.drawRange.count === 640, 'Distant scenery or low rain density');
            update({position: { x: 420, y: 2, z: 430 }}, getSuburbanAtmosphere(.57), 2, false);
            assert(mansion.visible && rain.geometry.drawRange.count === 1280, 'Scenery must return immediately after travel');
            update({position: { x: 0, y: 2, z: -8 }}, getSuburbanAtmosphere(.57), 3, false);
            assert(!rain.visible, 'No rain inside karaoke');
        } finally { update(camera, scene.userData.atmosphere, 0, false); }
    });
    await check('park, campsite and sidewalk scenery return after crossing the map', () => {
        const { camera, scene, streetElements: world } = game.getRuntimeState();
        const park = world.zoneRootGroups.find(root => root.userData.zoneKey === 'FOREST_SUBURBAN');
        const gazebo = park.getObjectByName('ParkGazebo');
        const fire = world.pondElements.campfire;
        const visible = node => {
            for (; node; node = node.parent) if (!node.visible) return false;
            return true;
        };
        const visit = (x,z) => world.updateSuburbanEffects({position:{x,y:2,z}}, scene.userData.atmosphere, 0, false);
        try {
            for (const low of [false,true]) {
                visit(420,430);
                for (const object of [fire,world.pondElements.tent1,gazebo,world.pondElements.pond,fire]) {
                    const position = object.getWorldPosition(camera.position.clone());
                    world.updateSuburbanEffects({position},scene.userData.atmosphere,0,low);
                    assert(visible(object), 'Hidden at its own world position: ' + (object.name || object.parent.name) + ' z=' + position.z);
                }
                for (const root of world.zoneRootGroups) {
                    visit(root.position.x,root.position.z+11);
                    for (const row of root.children.filter(node => node.children.length && /Sidewalk Elements|Buildings Row|Shops Row|Parking Elements/.test(node.name)))
                        assert(visible(row), root.name + ' missing ' + row.name);
                }
            }
        } finally { world.updateSuburbanEffects(camera,scene.userData.atmosphere,0,false); }
    });
    await check('graphics settings resize the scene target without shrinking the UI', () => {
        const { graphicsQuality } = getAdventureState().settings;
        try {
            setAdventureSettings({ graphicsQuality: 'low' });
            const { renderTarget } = renderer.getRenderTargets();
            assert(renderTarget.width === Math.floor(window.innerWidth * .7), 'Reduced target');
            setAdventureSettings({ graphicsQuality: 'high' });
            assert(renderTarget.width === window.innerWidth, 'Full target');
        } finally { setAdventureSettings({ graphicsQuality }); }
    });
}
