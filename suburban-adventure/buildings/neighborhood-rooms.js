import * as T from 'three';
import {room,roomKit} from './room-kit.js';

export const createParish = scene => room(scene,'First Parish',0xfdba71,0xc9a2ff,k=>{
    const {box,bench,table,drum,line,pendant,item,trim,accent,cream}=k;
    k.rug(0,4,5,40,0xc75171);
    for(const s of [-1,1]) {
        for(let z=-7;z<=17;z+=4){
            bench(10*s,z,13,1,0xd69974);
            for(const dx of [-5,5])box(10*s+dx,.85,z-.15,.68,.16,.5,trim,.34);
        }
        for(let z=-12;z<=18;z+=10) {
            const x=s*18.5;
            drum(x,4.5,z,.52,9,trim);
            k.block(x,z,1.1,1.1);
            for(const y of [.4,7.7])drum(x,y,z,.93,.55,accent);
            for(let i=0;i<=6;i++)line(x*(1-i/6),7.8+i*.31,z,x*(1-i/6),7.8+i*.31,z+.55,cream);
            box(9.25*s,8.72,z,18.63,.33,.55,accent,.13,0,-s*.1);
            pendant(6*s,z,5.8,.88);
        }
        // Paired banks of pipes rise toward the outer walls.
        for(let i=0;i<12;i++) {
            const h=3+i*.48,x=s*(8+i*.94);
            drum(x,h/2,-22,.43,h,trim,.23);
            drum(x,h-.35,-22,.47,.22,cream);
        }
    }
    for(let i=0;i<16;i++) {
        const a=i*Math.PI/8;
        box(2.3*Math.sin(a),5.5+2.3*Math.cos(a),-24.52,.78,2.7,.22,[accent,trim,0x9cedff,0xff89ad][i%4],.72,0,-a);
    }
    drum(0,5.5,-24.42,1,.34,cream,.8,Math.PI/2,16);
    table(0,-17,9,2.3,1.42);
    for(const x of [-4,-3,3,4]){
        drum(x,1.88,-17,.17,.92,cream);
        const flame=new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshBasicMaterial({color:accent}));
        flame.position.set(x,2.52,-17);
        k.move(flame,(m,t)=>{m.scale.y=1.3+.35*Math.sin(6*t+x);});
    }
    k.solid(-12,-16,7,1.5,2,accent);
    for(let i=0;i<28;i++)box(-15.25+i*.24,1.55,-15.53,.21,.1,.86,cream,.68);
    k.solid(11,-13,2,1.7,1.5,trim);
    item('PARISH_KEYS',-12,1.76,-16,2,.35,.65);
    item('PARISH_CIRCLE',11,1.77,-13,1.36,.13,.92);
    item('PARISH_BOOK',-10,.85,13,.87,.18,.59);
    item('PARISH_TAPER',0,1.65,-17,.68,.46,.62);
});

export const createCouncil = scene => room(scene,'Town Hall',0x93dfdb,0xe4b285,k=>{
    const {box,solid,table,item,bench,shelves,pendant,cream,accent}=k;
    for(const s of [-1,1]){
        for(const z of [7,11,15])for(const x of [5,8,11,14])bench(s*x,z,2,1,0x94afeb);
        for(const z of [5,15,-8])pendant(s*9,z,5.8,1.35);
        for(const z of [-19,-11,-3]) {
            solid(s*22,z,3,4,3,accent);
            for(let i=0;i<5;i++){
                box(s*22,.39+i*.79,z+1.54,2.76,.69,.12,cream);
                box(s*22,.39+i*.79,z+1.65,.66,.1,.1,accent,.5);
            }
        }
        shelves(s*15,-23,7,4);
        solid(s*16,-9,2,1.25,9);
    }
    k.rug(0,-8,25,16);
    solid(0,-16,23,1.42,2.4);
    for(const x of [-9,-6,-3,0,3,6,9]){
        bench(x,-18,2,-1);
        box(x,1.64,-15.3,1.65,.44,.14,cream,.3);
        k.line(x+.42,1.42,-16,x+.12,2.13,-16.5,accent);
        k.drum(x+.12,2.13,-16.5,.12,.26,accent);
    }
    k.drum(0,5,-24.45,3,.33,accent,.16,Math.PI/2,18);
    k.dial(0,5,-24.14,2.55,cream,-.09);
    solid(0,-3,2.5,1.49,2);
    table(-20,11,5,3);
    table(20,11,5,3);
    item('HALL_MINUTES',0,1.59,-3,1.43,.19,1.04);
    item('HALL_PETITION',-20,1.19,11,1,.12,1.2);
    item('HALL_GAVEL',3,1.6,-16,1.1,.35,.37);
    item('HALL_MAP',20,1.2,11,3,.12,1.85);
});

