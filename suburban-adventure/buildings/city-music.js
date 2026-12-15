import * as T from 'three';

function band(k,z) {
    const {box,drum,line,accent,trim,cream}=k;
    for(const x of [-9,9])k.speaker(x,z);
    for(const x of [-5,5]){
        drum(x,.1,z+2,.6,.2,trim);
        line(x,0,z+2,x,3,z+2,cream);
        line(x,3,z+2,x+.72,2.7,z+2,cream);
        box(x+.74,2.69,z+2,.55,.21,.21,accent);
        k.block(x,z+2,1,1);
    }
    drum(0,1.48,z,1.48,2,accent,.35,Math.PI/2,16);
    drum(0,1.48,z+1.02,1.16,.08,cream,.48,Math.PI/2,16);
    k.block(0,z,6.8,3);
    for(const x of [-1,1]){
        drum(x,3.16,z,.81,.81,trim,.22);
        drum(x*2.68,1.84,z,.85,.8,accent,.22);
        drum(x*2.68,2.1,z-.86,.07,4.2,cream);
        drum(x*2.68,4.2,z-.86,1.15,.09,cream,.67);
    }
    for(let i=-6;i<=6;i++){
        const bar=new T.Mesh(new T.BoxGeometry(.8,1,.21),new T.MeshBasicMaterial({color:k.colors[Math.abs(i)%6]}));
        k.move(bar,(m,t)=>{
            m.scale.y=.3+2.25*Math.abs(Math.sin(2.45*t+i*1.59)*Math.cos(t+i));
            m.position.set(i*1.3,5.8+m.scale.y/2,z-3);
        });
    }
}

export function venue(k,type){
    const {box,solid,drum,table,bench,pendant,accent,trim,cream,find}=k;
    const practice=type==='rehearsal',arcade=type==='arcade_bar';
    if(practice||type==='music_club'){
        band(k,-17);
        k.rug(0,-16,23,10);
        for(const s of [-1,1]){
            k.posters(s*16,-24.5,4);
            for(let i=0;i<8;i++)box(s*13,4,-20+i,1.2,8,.92,i%2?trim:accent,.19);
            k.block(s*13,-16.5,1.2,8);
            for(const z of [-8,2,14])pendant(17*s,z,5.4,1.25);
        }
        table(0,8,10,4);
        for(let i=-6;i<=6;i++){
            const x=i*.65;
            box(x,1.18,8,.13,.1,2.18,trim);
            box(x,1.31,8+Math.sin(i)*.8,.42,.19,.33,accent,.52);
            drum(x,1.28,6.46,.22,.32,cream);
        }
        if(practice){
            for(const s of [-1,1]){
                bench(s*14,15,10);
                for(const z of [-5,3]){
                    solid(s*17,z,8,1.3,2);
                    for(let i=0;i<30;i++){
                        const x=s*17-3.48+i*.24;
                        box(x,1.39,z,.21,.18,1.86,cream,.68);
                        if(![2,6].includes(i%7))box(x+.12,1.56,z-.37,.14,.19,1.12,trim);
                    }
                }
            }
        } else {
            for(const z of [-4,5,15])k.booth(-17,z);
            k.till(16,2,12);
            for(const x of [12,15,18,21])k.stool(x,5);
            k.shelves(17,-7,10,4,'bottles');
            for(const x of [-7,0,7])pendant(x,-5,6.8,1.28);
        }
        find(0,0,1.47,9.36);find(1,0,1.42,-15.81);
        find(2,-9,1.45,-15.6);find(3,practice?17:16,practice?1.73:1.52,practice?3:2.72);
        return;
    }
    k.till(0,-12,20);
    for(const x of [-8,-4,0,4,8])k.stool(x,-9.2);
    for(const x of [-15,15])k.shelves(x,-22,12,5,'bottles');
    k.posters(0,-24.5);
    if(arcade){
        for(const x of [-18,-11,11,18])for(const z of [-4,4,12]){
            solid(x,z,4,1.27,3,trim);
            box(x,2.83,z-.38,4,3.16,2.18,accent);
            box(x,4.41,z,4.25,.69,3,trim,.42);
            box(x,2.85,z+.75,3.48,2.24,.13,0x151834);
            box(x,1.66,z+1,4,.24,1.43,trim);
            drum(x-.9,2,z+1.3,.09,.51,cream);
            drum(x-.9,2.3,z+1.3,.19,.19,accent,.73);
            for(let i=0;i<3;i++)drum(x+.4+i*.45,1.84,z+1.35,.16,.11,k.colors[i],.72);
            for(const dx of [-1.4,1.4])box(x+dx,2.85,z+.85,.11,.64,.06,cream,.8);
            const pixel=new T.Mesh(new T.BoxGeometry(.23,.23,.09),new T.MeshBasicMaterial({color:k.mint}));
            k.move(pixel,(m,t)=>m.position.set(x+1.31*Math.sin(t*2+x),2.85+.76*Math.sin(t*3+z),z+.87));
        }
        k.rug(0,6,10,27);
        for(const z of [-3,5,13])pendant(0,z,4.55,1.45);
    }else{
        for(const z of [0,12]){
            k.booth(-16,z);
            table(13,z,11,6,1.3);
            box(13,1.34,z,10.7,.1,5.7,0x52d5a5,.38);
            for(const s of [-1,1])for(const dx of [-5,0,5])drum(13+dx,1.41,z+2.56*s,.29,.08,trim);
            for(let i=0;i<10;i++)drum(15.7-i%4*.4,1.58,z+Math.floor(i/4)*.42,.19,.4,k.colors[i%6],.67);
            pendant(13,z,4,1.55);
        }
        solid(0,4,4,3,2,accent);
        k.dial(0,3,5,2,trim,1.1);
        for(let i=0;i<8;i++)box(-1.4+i*.4,1,5.1,.3,1.25,.12,cream,.5);
    }
    find(0,1,1.53,-11.42);find(1,-15,1.68,-21.36);
    if(arcade){find(2,11,4.41,13.62);find(3,-18,1.62,-2.16);}
    else{find(2,12,1.49,14.53);find(3,0,1.46,5.29);}
}

export function records(k){
    const {table,box,drum,solid,pendant,trim,accent,colors,find}=k;
    k.posters(0,-24.4,11);
    for(const s of [-1,1]){
        k.speaker(s*10,-18);
        k.shelves(s*18,-18,8,5);
        for(const z of [-6,3,12]){
            const x=s*13;
            solid(x,z,14,1.2,3,trim);
            for(let i=-3;i<=3;i++){
                const cx=x+i*1.9;
                for(let j=0;j<5;j++)box(cx,1.92,z+j*.47-1,1.74,1.55,.14,colors[(i+3+j)%6],.38,0,0,-.14);
                drum(cx,1.96,z+1.07,.56,.11,colors[(i+3)%6],.55,Math.PI/2,6+i);
            }
            pendant(x,z);
        }
    }
    table(0,-16,12,4);
    k.deck(-3,-16);k.deck(3,-16);
    for(const z of [0,10]){
        drum(0,6,z,2.52,.2,accent,.18,Math.PI/2,24);
        k.dial(0,6,z+.15,.93,trim,-1.2);
        k.line(0,8.5,z,0,10,z);
    }
    find(0,-13,2,13.22);find(1,13,1.72,4.3);find(2,0,1.21,-15);find(3,18,2,-17.39);
}
