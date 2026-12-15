import { getFlavorContent } from '../content-loader.js';
import { getAdventureState, rememberDiscovery, earnSouvenir } from '../adventure-state.js';
import { openStoryModal, storyButton, storyText } from '../story-ui.js';
import { SUBWAY_POSITIONS } from '../scenes.js';

const stories = [
    {
        clue: 'SHORE_RADIO', receiver: 'CAMP_RADIO', keys: ['Short', 'Long'], answer: [0,0,1,0,0],
        reward: 'Sand-filled cassette',
        ending: 'A voice answers in your own rhythm. The transmitter spits out a cassette full of warm sand. You can hear the pond when you hold it to your ear.'
    },
    {
        clue: 'CITY_CLOCK', receiver: 'RIVER_MACHINE', keys: ['1','3','8'], answer: [2,1,0],
        reward: 'Transfer to yesterday',
        ending: 'The ticket is still warm. It has your name, yesterday’s date and a destination in tiny type. “Massachusetts Plaza, opening night.”'
    }
];

const sites = [
    ['SHORE_RADIO', 'suburban', 'The pond', -9, -255],
    ['CAMP_RADIO', 'suburban', 'Campsite', 36, -398],
    ['RIVER_MACHINE', 'suburban', 'River & subway', SUBWAY_POSITIONS.suburban.x + 6, SUBWAY_POSITIONS.suburban.z + 3],
    ['CITY_CLOCK', 'city', 'Green Line & Back Streets', SUBWAY_POSITIONS.city.x + 6, SUBWAY_POSITIONS.city.z + 3]
];

export function openSignal({contentId, name, map, area, flavorText}) {
    const story = stories.find(entry => [entry.clue,entry.receiver].includes(contentId));
    const entry = {id:contentId, name, map, area, text:flavorText.join('\n\n')};
    const saved = getAdventureState();
    const solved = saved.souvenirs.some(item => item.id === story.receiver);
    if (!solved || contentId === story.clue) rememberDiscovery(entry);
    openStoryModal(name, body => {
        if (solved) { storyText(body, story.ending); return; }
        for (const paragraph of flavorText) storyText(body, paragraph);
        const clue = saved.discoveries.find(item => item.id === story.clue);
        if (contentId === story.clue || !clue) {
            storyText(body, 'Copied to your journal.', 'color:#ffdc9d');
            return;
        }
        storyText(body, clue.text.split('\n')[0], 'color:#ffdc9d');
        const status = storyText(body, 'Enter the sequence.'); status.setAttribute('role','status');
        const pad = document.createElement('div');
        pad.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px';
        body.append(pad);
        let input = [];
        story.keys.forEach((label,index) => pad.append(storyButton(label, () => {
            input.push(index);
            status.textContent = input.map(i => story.keys[i]).join(' · ');
            if (input.length !== story.answer.length) return;
            if (!input.every((value,i) => story.answer[i] === value)) {
                input = [];
                status.textContent += ' — No answer. Try again.';
                return;
            }
            earnSouvenir(story.receiver, story.reward);
            rememberDiscovery({...entry,text:story.ending});
            status.textContent = story.ending;
            pad.remove();
        })));
    });
}

export function createSignals(T, scene, map) {
    const items = [];
    for (const [id, region, area, x, z] of sites) {
        if (region !== map) continue;
        const item = new T.Group();
        item.position.set(x, 0, z);
        item.name = id;
        item.userData = {...getFlavorContent(id), map, area, contentId:id, storyActivity:'signal', isInteractive:true, interactionRadius:3.5};
        const mesh = (geometry,color,x,y,z,wireframe=false) => {
            const part = new T.Mesh(geometry,new T.MeshBasicMaterial({color,wireframe}));
            part.position.set(x,y,z); item.add(part); return part;
        };
        const box = (size,...args) => mesh(new T.BoxGeometry(...size),...args);
        const mint = 0x93efde, amber = 0xffc172, dark = 0x1b3543;
        if (id === 'CITY_CLOCK') {
            box([.16,2.75,.16],mint,0,1.15,0,true);
            mesh(new T.CylinderGeometry(.84,.84,.18,24),dark,0,2.6,0).rotation.x=Math.PI/2;
            for (const side of [1,-1]) {
                mesh(new T.TorusGeometry(.84,.05,4,32),amber,0,2.6,.1*side);
                for (let i=0;i<12;i++) mesh(new T.OctahedronGeometry(.045),mint,.68*Math.sin(i*Math.PI/6),2.6+.68*Math.cos(i*Math.PI/6),.11*side);
                const hands = new T.Group(); hands.position.set(0,2.6,.14*side); item.add(hands);
                const hand = box([.04,.6,.04],amber,0,.3,0);
                hands.add(hand);
                box([.4,.05,.04],mint,.2,2.6,.13*side);
                (scene.userData.clockHands ||= []).push({ hands, side });
            }
        } else {
            const ticket = id === 'RIVER_MACHINE';
            box([1.3,1.45,.74],mint,0,.5,0,true);
            box([1.45,.88,.8],dark,0,1.45,0);
            box([1.49,.92,.84],ticket?amber:mint,0,1.45,0,true);
            for (const side of [1,-1]) {
                box([1.08,.1,.04],amber,0,1.67,side*.43);
                for (const x of [-.4,0,.4]) mesh(new T.OctahedronGeometry(.12),mint,x,1.3,side*.47);
            }
            if (!ticket) box([.04,1.35,.04],amber,-.74,2.47,0).rotation.z=.28;
        }
        scene.add(item); items.push(item);
    }
    return items;
}

// Pennants and a cassette marquee go up after the show.
export function createShowDecor(T, scene) {
    const decor = new T.Group(); decor.name='PlazaEncore';
    decor.position.set(0,0,-.4);
    const flag = new T.ConeGeometry(.27,.65,3,1,true);
    const mats = [0xffad75,0x84f4d4,0xff78b4].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    for (let i=-16;i<=16;i++) {
        const part = new T.Mesh(flag,mats[(i+16)%3]);
        part.position.set(i*.58,4.24-.62*Math.cos(i*Math.PI/8),0);
        part.rotation.z = Math.PI + .18*Math.sin(i*Math.PI/8);
        decor.add(part);
    }
    const frame = new T.Mesh(new T.BoxGeometry(4,2.15,.18),new T.MeshBasicMaterial({color:0x95f3de,wireframe:true}));
    frame.position.y=7.4; decor.add(frame);
    for (const x of [-.95,.95]) {
        const reel=new T.Mesh(new T.TorusGeometry(.52,.1,5,18),mats[2]);
        reel.position.set(x,7.4,.15); decor.add(reel);
    }
    decor.visible=getAdventureState().story.completed;
    scene.add(decor);
    scene.userData.showDecor=decor;
}