export const createParlor = scene => room(scene,'Colonial House',0xffa395,0xecc08c,k=>{
    const {box,solid,drum,table,bench,shelves,pendant,screen,item,accent,trim,cream}=k;
    // Four rooms around a through hall. Each side also connects front to back.
    for(const s of [-1,1]){
        for(const z of [-21,-1,19])solid(4*s,z,.35,8,z===-1?11:7,trim,.07);
        for(const x of [8,21])solid(s*x,0,7.6,8,.32,trim,.06);
        for(const z of [-12,12])pendant(s*14,z,4,1,accent);
    }
    k.rug(0,1,5,43);
    k.rug(-14,11,15,13,0xc488d8);
    bench(-14,15,9);
    bench(-14,16.4,9,-1,trim);
    table(-14,11,5,2,.75);
    solid(-14,3,6,1.22,2.5);
    screen(-14,2.84,3,4.6);
    for(let i=0;i<7;i++)box(-16+i*.6,.8,4.31,.47,.69,.14,accent);
    shelves(-14,-22,11,5);
    table(-12,-10,7,3);
    screen(-11,2,-10,2.5);
    for(const x of [-14.7,-13.7])k.dial(x,1.7,-9.4,.46,accent,1.33);
    bench(-12,-7,3);
    // Stove, basin, cupboards and breakfast table.
    solid(14,-22,17,1.3,3);
    for(let x=7;x<=21;x+=2){
        box(x,4.1,-23,1.94,2.6,1.85,trim);
        box(x+.61,3.9,-22,.12,.53,.14,cream);
    }
    for(const x of [8,9.5])for(const z of [-21.4,-22.7])drum(x,1.36,z,.58,.09,cream);
    box(16,1.36,-22,3,.11,1.8,0xa5f2ff);
    table(14,-10,8,3);
    for(const x of [11,14,17])for(const s of [-1,1]){
        bench(x,-10+s*2.5,1.7,s);
        drum(x,1.17,-10+s*.81,.55,.1,cream,.44);
    }
    k.rug(14,12,14,16,0x94adfc);
    solid(14,6,8,1.2,8,accent,.29);
    box(14,1.84,2.3,8,1.38,.29,trim);
    for(const x of [12,16])box(x,1.46,3.78,3.4,.52,1.67,cream,.55);
    for(let i=0;i<6;i++)box(14,1.26,5.5+i*.74,7.9,.1,.72,i%2?trim:accent,.39);
    shelves(14,19,10,3);
    solid(0,-23,7,7,2,trim);
    box(0,1.38,-21.9,4.8,2.6,.26,accent,.18);
    box(0,3,-21.8,8,.28,1,cream);
    for(let i=-3;i<=3;i++)box(i*.58,.59,-21.62,.52,.94,.19,accent,.78,0,i*.12);
    item('HOUSE_VHS',-14,.91,11,1.15,.31,.75);
    item('HOUSE_CAMERA',-9.4,1.41,-10,.93,.58,.9);
    item('HOUSE_PLATE',14,1.29,-10.8,.8,.31,.51);
    item('HOUSE_MANTEL',0,3.65,-21.55,1.03,1,.15);
    item('HOUSE_PATCH',14,1.36,9,1.1,.08,.68);
});

