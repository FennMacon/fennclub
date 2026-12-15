export function depot(k,type){
    const {box,solid,drum,table,pendant,wheel,accent,trim,cream,colors,find}=k;
    const parcel=type==='parcel',bike=type==='bike';
    k.till(0,-16,14);
    for(const s of [-1,1]){
        k.shelves(s*16,-22,12,4,'boxes');
        for(const z of [-6,8]){
            const x=s*14;
            pendant(x,z,6,1.43);
            if(parcel){
                solid(x,z,14,1.1,4);
                for(let i=-8;i<=8;i++)box(x+i*.8,1.18,z,.64,.14,3.8,trim);
                for(let i=-2;i<=2;i++){
                    const cx=x+i*2.65,h=1.54+Math.sin(i);
                    box(cx,1.25+h/2,z,2.3,h,2,colors[i+2],.25);
                    box(cx,1.25+h/2,z,.34,h+.03,2.04,cream,.47);
                    box(cx+.63,1.25+h/2,z+1.02,.59,.4,.08,cream,.74);
                }
            }else if(bike){
                table(x,z,10,3);
                for(const dx of [-3,3])wheel(x+dx,2.62,z,1.48,dx<0?-.48:0);
                const frame=[[-3,2.62],[-1,4.92],[1.91,5.2],[0,2.62],[-3,2.62]];
                for(const [a,b] of [...frame.slice(1).map((p,i)=>[frame[i],p]),
                    [[0,2.62],[-1.41,5.55]],[[3,2.62],[1.55,5.96]]]){
                    const dx=b[0]-a[0],dy=b[1]-a[1];
                    box(x+(a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy),.14,.14,accent,.67,0,Math.atan2(dy,dx));
                }
                box(x-1.4,5.61,z,1.14,.23,.51,trim);
                box(x+1.55,5.96,z,.22,.17,2.1,cream);
                k.dial(x,2.62,z+.18,.6,trim,-.65);
            }else{
                solid(x,z,13,1,6,trim);
                for(const dx of [-5.8,5.8])box(x+dx,3,z,.51,6,.55,cream);
                box(x,3.44,z,10,1.81,4,accent,.31);
                box(x-.55,5.12,z,5.6,1.56,3.91,trim);
                for(const dx of [-3,3])for(const side of [-1,1]){
                    drum(x+dx,2.79,z+2*side,1.26,.44,trim,.11,Math.PI/2,16);
                    if(side>0)wheel(x+dx,2.79,z+2.24,.76);
                }
                for(const dx of [-1.77,.68])box(x+dx,5.12,z+1.98,2.24,1.19,.13,cream,.24);
            }
        }
        table(s*13,17,9,3);
        for(let i=0;i<7;i++)box(s*13-3+i*.46,1.25,17,.29,.26,1.27,colors[i%6],.46,.2);
    }
    for(let i=0;i<9;i++)for(const s of [-1,1])box(s*5,.03,-10+i*3,.39,.04,1.73,accent,.7);
    k.dial(0,5,-24,2,cream,-.15);
    find(0,0,1.53,-15.6);find(1,-12,1.28,17);find(2,14,1.23,17);find(3,16,1.43,-21.35);
}

export function apartment(k){
    const {solid,box,drum,table,bench,pendant,shelves,trim,cream,find}=k;
    for(const s of [-1,1]){
        for(const x of [4,21])solid(s*x,0,7.72,8,.34);
        for(const z of [-18,-3])solid(0,z,.34,8,z===-3?6:14);
        for(const z of [-12,12])pendant(13*s,z,4.4);
    }
    // Moving day. The front room doubles as a practice space.
    k.rug(-12,11,18,14);
    bench(-13,16,11);bench(-13,17.4,11,-1);
    table(-13,12,7,3,.82);
    k.speaker(-20,4);k.speaker(-6,4);
    table(-13,5,8,3);k.deck(-13,5);
    for(let i=0;i<7;i++){
        const x=7+i*2.4,z=7+(i%2)*3;
        solid(x,z,2.24,1.8,2,trim);
        box(x,1.81,z,.37,.04,2,cream,.7);
        if(i%3===0)box(x,2.6,z,1.96,1.6,2,cream);
    }
    solid(-13,-18,10,1.14,11);
    box(-13,1.45,-21,8,.62,2.28,cream);
    for(let i=0;i<7;i++)box(-13,1.24,-19+i,10,.18,.98,k.colors[i%6],.27);
    shelves(-15,-5,13,4);
    solid(13,-22,19,1.37,4,trim);
    for(const x of [7,10])for(const z of [-21,-23])drum(x,1.44,z,.81,.12,cream);
    solid(20,-16,4,6,4);
    box(18.67,3,-13.94,.21,2,.19,cream);
    table(11,-10,9,4);
    for(const x of [8,14])for(const s of [-1,1])bench(x,-10+s*3,2,s);
    k.dial(13,5,-24,1.6,cream,-.1);
    find(0,7,3.51,7);find(1,-13,.95,12);find(2,-15,1.52,-4.36);find(3,11,1.23,-9);
}
