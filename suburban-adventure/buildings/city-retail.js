export function retail(k,type){
    const {box,solid,drum,table,bench,pendant,shelves,trim,accent,cream,colors,find}=k;
    const book=type==='bookshop',garden=type==='garden',hardware=type==='hardware';
    const pharmacy=type==='pharmacy',market=type==='bodega',glass=type==='smoke_shop';
    const lanes=book?[-19,-9,9,19]:[-15,15];
    for(const x of lanes)for(const z of [-10,0,10]){
        if(book){
            shelves(x,z,7,5);
            box(x,5,z,3,.74,.16,accent,.5);
        }else if(garden||glass){
            table(x,z,11,3);
            for(let j=-3;j<=3;j++){
                const cx=x+j*1.5,h=1+.46*Math.sin(j+z+x);
                drum(cx,1.61,z,.59,.98,trim,.43);
                if(garden){
                    for(let i=-2;i<=2;i++)box(cx+i*.26,2+h/2,z,.22,h+.61,.37,colors[Math.abs(i)],.48,0,-i*.36);
                    drum(cx,2.53+h,z,.36,.47,cream,.6,0,5);
                }else{
                    drum(cx,2.1+h*.5,z,.21,h,colors[(j+3)%6],.43);
                    drum(cx,2.1+h,z,.39,.21,cream);
                }
            }
            if(glass)for(const s of [-1,1])box(x+s*5.45,2.55,z,.1,3,3,accent);
            if(glass)box(x,4,z,11,.11,3,accent);
        }else if(hardware){
            solid(x,z,13,3.6,.35,trim);
            for(let i=-5;i<=5;i++){
                const cx=x+i*1.1;
                box(cx,2.12,z+.36,.16,1.66,.14,cream,.44,0,i%2*.21);
                drum(cx,2.98,z+.36,.35,.16,accent,.4,Math.PI/2,6);
                box(cx,.57,z+.44,.92,.65,.9,colors[Math.abs(i)],.28);
            }
        }else shelves(x,z,13,4,market&&z!==0?'bottles':'boxes');
        pendant(x,z,5.8,1.1);
    }
    k.till(0,-17,14);
    if(pharmacy){
        box(0,5,-24.31,6,1.65,.28,accent,.76);
        box(0,5,-24.14,1.65,6,.28,accent,.76);
        for(const x of [-5,5])bench(x,13,4);
    } else if(market){
        for(const x of [-6,6]){
            solid(x,6,4,1,5,trim);
            for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
                drum(x+i*.72,1.33,6+j*.85,.34,.66,colors[(i+j+6)%6],.48,0,7);
        }
    } else if(garden){
        for(const z of [-12,0,12])for(const s of [-1,1]){
            box(s*3,3,z,.22,6,.22,cream);
            k.block(s*3,z,.22,.22);
            for(let i=0;i<9;i++)drum(3*s*Math.cos(i*.19),6+2*Math.sin(i*.19),z,.42,.78,colors[i%3],.44,Math.PI/2,6);
        }
    } else if(book){
        bench(0,5,5);table(0,1,4,2,.82);
        for(let i=0;i<7;i++)box(0,.93+i*.2,1,1.41,.19,1,colors[i%6],.32,i*.22);
    } else if(hardware){
        for(const x of [-5,5]){
            solid(x,5,3,1.26,8);
            for(let i=0;i<6;i++)box(x,1.4+i*.27,5,1.85,.25,7.84,cream,.36);
        }
    } else{
        for(const z of [-5,4,13])for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            pendant(2.5*Math.sin(a),z+2.5*Math.cos(a),4.5+Math.cos(a),.55,colors[i%6]);
        }
    }
    for(const x of [-15,15])shelves(x,-22,12,4,book?'books':'boxes');
    k.dial(0,pharmacy?7.9:5,-23.79,1.1,cream,-.18);
    const offset=glass||garden?1.18:.73;
    find(0,0,1.56,-16.4);find(1,lanes[0],1.42,10+offset);
    find(2,lanes.at(-1),1.64,offset);find(3,-15,1.56,-21.39);
}

