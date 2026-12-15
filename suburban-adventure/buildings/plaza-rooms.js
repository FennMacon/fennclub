import * as T from 'three';
import {room} from './room-kit.js';

export const createGrohos = scene => room(scene,'Grohos · Wednesday night',0xff6559,0xffbc68,k=>{
    const {box,line,solid,table,bench,pendant,drum,item,cream,accent,trim}=k;
    // Checkerboard runway to the slice case.
    for(let j=0;j<13;j++)for(let i=0;i<4;i++)
        box(i*1.5-2.25,.024,18-j*1.5,1.49,.03,1.49,(i+j)%2?cream:accent,.24);
    function pie(x,y,z,r) {
        drum(x,y,z,r,.09,trim,.65,0,16);
        drum(x,y+.055,z,r*.89,.03,cream,.65);
        for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            drum(x+Math.cos(a+.4)*r*.61,y+.08,z+Math.sin(a+.4)*r*.61,r*.13,.025,accent,.7);
            line(x,y+.11,z,x+r*Math.cos(a),y+.11,z+r*Math.sin(a),accent);
        }
    }
    for(const s of [-1,1])for(const z of [14,6,-2]){
        const x=16*s;
        for(const j of [-1,1])bench(x,z+2*j,7,j);
        table(x,z,5,2.45);
        pendant(x,z,3.7);
        pie(x,1.18,z,.92);
        for(const j of [-1,1]){
            drum(x+1.86*j,1.41,z,.23,.58,cream,.4);
            line(x+1.86*j,1.6,z,x+2*j,2,z,accent);
        }
    }
    solid(0,-6,17,1.25,2.6,accent,.22);
    box(0,1.33,-6,17.4,.16,3,cream,.45);
    for(let i=-4;i<=4;i++)box(i*1.9,.6,-4.66,1.55,.78,.05,trim,.23);
    for(const x of [-3,0,3]) {
        pie(x,1.47,-6,1.17);
        pendant(x,-6,4.2,.62,accent);
    }
    for(const x of [-4.6,4.6])box(x,1.95,-5,.07,1.13,.07,cream);
    box(0,2.56,-6,9.3,.09,2.4,cream);
    k.screen(6.5,1.94,-5.4);
    item('GROHOS_COUNTER',0,1,-4.57,1.5,.48,.12);
    item('GROHOS_BILL',6.45,1.47,-4.9,1,.08,.48);
    item('GROHOS_MENU',-17.55,1.16,14,.86,.06,1.3);
    for(const x of [-15,15]){
        table(x,-14,9,3,1.35);
        for(let i=0;i<6;i++)drum(x-3.5+i*1.4,1.57,-14,.59,.43,i%2?cream:accent);
        k.shelves(x,-23,8,4,'bottles');
    }
    solid(0,-21,12,4,5,0xa5b4c8);
    for(const y of [1.1,2.85]){
        box(0,y,-18.46,10,1.3,.1,accent,.18);
        box(0,y+.72,-18.3,10,.12,.23,cream);
        for(let i=-6;i<=6;i++){
            const flame=new T.Mesh(new T.ConeGeometry(.31,.88,5),new T.MeshBasicMaterial({color:i%2?trim:accent}));
            flame.position.set(i*.71,y,-18.31);
            k.move(flame,(m,t)=>{m.scale.y=.78+.22*Math.sin(t*8+i*3);});
        }
    }
    box(0,4.65,-21,13,1.3,5,trim);
    drum(0,7.5,-21,1.8,5,cream);
    item('GROHOS_OVEN',-3,1.94,-18.24,1.2,.38,.32);
    for(const x of [-8,8]){
        solid(x,10,2,1.6,2,trim);
        for(let i=0;i<8;i++)box(x,1.68+i*.15,10,2,.13,2,cream,.15,i*.06);
    }
    item('GROHOS_BOX',8,2.86,10,1.8,.12,1.8);
});

