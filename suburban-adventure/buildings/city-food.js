import * as T from 'three';

export function dining(k,type) {
    const {box,drum,line,solid,pendant,accent,trim,cream,booth,stool,steam,till,colors,find}=k;
    const lunch=type==='sandwich', dumplings=type==='dumplings', kitchen=type==='kitchen';
    const sushi=type==='sushi';
    for(const s of [-1,1]){
        for(const z of [-5,5,15]){
            const x=s*16;
            booth(x,z);
            for(const dx of [-1.1,1.1]){
                drum(x+dx,1.18,z,.73,.1,cream,.38);
                if(lunch)box(x+dx,1.39,z,1.15,.36,.52,trim,.57);
                else if(sushi)for(const i of [-1,0,1])drum(x+dx+i*.37,1.38,z,.17,.3,accent,.64);
                else {
                    drum(x+dx,1.44,z,.61,.45,dumplings?trim:cream,.29);
                    drum(x+dx,1.69,z,.51,.06,accent,.53);
                    for(const j of [0,.12])line(x+dx-.6,1.73,z+j,x+dx+.75,1.73,z+j+.38,cream);
                }
            }
        }
        k.shelves(s*17,-22,10,4,'bottles');
        solid(s*16,-15,9,1.33,3);
        for(let i=-2;i<=2;i++){
            const x=s*16+i*1.58;
            if(dumplings){
                for(let j=0;j<2+i%2;j++)drum(x,1.63+j*.62,-15,.72,.57,trim,.37);
            } else if(lunch||sushi){
                for(let j=-1;j<=1;j++)box(x,1.53,-15+j*.76,1.4,.37,.66,colors[(i+j+3)%6],.45);
            } else {
                drum(x,1.93,-15,.72,1.2,trim);
                drum(x,2.54,-15,.66,.08,accent,.53);
            }
        }
        if(!lunch&&!sushi)steam(s*16,dumplings?2.6:2.65,-15);
    }
    // Open pass, hanging curtain strips, prep station.
    till(0,-8,18);
    for(let i=-5;i<=5;i++){
        const x=i*1.65;
        box(x,6.2,-8,1.54,3,.1,i%2?accent:trim,.3);
        drum(x,5.73,-7.92,.42,.08,cream,.6,Math.PI/2,4+i%3);
    }
    solid(0,-21,14,1.42,4);
    box(0,6,-21,15,1.4,4,trim);
    box(0,8,-21,5,3,3,trim);
    for(const x of [-5,-2.5,0,2.5,5]){
        if(lunch){
            for(let j=0;j<4;j++)box(x,1.59+j*.31,-21,1.9,.29,.64,cream,.52,Math.sin(j)*.2);
        }else{
            drum(x,1.71,-21,1,.55,accent);
            if(!sushi)steam(x,2,-21);
        }
    }
    if(sushi){
        // Two straight runs joined by semicircles. A continuous loop at constant speed.
        solid(0,6,15,1.37,4,accent);
        const arc=1.45*Math.PI,lap=24+2*arc;
        for(let i=0;i<13;i++){
            const plate=new T.Group();
            const base=new T.Mesh(new T.CylinderGeometry(.68,.68,.1,12),new T.MeshBasicMaterial({color:colors[i%6]}));
            const roll=new T.Mesh(new T.BoxGeometry(.81,.33,.44),new T.MeshBasicMaterial({color:cream,wireframe:true}));
            roll.position.y=.22;plate.add(base,roll);
            k.move(plate,(m,t)=>{
                const d=(t*2+i*lap/13)%lap,side=d<lap/2?1:-1,u=d%(lap/2);
                const a=Math.max(0,u-12)/1.45;
                m.position.set(side*(Math.min(u,12)-6+1.45*Math.sin(a)),1.44,6+side*1.45*Math.cos(a));
                m.rotation.y=side>0?a:a+Math.PI;
            });
        }
        for(const x of [-6,-3,3,6])stool(x,10);
    } else if(dumplings||lunch){
        for(const x of [-6,6]){
            k.table(x,7,5,3);
            pendant(x,7);
            for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
                drum(x+i*.85,1.33,7+j*.79,.33,.41,lunch?colors[i+2]:cream,.55,0,7);
        }
    } else {
        for(const x of [-7,-4,0,4,7])stool(x,-5);
        k.rug(0,10,7,16);
        for(let i=-2;i<=2;i++) {
            const x=i*4;
            pendant(x,9,5.1,1.06,accent);
            drum(x,5.85,9,1,1.35,kitchen?trim:accent,.53,0,12);
        }
    }
    find(0,2,1.5,-7.26);
    find(1,-14.64,1.24,14.02);
    find(2,16,1.46,-13.82);
    find(3,0,1.54,-19.48);
}