export function fashion(k,type){
    const {solid,box,drum,table,pendant,accent,cream,trim,colors,find}=k;
    k.till(0,-17,12);
    k.posters(0,-24.5,12);
    for(const s of [-1,1]){
        const x=s*14;
        for(const z of [-9,1,11]){
            pendant(x,z);
            if(type==='vintage'){
                for(const dx of [-5,5])box(x+dx,1.8,z,.17,3.6,.17,cream);
                box(x,3.6,z,10.3,.18,.17,cream);
                k.block(x,z,10.4,1.9);
                for(let i=0;i<14;i++){
                    const cx=x-4.55+i*.7,c=colors[i%6];
                    k.line(cx,3.6,z,cx,3.16,z);
                    box(cx,2.11,z,.32,2.13,.98,c,.32,.42);
                    box(cx,2.89,z,.34,.51,1.8,c,.42,.42);
                    if(i%3===0)box(cx,1.02,z,.38,1.31,.99,c,.33,.42);
                }
            }else{
                solid(x,z,3,1,5,trim);
                box(x,1.43,z-2,3,1.36,1,accent,.41,0,0,-.41);
                for(const dx of [-1.66,1.66])box(x+dx,1.14,z,.38,.33,2.7,accent);
                table(x+5*s,z,3,2);
                for(let i=0;i<6;i++)drum(x+5*s-1+i*.4,1.46,z,.18,.68,colors[i],.6);
                k.stool(x-3*s,z);
            }
        }
        k.shelves(x,-21,9,4,'boxes');
        table(s*6,15,5,3);
        for(let i=0;i<6;i++)box(s*6+1,1.21+i*.18,15,1.4,.18,1.2,colors[i],.39,.08*i);
    }
    k.rug(0,0,6,29);
    if(type==='tattoo'){
        for(let j=0;j<2;j++)for(let i=0;i<24;i++){
            const a=i*Math.PI/12;
            box(2.6*Math.cos(a),6+1.5*Math.sin(a),4+j*.17,.84,.15,.15,j?trim:accent,.7,0,a+Math.PI/2);
        }
        k.line(0,7.5,4,0,10,4);
        k.dial(0,6,4.26,.76,accent,.75);
    }else{
        for(const x of [-5,5])for(const z of [-5,5])k.bench(x,z,4);
        k.dial(0,6,-23.86,1.55,cream,-.16);
    }
    find(0,0,1.54,-16.47);find(1,-6,1.25,15);
    find(2,6,1.23,15);find(3,14,1.56,-20.39);
}

export function laundry(k){
    const {box,solid,table,bench,pendant,accent,trim,cream,find}=k;
    for(const side of [-1,1]){
        for(const z of [-16,-4,8]){
            for(let i=0;i<4;i++){
                const x=side*(8+i*4);
                solid(x,z,3.9,4,3,trim);
                k.dial(x,1.81,z+1.57,1.43,accent,side*(1.8+i*.5));
                box(x,3.57,z+1.59,3.36,.41,.18,cream);
                box(x+1.1,3.57,z+1.75,.68,.26,.18,accent,.64);
            }
            pendant(side*14,z+3,5,1.35);
        }
        bench(side*14,17,10);
        k.shelves(side*14,-23,9,3,'boxes');
    }
    for(const z of [-10,2,14]){
        table(0,z,6,3);
        for(let j=0;j<6;j++)box(-1.6,1.25+j*.26,z,1.6,.26,1.5,k.colors[j],.32,.06*j);
    }
    k.dial(0,5,-24,2.5,cream,-.32);
    find(0,1,1.21,14);find(1,-16,3.52,9.83);find(2,12,2,-2.22);find(3,1,1.35,-10);
}
