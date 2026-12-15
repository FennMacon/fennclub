import * as T from 'three';
import {roomKit} from './room-kit.js';

// Low furniture and open frames leave the orbit visible through the shop walls.
export function galaxyDetails(root){
    const k=roomKit(root,0xff883b,0xff86bd);
    const {box,drum,line,block,item,cream,trim,accent,mint}=k;
    const icing=[trim,0xafe6ff,cream,accent,0xc8acff];
    for(const x of [-1.3,1.3])box(x,1.67,24.65,.12,3.34,.16,mint,.62);
    box(0,3.39,24.65,2.72,.15,.16,mint,.62);
    // A comet trail points from the entrance to the inlaid orbit.
    for(let i=0;i<17;i++){
        const x=Math.sin(i*.3)*1.36,z=5.7+i*.8;
        drum(x,.033,z,i%4===0 ? .22 : .082,.044,icing[i%5],.47,0,4);
        if(i%4===0)line(x-.46,.052,z,x+.46,.052,z,cream);
    }
    // Inlaid orbit paths under the floating display.
    for(const r of [3.6,4,4.6])for(let i=0;i<72;i++){
        const a=i*Math.PI/36,b=a+Math.PI/36;
        line(r*Math.cos(a),.026,r*Math.sin(a),r*Math.cos(b),.026,r*Math.sin(b),r===4?accent:trim);
        if(r===4&&i%9===0)drum(r*Math.cos(a),.04,r*Math.sin(a),.19,.04,cream,.68,0,4);
    }
    for(const side of [-1,1]){
        for(const z of [-18,-8,2,12,22]){
            const x=side*24.55;
            for(const y of [1.4,7.4])line(x,y,z-4.85,x,y,Math.min(24.6,z+4.85),trim);
            line(x,1.4,z-4.85,x,7.4,z-4.85,accent);
        }
        for(const z of [7,17]){
            const x=side*8;
            k.pendant(x,z,4.72,.96,trim);
            for(let j=0;j<12;j++){
                const a=j*Math.PI/6;
                drum(x+1.21*Math.cos(a),4.55,z+.77*Math.sin(a),.1,.19,icing[j%5],.7);
            }
        }
        // Espresso pressure dials and steam wands.
        const x=side*8;
        k.dial(x,2.29,-14.42,.34,cream,side*.38);
        line(x+.47,1.87,-14.4,x+.6,1.48,-14.2,cream);
        drum(x-.26,1.48,-14.21,.19,.42,trim);
    }

    // Three separate stations for payment, the pastry case and drink pickup.
    for(const x of [-8,0,8]){
        if(x!==0)block(x,-15,6,2); // The interactive center counter supplies its own bounds.
        box(x,.59,-15,5.92,1.16,1.91,accent,.31);
        box(x,1.21,-15,6.09,.1,2.14,cream,.43);
        for(const y of [.28,.48])box(x,y,-14.02,5.96,.09,.07,trim,.61);
    }
    for(const x of [-9.8,-6.2,6.2,9.8])k.pendant(x,-15,4.16,.65,accent);
    for(const y of [1.31,1.89]){
        box(0,y,-15,5.85,.08,1.4,trim,.28);
        for(let i=-3;i<=3;i++){
            const x=i*.79;
            const c=icing[(i+3+(y>1.5?2:0))%5];
            for(let j=0;j<12;j++){
                const a=j*Math.PI/6;
                box(x+.24*Math.cos(a),y+.17,-15+.24*Math.sin(a),.16,.21,.21,c,.55,-a);
            }
        }
    }
    box(0,2.61,-15,6,.13,1.48,cream,.61);
    // Kayla's flour-dusted prep area, opposite the coffee urns.
    k.table(-14,-21,11,3.4);
    for(let i=0;i<6;i++){
        box(-17.7,1.26+i*.27,-21,2.55,.25,1.8,i%2?cream:trim,.31,.055*i);
        line(-18.57,1.31+i*.27,-20.04,-17,1.31+i*.27,-20.04,accent);
    }
    drum(-10.4,1.66,-21,.97,1,cream);
    box(-10.4,2.24,-22,.62,2.35,.63,accent);
    box(-10.4,3.34,-21.4,1,.68,2.4,accent,.44);
    drum(-10.4,2.64,-21,.1,.92,cream);
    const whisk=new T.Mesh(new T.TorusGeometry(.41,.05,5,12),new T.MeshBasicMaterial({color:mint}));
    whisk.position.set(-10.4,2.33,-21);
    k.move(whisk,(m,t)=>m.rotation.y=t*3.3);
    item('DONUT_RECIPE',-14,1.19,-20,1.2,.13,.91);
    item('DONUT_CHOIR',-19,1.34,9,.94,.26,.62);
    item('DONUT_MAP',8,.86,17,.96,.11,.77);
    item('DONUT_ORDER',-8,.85,17,.83,.1,.56);
    item('DONUT_DAWN',15,3.21,-23.5,.77,.25,.49);
    // Stock for the morning rush. No overhead canopy across the windows.
    block(12,-23.5,9,1.6);
    block(0,-24,12,1.5);
    block(-19,9.6,6.6,3);
    block(17,-8,4,1.2);
    block(23,22,1.24,1.24);
    return k;
}