export function cafe(k,type) {
    const {solid,box,drum,table,bench,pendant,accent,trim,cream,colors,find}=k;
    const tea=type==='bubble_tea',bakery=type==='bakery',vinyl=type==='vinyl_coffee';
    k.till(-10,-5,16);
    k.shelves(-14,-22,12,4,tea?'boxes':'bottles');
    for(const x of [-17,-10,-3]){
        solid(x,-14,5,1.35,3,trim);
        if(bakery){
            box(x,3.02,-14,4.9,3.34,3,accent);
            for(const y of [2,3,4])box(x,y,-12.47,4.5,.67,.09,cream,.38);
        }else if(tea){
            for(let i=-1;i<=1;i++){
                drum(x+i*1.49,2.91,-14,.68,3.12,colors[i+1],.42);
                box(x+i*1.49,1.75,-13.16,.26,.43,.61,cream);
            }
        }else{
            box(x,2.92,-14,4.6,1.57,2,accent);
            k.dial(x,3,-12.9,.48,cream,.44);
            for(const dx of [-1.4,1.4]){
                drum(x+dx,1.65,-13.65,.32,.6,cream);
                drum(x+dx,2.02,-13.65,.105,.4,trim);
            }
            k.steam(x+1.4,2,-13.65);
        }
        pendant(x,-10);
    }
    for(const z of [5,14]){
        k.booth(16,z);
        if(bakery){
            solid(-11,z,12,1.1,4);
            for(let i=-4;i<=4;i++)for(const dz of [-1,0,1]){
                const x=-11+i*1.3;
                drum(x,1.31,z+dz,.45,.42,trim,.5);
                drum(x,1.56,z+dz,.36,.12,colors[(i+4)%6],.6);
            }
        } else k.booth(-14,z);
    }
    if(vinyl){
        for(const x of [7,20])k.speaker(x,-20);
        table(13,-13,12,4);
        k.deck(10,-13);k.deck(16,-13);
        for(const x of [9,17])k.shelves(x,-23,7,3);
        k.posters(13,-24.5,4);
    } else {
        table(13,-13,12,4);
        for(const x of [10,13,16])bench(x,-9,2);
        for(const x of [10,16])k.screen(x,1.85,-13);
        k.shelves(13,-22,16,4);
    }
    if(tea){
        // Oversized suspended cup with a striped straw.
        drum(0,6,6,2.2,4,accent,.26);
        drum(0,8,6,2.4,.21,cream);
        box(.9,8.9,6,.48,2,.48,trim,.68,0,-.32);
        for(let i=0;i<15;i++)drum(2.22*Math.sin(i),4.53+.39*(i%3),6+2.22*Math.cos(i),.26,.43,trim,.53);
    } else {
        k.rug(0,7,5,24);
        for(const z of [1,8,15])pendant(0,z,5.7,1.2);
    }
    find(0,-9,1.5,-4.4);find(1,14.78,1.25,14);
    find(2,13,1.25,-11.46);find(3,-10,1.54,-12.7);
}