export const createWard = scene => room(scene,'Night ward',0x93ffdd,0x96c7ff,k=>{
    const {box,solid,table,bench,screen,pendant,item,accent,cream,trim}=k;
    k.rug(0,-2,4,44);
    for(const s of [-1,1]){
        const x=s*14;
        for(const z of [-19,-10,-1]){
            // Partition curtains leave the aisle open down the center.
            solid(x,z-4,18,3.8,.12,trim);
            for(let i=0;i<13;i++)box(x-8.4+1.4*i,2,z-3.88,.07,3.5,.08,accent);
            box(x,4.28,z-4,18,.12,.12,cream);
            solid(x,z,7,1.05,3,cream,.29);
            box(x+s*2.6,1.34,z,1.6,.55,2.58,cream,.66);
            box(x-s*1.3,1.14,z,4.33,.16,2.94,trim,.48);
            for(const j of [-1,1])box(x,1.29,z+j*1.47,5,.08,.08,accent);
            solid(x+s*5,z,2,1.45,2,trim);
            screen(x+s*5,2.25,z,2.17);
            const dot=new T.Mesh(new T.OctahedronGeometry(.12),new T.MeshBasicMaterial({color:accent}));
            dot.position.set(0,2.15,z+.26);
            k.move(dot,(m,t)=>{const p=(t+z+24)%2;m.position.x=x+s*5+(p-1)*.81;m.position.y=2.15+.46*Math.exp(-110*(p-1)**2);});
            pendant(x,z,5,1.2);
        }
        for(const z of [9,13,17])bench(16*s,z,8,1,trim);
        k.shelves(17*s,22,8,3,'boxes');
    }
    solid(-6,7,7,1.25,3,accent);
    screen(-7,1.96,7,1.85);
    solid(7,9,3.4,4.4,2,trim);
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)
        box(6+i*.52,.66+j*.91,10.06,.46,.71,.15,[trim,cream,accent][(i+j)%3],.33);
    box(0,5,-24.6,5,1.3,.19,accent,.79);
    box(0,5,-24.45,1.3,5,.13,accent,.79);
    item('WARD_PAGER',-4.5,1.39,8,.81,.28,.49);
    item('WARD_CAN',7,.49,10.24,.62,.43,.21);
    item('WARD_TAPE',-19,1.57,-9.4,.86,.24,.63);
    table(16,1.8,1.6,1.35,1.05);
    for(let i=-2;i<=2;i++){
        const y=2.38-.12*Math.abs(i);
        k.line(16,1.47,1.8,16+i*.22,y,1.8,accent);
        k.drum(16+i*.22,y,1.8,.17,.22,i%2?cream:0xff98ab,.5,0,6);
    }
    item('WARD_BOUQUET',16,1.37,1.8,.65,.65,.55);
});

export function furnishGraveyard(root) {
    const k=roomKit(root,0xb4afff,0x96ceba);
    const {box,solid,drum,item,accent,trim,cream}=k;
    for(const s of [-1,1]) {
        for(const x of [5,10,15,20])for(const z of [2,8,14]){
            const offset=x*s+.57*Math.sin(x+z), h=1.1+.26*(x%3);
            solid(offset,z,1.24,h,.47,trim);
            drum(offset,h,z,.62,.48,trim,.14,Math.PI/2,12);
            box(offset,.13,z,1.66,.26,.77,accent);
            box(offset,.86,z+.26,.85,.3,.06,cream);
        }
        for(let z=-22;z<=22;z+=2){
            box(23.5*s,1,z,.13,2,.13,trim);
            drum(23.5*s,2,z,.18,.24,accent);
        }
        for(const h of [.54,1.62])box(23.5*s,h,0,.1,.1,46,trim);
        for(const z of [-17,-3,18]){
            const x=20*s;
            drum(x,2.42,z,.35,4.84,trim);
            for(let i=0;i<6;i++){
                const a=i*Math.PI/3;
                k.line(x,2.3,z,x+2.5*Math.cos(a),5+.4*i,z+2.5*Math.sin(a),trim);
            }
            k.block(x,z,.74,.74);
        }
        for(let i=0;i<7;i++){
            const wisp=new T.Mesh(new T.OctahedronGeometry(.11),new T.MeshBasicMaterial({color:accent}));
            k.move(wisp,(m,t)=>m.position.set(s*(4+i*2)+Math.sin(t+i),1.74+.49*Math.sin(t*1.6+i),14-4*i+Math.cos(t+i)));
        }
    }
    for(let z=-19;z<20;z+=2)box(0,.053,z,3.1,.04,1.88,0x797488);
    item('YARD_LANTERN',-16,1.6,-4.8,.59,.71,.48);
    item('YARD_FLOWERS',10,.38,8.81,.57,.67,.55);
    item('YARD_BENCH',14,.62,-10,.92,.19,.41);
    item('YARD_RUBBING',0,1.4,-21.68,.86,1.25,.11);
    return k.finish();
}
