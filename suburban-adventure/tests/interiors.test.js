import test from 'node:test';
import assert from 'node:assert/strict';
import * as modules from 'node:module';
import {selectInteractionTarget} from '../interaction-targets.js';

// Flood the walkable floor from the door with the normal .45 player clearance.
function walkable(world) {
    const {minX,maxX,minZ,maxZ}=world.interiorBounds;
    const blocked=(x,z)=>world.interiorCollisionRects.some(r=>
        Math.abs(x-r.x)<r.width/2+.45 && Math.abs(z-r.z)<r.depth/2+.45);
    assert.ok(!blocked(0,20),'entry blocked');
    const points=[{x:0,z:20}], seen=new Set(['0,20']);
    for(const npc of world.npcs)assert.ok(!blocked(npc.position.x,npc.position.z),npc.userData.name+' inside furniture');
    for(const point of points) {
        for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]) {
            const x=point.x+dx,z=point.z+dz,key=x+','+z;
            if(x<minX||x>maxX||z<minZ||z>maxZ||seen.has(key))continue;
            seen.add(key);
            if(!blocked(x,z))points.push({x,z});
        }
    }
    return points;
}

test('suburban and city interiors have reachable discoveries, people and exits', {skip:!modules.registerHooks}, async t=>{
    const hooks=modules.registerHooks({resolve(id,context,next){
        if(id==='three')id='../vendor/three/three.module.js';
        else if(id.startsWith('three/addons/'))id='../vendor/'+id;
        else return next(id,context);
        return next(new URL(id,import.meta.url).href,context);
    }});
    globalThis.window={matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,addEventListener(){}};
    globalThis.document={addEventListener(){},getElementById(){return null},
        createElement:()=>({getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){},clearRect(){},translate(){},rotate(){},fillText(){}})})};
    t.after(()=>{hooks.deregister();delete globalThis.document;delete globalThis.window;});
    const T=await import('three');
    const {buildWorld,disposeWorld}=await import('../world-runtime.js');
    const {SCENE_CONFIGS}=await import('../scenes.js');
    await t.test('an older city shop save restores the correct business and conversation',()=>{
        const scene=new T.Scene();
        const w=buildWorld(scene,new T.PerspectiveCamera(),'SHOP_INTERIOR',{...SCENE_CONFIGS.SHOP_INTERIOR,name:'Harvard Hardware'},'city');
        assert.equal(w.npcs[0].userData.zoneKey,'HARDWARE_INTERIOR');
        assert.equal(w.interactiveItems[0].userData.contentId,'HARDWARE_0');
        disposeWorld(scene);
    });
    await t.test('open karaoke room has a usable signup sheet and three discoveries',async()=>{
        const {createInteriorScene}=await import('../buildings.js');
        const group=new T.Group();
        const result=createInteriorScene(group);
        assert.equal(result.interactiveItems.length,4);
        assert.ok(result.interactiveItems.includes(result.signupSheet));
        for(const item of result.interactiveItems)assert.ok(!item.userData.flavorText.includes('Nothing particular.'));
    });
    const keys='CUMBYS DUNKIN GROHOS SHOP BRICK MODERN INDUSTRIAL CHURCH TOWNHALL HOUSE HOSPITAL GRAVEYARD CLOTHING_STORE DRYCLEANER FLOWER_SHOP';
    const {cityVenues}=await import('../world/city-venues.js');
    const {getConversation}=await import('../content-loader.js');
    const {animateFloatingDonuts}=await import('../animation.js');
    const city=Object.keys(cityVenues).map(type=>type.toUpperCase());
    for(const name of [...keys.split(' '),...city])await t.test(name,()=>{
        const key=name+'_INTERIOR',scene=new T.Scene();
        const w=buildWorld(scene,new T.PerspectiveCamera(),key,SCENE_CONFIGS[key],city.includes(name)?'city':'suburban');
        for(const npc of w.npcs)assert.ok(getConversation(npc.userData.name,key)?.dialogue.length,npc.userData.name);
        w.interiorUpdate?.(0);
        w.interiorUpdate?.(.5);
        if(name==='DUNKIN'){
            const donuts=scene.userData.floatingDonutGroups[0].children;
            assert.equal(donuts.length,24);
            for(const step of [0,.5,5,10]){
                if(step)animateFloatingDonuts(scene,step);
                for(const donut of donuts){
                    const r=Math.hypot(donut.position.x,donut.position.z);
                    assert.ok(r>49 && r<111 && Math.abs(r-donut.userData.floatingDonut.radius)<1e-5);
                }
            }
        }
        if(name==='DUNKIN'||name==='CUMBYS')assert.ok(scene.userData.steamGroups.length);
        scene.updateMatrixWorld(true);
        assert.ok(w.interactiveItems.length>=4 && w.npcs.length && w.exitPortal);
        for(const o of w.interactiveItems)assert.ok(o.userData.flavorText?.length &&
            !o.userData.flavorText.includes('Nothing particular.'),o.name);
        const floor=walkable(w);
        const targets=[...w.npcs,...w.interactiveItems,w.exitPortal].map(object=>{
            const type=object===w.exitPortal?'exit':w.npcs.includes(object)?'npc':'item';
            return {type,object,position:object.getWorldPosition(new T.Vector3()),radius:type==='item'?2.8:3};
        });
        for(const target of targets){
            const reachable=floor.some(p=>{
                const dx=target.position.x-p.x,dz=target.position.z-p.z,d=Math.hypot(dx,dz);
                return d<target.radius && selectInteractionTarget(p,{x:dx/(d||1),z:dz/(d||1)},targets)?.object===target.object;
            });
            assert.ok(reachable,target.object.userData.name||target.type);
        }
        disposeWorld(scene);
    });
});