export const createJuniper = scene => room(scene,'Juniper General',0xa4ffcb,0xffbe88,k=>{
    const {solid,box,drum,item,shelves,table,pendant,trim,accent,cream}=k;
    for(const [aisle,x] of [-17,-7,7,17].entries()){
        for(const z of [-10,0,10]){
            shelves(x,z,7,3,x<0?'boxes':'bottles');
            box(x,3.3,z,.08,1.4,.08,trim);
            box(x,4,z,2,.9,.1,x<0?trim:accent,.4);
            for(let i=0;i<=aisle;i++)box(x-.6+i*.35,4,z+.09,.12,.5,.04,cream,.7);
        }
        pendant(x,4,6,1.2);
        solid(x,-22,7,4.4,2,accent);
        for(const dx of [-2.2,0,2.2]){
            box(x+dx,2.2,-20.94,2.1,3.9,.08,accent,.25);
            box(x+dx+.75,2,-20.8,.09,1.4,.15,cream);
        }
    }
    table(-10,18,10,2);
    k.screen(-10,1.69,18);
    for(let i=0;i<5;i++)box(-14+i*.46,1.35,18,.4,.46,.66,trim);
    for(const x of [8,13,18]){
        solid(x,17,4,1.1,3,trim);
        for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
            drum(x+i*.74,1.34,17+j*.78,.34,.48,x===8?0xff8170:x===13?accent:0xffe570,.55,0,7);
    }
    item('JUNIPER_RECEIPT',-8.6,1.2,18.4,.43,.12,.9);
    item('JUNIPER_PEARS',13,1.74,17.8,1.1,.34,.2);
    item('JUNIPER_BATTERIES',-7,1.28,.58,.7,.56,.22);
    item('JUNIPER_FREEZER',7,2,-20.77,1.1,.8,.09);
    item('JUNIPER_DEPOSITS',17,1.5,10.63,1.5,.38,.15);
});

export const createMillArchive = scene => room(scene,'Mill sound archive',0xff936a,0xe4bf8e,k=>{
    const {box,drum,dial,item,table,bench,shelves,pendant,solid,trim,accent,cream}=k;
    for(const x of [-21,-11,11,21])for(const z of [-14,0,14]){
        solid(x,z,.85,9.6,.85,accent);
        box(x,8,z,2,.5,1,trim);
        drum(x,1,z,.74,.32,trim);
    }
    for(const z of [-14,0,14])box(0,8.5,z,49,.55,1,trim);
    for(const x of [-16,16])for(const z of [-19,-9,5,11,17]) shelves(x,z,8,5);
    for(const x of [-6,6]) {
        table(x,9,5,3); bench(x,11.5,4);
        pendant(x,9,3.7);
        for(let i=0;i<6;i++)box(x-1.45,1.2+.16*i,9,1.2,.15,.83,i%2?cream:accent,.29,.08*i);
        solid(x,-5,4.5,2.6,2,trim);
        for(const s of [-1,1])dial(x+s,1.75,-3.93,.83,cream,-1.4*s);
        box(x,.55,-3.91,3.5,.37,.12,accent);
    }
    // A listening room with a turntable and two tall monitor stacks.
    k.rug(0,-17,17,12);
    table(0,-20,7,3);
    drum(0,1.2,-20,1.25,.14,cream);
    dial(0,1.26,-18.39,.34,accent,3);
    for(const x of [-6,6]){
        solid(x,-21,3,5,2.8,trim);
        for(const y of [1.4,3.65])drum(x,y,-19.53,1,.12,accent,.15,Math.PI/2,16);
    }
    bench(0,-13,6);
    item('MILL_TAPE',-6,.61,-3.75,1,.41,.2);
    item('MILL_BRICK',6,1.34,9,1.35,.43,.67);
    item('MILL_RECORD',0,1.3,-20,1.35,.08,1.35);
    item('MILL_INDEX',-16,1.42,11.57,1.1,.52,.18);
});

export const createStudio = scene => room(scene,'Redevelopment studio',0x70d9ff,0xb7b8ff,k=>{
    const {box,solid,table,bench,item,screen,pendant,accent,cream}=k;
    for(const s of [-1,1]){
        for(const z of [14,5,-4]){
            const x=s*15;
            table(x,z,11,2.6);
            box(x,1.52,z-1.2,11,1.4,.1,accent);
            for(const dx of [-3,3]){
                bench(x+dx,z+2,1.7);
                screen(x+dx,1.82,z-.35,1.85);
                box(x+dx,1.16,z+.66,1.5,.07,.51,cream);
                drumChair(x+dx,z+2);
            }
            pendant(x,z,5,.83);
        }
        solid(s*10,-17,.22,6,13,accent);
        for(const z of [-21,-17,-13])box(s*10,3,z,.4,6,.15,cream);
        k.shelves(s*17,-22,9,4);
    }
    function drumChair(x,z) { k.drum(x,.08,z,.73,.14,accent); }
    k.rug(0,0,12,11);
    table(0,0,9,6,1.1);
    for(let i=-3;i<=3;i++)for(const s of [-1,1]){
        const h=i===0 ? .35 : 1+Math.sin(i*2+s)*.7;
        box(i*1.2,1.1+h/2,1.45*s,.88,h,1.5,accent,.32);
    }
    table(0,-17,11,4);screen(0,4.4,-24.5,8);
    for(const x of [-4,-2,0,2,4])for(const s of [-1,1]){
        if(x!==0 || s<0)bench(x,-17+3*s,1.4,s);
    }
    solid(17,-14,4,1.58,3,cream);
    box(17,1.86,-14,3,.52,2,accent);
    for(let i=0;i<6;i++)box(17,1.02+i*.08,-12.26,2,.065,1,cream,.53);
    item('STUDIO_MODEL',0,1.36,2,1,.52,1);
    item('STUDIO_PRINT',17,1.6,-12.2,2,.08,1);
    item('STUDIO_MEETING',0,1.25,-16.2,1.2,.25,.7);
    item('STUDIO_INBOX',-15,1.34,14.5,.86,.44,.55);
});

export const createFactory = scene => room(scene,'Machine hall',0xffb042,0x8cc9e5,k=>{
    const {box,solid,table,drum,dial,item,accent,trim,cream}=k;
    for(const x of [-21,-18,18,21]) {
        drum(x,4,-20,1.36,8,trim);
        for(const y of [1,5,7])drum(x,y,-20,1.44,.21,accent);
        box(x,8.75,0,.38,.38,42,accent);
        k.block(x,-20,2.8,2.8);
    }
    for(const z of [-14,0,14]) {
        box(0,8.8,z,47,.7,.5,trim);
        for(const x of [-11,11]){
            solid(x,z,6,2.8,4,trim);
            dial(x,1.45,z+2.1,1.17,accent,x/5);
            for(const s of [-1,1]){
                drum(x+s*2,3.7,z,.57,1.8,cream);
                box(x+s*2,5.1,z,.36,2.8,.36,accent);
            }
            box(x,6.6,z,5.6,.4,1,trim);
            const head=new T.Mesh(new T.BoxGeometry(3,.64,2),new T.MeshBasicMaterial({color:accent,wireframe:true}));
            head.position.set(x,4,z);
            k.move(head,(m,t)=>{m.position.y=4.47+1.21*Math.sin(t*2+z);});
            k.pendant(x,z+4,6);
        }
    }
    for(const x of [-19,19])for(const z of [-6,9]) {
        table(x,z,6,3,1.22);
        for(let i=0;i<5;i++)drum(x-2+i,1.52,z,.41,.6,accent,.23,0,6);
    }
    for(const s of [-1,1])for(let i=0;i<20;i++)box(s*4,.04,-19+2*i,.65,.04,1,accent,.6,.35);
    solid(0,-21,9,1.6,3,trim);
    for(let i=-3;i<=3;i++)dial(i,1.2,-19.42,.33,cream,i*.32);
    item('HALL_PUNCH',-8.8,1.8,16.12,.8,1.1,.18);
    item('HALL_TAPE',0,1.84,-20,1.6,.46,.85);
    item('HALL_BELL',19,2.04,9,.8,.44,.6);
    item('HALL_PLATE',13.1,2,-11.88,1.2,.62,.18);
});
