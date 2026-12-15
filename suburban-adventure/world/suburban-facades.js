import * as T from 'three';

const cream=0xffe2ac, ice=0x99e9ee, pink=0xff78bb, gold=0xffb452, mint=0x89efbe;
const palettes={
    convenience:[0xff575a,mint], pizza:[0xff7053,0xa1df86], clothing:[0xbc99ff,pink],
    drycleaner:[ice,0x89acff], coffee:[pink,0xff973c], flowers:[0xca9aff,mint],
    shop:[mint,cream], modern:[ice,0xadadff], brick:[0xf29065,cream], industrial:[gold,ice],
    hospital:[mint,ice], groton_church:[cream,0xd4a4ff], groton_townhall:[0xe08268,cream],
    groton_colonial:[cream,0x86accd]
};

// Local +Z faces the street. Batch all the trim, masonry and glass separately
// so small details cost vertices rather than a draw call per piece.
function facadeKit(group) {
    const lines=[],walls=[],glass=[];
    function path(color,...points) {
        for(let i=1;i<points.length;i++)lines.push([color,points[i-1],points[i]]);
    }
    function panel(color,a,b,c,d,lit=false) {
        const batch=lit?glass:walls;
        batch.push([color,a,b,c],[color,a,c,d]);
    }
    function rect(color,x,y,w,h,z,lit=false) {
        panel(color,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],lit);
    }
    function frame(color,x,y,w,h,z=.06) {
        path(color,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],[x-w/2,y-h/2,z]);
    }
    function arc(color,x,y,r,ry=r,z=.1,start=0,end=2*Math.PI) {
        path(color,...Array.from({length:25},(_,i)=>{
            const a=start+(end-start)*i/24;
            return [x+r*Math.cos(a),y+ry*Math.sin(a),z];
        }));
    }
    function label(text,color,x,y,w,h,z,font='bold 76px monospace') {
        const canvas=document.createElement('canvas');
        canvas.width=1024;canvas.height=112;
        const ctx=canvas.getContext('2d');
        ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle='#'+color.toString(16).padStart(6,'0');
        ctx.fillText(text,512,56,990);
        const map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;
        const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.25}));
        sign.name='Lettering:'+text;
        sign.position.set(x,y,z);
        group.add(sign);
    }
    function finish() {
        for(const batch of [walls,glass,lines]) {
            if(!batch.length)continue;
            const positions=[],colors=[],tint=new T.Color();
            for(const [color,...points] of batch) {
                tint.setHex(color);
                for(const point of points) {
                    positions.push(...point);
                    colors.push(tint.r,tint.g,tint.b);
                }
            }
            const geometry=new T.BufferGeometry();
            geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
            geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
            const mesh=batch===lines?new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true})):
                new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
            if(batch===glass) {
                mesh.userData.windowPane=true;
                mesh.userData.tintedGlass=true;
            }
            group.add(mesh);
        }
    }
    return {path,panel,rect,frame,arc,label,finish};
}

function storefront(k,style,name,w,h,a,b) {
    const {path,rect,frame,panel,arc,label}=k;
    const striped=['pizza','flowers','shop'].includes(style);
    const awning=striped?1.22:.78;
    if(style==='shop') {
        for(let i=-2;i<=2;i++) {
            frame(b,i*1.54,5.38,1.24,1.13);
            rect(0x284554,i*1.54,5.38,1.21,1.1,.02,true);
            path(a,[i*1.54,4.82,.09],[i*1.54,5.95,.09]);
        }
    }
    const y=3.22;
    const count=striped?19:1;
    for(let i=0;i<count;i++) {
        const x=w*(i/count-.5),end=x+w/count;
        const color=striped?(i%2?0x695a52:new T.Color(a).multiplyScalar(.32).getHex()):0x263045;
        panel(color,[x,y,0],[end,y,0],[end,2.88,awning],[x,2.88,awning]);
        rect(color,(x+end)/2,2.8,w/count,.16,awning);
        if(striped)arc(i%2?cream:a,(x+end)/2,2.73,w/count/2,.11,awning+.01,Math.PI,2*Math.PI);
    }
    frame(a,0,2.8,w,.16,awning+.015);
    frame(b,0,h-.06,w-.2,.12,.05);
    const font={
        pizza:'italic bold 92px Georgia',clothing:'italic 78px Georgia',flowers:'italic 82px Georgia',
        coffee:'900 80px sans-serif',convenience:'italic 900 88px sans-serif',shop:'bold 75px Georgia'
    }[style];
    label(['coffee','drycleaner','shop'].includes(style)?name.toUpperCase():name,a,0,3.86,w-.8,1.1,.09,font);
    const span=w/2-1.95;
    for(const s of [-1,1]) {
        const x=s*(1.48+span/2);
        rect(0x254055,x,1.64,span,2.12,.024,true);
        frame(b,x,1.64,span,2.12);
        frame(a,x,.41,span+.12,.12);
        for(const dx of [-.32,.32])path(b,[x+span*dx,.58,.065],[x+span*dx,2.7,.065]);
        if(style==='convenience'||style==='shop') {
            for(let j=0;j<3;j++) {
                const y=.82+.48*j;
                path(b,[x-span*.48,y,.08],[x+span*.48,y,.08]);
                for(let i=-5;i<=5;i++) {
                    const height=.18+.06*((i+6+j)%4);
                    rect([cream,a,b,gold][(i+5+j)%4],x+i*span/12,y+height/2,span/19,height,.1);
                }
            }
            for(const dy of [0,.13,.26])rect(dy?a:b,x,2.17+dy,span,.069,.11);
        } else if(style==='coffee') {
            arc(a,x,1.65,.7);arc(b,x,1.65,.29);arc(cream,x,1.65,1.33,.25,.12);
            for(const [dx,dy] of [[-.98,.55],[1,-.48],[.8,.78]]) {
                path(b,[x+dx-.1,1.65+dy,.13],[x+dx+.1,1.65+dy,.13]);
                path(b,[x+dx,1.55+dy,.13],[x+dx,1.75+dy,.13]);
            }
        } else if(style==='pizza') {
            path(gold,[x-.8,2.18,.1],[x,1,.1],[x+.8,2.18,.1],[x-.8,2.18,.1]);
            arc(cream,x,2.18,.8,.14,.1,0,Math.PI);
            for(const [dx,y] of [[-.31,2],[.25,1.91],[0,1.52]])arc(a,x+dx,y,.1);
            for(let i=0;i<18;i++)rect(i%2?a:cream,x+span*((i+.5)/18-.5),.74,span/18,.22,.1);
        } else if(style==='drycleaner') {
            for(const dx of [-.65,.65]) {
                frame(cream,x+dx,1.46,1.2,1.53);
                arc(a,x+dx,1.38,.47);arc(b,x+dx,1.38,.37);
                arc(cream,x+dx,1.38,.3,.24,.12,Math.PI,1.6*Math.PI);
                rect(a,x+dx,2,.77,.064,.1);
            }
        } else if(style==='clothing') {
            path(cream,[x-1.34,2.5,.09],[x+1.34,2.5,.09]);
            for(const dx of [-.86,0,.86]) {
                const u=x+dx,c=dx?b:cream;
                path(c,[u,2.5,.1],[u,2.27,.1],[u-.36,2.08,.1],[u-.22,1.72,.1],
                    [u-.34,dx?1.27:.93,.1],[u+.34,dx?1.27:.93,.1],[u+.22,1.72,.1],[u+.36,2.08,.1],[u,2.27,.1]);
                path(c,[u-.21,1.72,.1],[u+.21,1.72,.1]);
            }
        } else if(style==='flowers') {
            for(let i=-3;i<=3;i++) {
                const u=x+i*.49,top=1.5+.6*Math.cos(i*2);
                path(mint,[u,.7,.09],[u,top,.09],[u+.16,top-.27,.09]);
                for(let j=0;j<5;j++)arc(i%2?pink:a,u+.12*Math.sin(j*1.257),top+.12*Math.cos(j*1.257),.09);
                rect(gold,u,top,.08,.08,.11);
            }
            frame(cream,x,.83,span-.14,.33,.12);
        }
    }
}

function upperStories(k,style,w,h,d,a,b) {
    const {path,panel,rect,frame,arc,label}=k;
    const r=w/2;
    const church=style==='groton_church',town=style==='groton_townhall',house=style==='groton_colonial';
    const mill=style==='brick',factory=style==='industrial',ward=style==='hospital';
    function gable(half,y,rise,depth,z) {
        for(const s of [-1,1]) {
            panel(0x273243,[0,y+rise,z],[s*half,y,z],[s*half,y,z-depth],[0,y+rise,z-depth]);
            path(b,[0,y+rise,z],[s*half,y,z],[s*half,y,z-depth],[0,y+rise,z-depth]);
        }
        panel(0x2b3241,[-half,y,z-.01],[half,y,z-.01],[0,y+rise,z-.01],[0,y+rise,z-.01]);
        path(a,[-half,y,z],[half,y,z]);
    }
    for(const s of [-1,1]) {
        for(let i=0;i<2;i++) {
            const x=s*(1.48+(r-1.55)*(.25+.5*i)),width=(r-1.55)*(house ? .31 : .39);
            for(const y of church?[2.65]:[1.59,h-1.66]) {
                const height=church?3:1.66;
                rect(church?0x53457a:0x355065,x,y,width,height,.025,true);
                frame(b,x,y,width,height);
                path(a,[x,y-height/2,.08],[x,y+height/2,.08]);
                path(a,[x-width/2,y,.08],[x+width/2,y,.08]);
                if(mill||church)arc(b,x,y+height/2,width/2,.5,.07,0,Math.PI);
                if(house)for(const side of [-1,1])rect(0x325679,x+side*(width/2+.13),y,.19,height,.036);
                if(church)path(gold,[x,y-1.38,.1],[x+.37,y,.1],[x,y+1.38,.1],[x-.37,y,.1],[x,y-1.38,.1]);
            }
        }
    }
    if(church) {
        gable(r,h,2.1,d,.14);
        arc(gold,0,5,1);arc(pink,0,5,.83);
        for(let i=0;i<12;i++)arc(i%2?ice:b,.58*Math.cos(i*Math.PI/6),5+.58*Math.sin(i*Math.PI/6),.24);
        for(const [y,width,height] of [[h,3,4],[h+4,2.4,2.2]]) {
            rect(0x414450,0,y+height/2,width,height,-1);
            frame(a,0,y+height/2,width,height,-.96);
            for(const s of [-1,1]) {
                const x=s*width/2;
                panel(0x343647,[x,y,-1],[x,y,-4],[x,y+height,-4],[x,y+height,-1]);
                path(a,[x,y+height,-1],[x,y+height,-4],[x,y,-4]);
            }
        }
        for(let i=0;i<6;i++)frame(b,0,h+4.4+i*.29,1.6,.15,-.93);
        for(const x of [-1.2,1.2])for(const z of [-1,-4])path(a,[x,h+6.2,z],[0,h+11,-2.5]);
        path(gold,[0,h+11,-2.5],[0,h+12,-2.5]);
        path(gold,[-.38,h+11.6,-2.5],[.38,h+11.6,-2.5]);
    } else if(town) {
        gable(r,h,1.85,d,.4);
        for(const x of [-4.7,-1.46,1.46,4.7]) {
            frame(cream,x,2.67,.24,5.34,.27);
            for(const y of [.25,5.15])frame(b,x,y,.48,.29,.28);
        }
        label('TOWN HALL',cream,0,5.55,6,.78,.31);
        arc(gold,0,6.75,.55,.55,.45);
        path(cream,[0,7.17,.46],[0,6.75,.46],[.32,6.61,.46]);
    } else if(house) {
        const ridge=h+2.65;
        for(const z of [.23,-d]) {
            panel(0x334457,[-r,h,z],[r,h,z],[r,ridge,-d/2],[-r,ridge,-d/2]);
            path(a,[-r,h,z],[-r,ridge,-d/2],[r,ridge,-d/2],[r,h,z]);
        }
        rect(0x6b363a,3,ridge-.5,.91,3.4,-5);
        frame(a,3,ridge-.5,.91,3.4,-4.98);
        frame(b,3,ridge+1.17,1.08,.22,-4.96);
        gable(1.54,2.78,.9,1.29,1.24);
        arc(cream,0,2.49,.76,.32,.1,0,Math.PI);
    } else {
        const title=ward?'HOSPITAL':factory?'MACHINE HALL':mill?'MILL SOUND ARCHIVE':'REDEVELOPMENT STUDIO';
        rect(0x192233,0,h-.45,w,.86,.12);
        label(title,b,0,h-.45,w-.3,.88,.14);
        if(ward) {
            for(const [width,height] of [[1.7,.46],[.46,1.7]])rect(mint,0,4.85,width,height,.12);
            frame(ice,0,3.1,w-.1,.35,1.7);
            panel(0x20555b,[-r,3,0],[r,3,0],[r,3,1.7],[-r,3,1.7]);
            path(mint,[-4,2.75,.1],[-3,2.75,.1],[-2.6,3.39,.1],[-2.26,2.54,.1],[-2,2.75,.1],[4,2.75,.1]);
        } else if(factory) {
            for(let i=0;i<4;i++){
                const x=-r+i*w/4;
                path(gold,[x,h,.1],[x+w/4,h+1.35,.1],[x+w/4,h,.1]);
                panel(0x314454,[x,h,0],[x+w/4,h+1.35,0],[x+w/4,h+1.35,-d],[x,h,-d]);
            }
            for(const x of [-3,-1.8])frame(a,x,h+2,.71,4,-4);
            for(let i=0;i<10;i++)frame(i%2?a:b,0,2.86+i*.19,1.69,.09);
        } else if(mill) {
            frame(a,-3,h+1.5,.92,3,-4);
            for(let i=0;i<15;i++)frame(gold,(i-7)*.58,h+.17,.32,.33);
            for(const x of [-.55,.55]) {
                arc(cream,x,3.83,.51);
                for(let i=0;i<3;i++)arc(a,x+.27*Math.cos(i*2.094),3.83+.27*Math.sin(i*2.094),.12);
            }
            path(cream,[-.55,3.32,.1],[.55,3.32,.1]);
        } else {
            for(const x of [-4.8,-1.5,1.5,4.8])frame(a,x,3.2,.14,6.4,.14);
            for(const y of [.45,3.1,6])frame(b,0,y,w,.1,.15);
            for(let i=0;i<4;i++)frame(ice,-.84+i*.56,4.5,.38,1+i*.48);
        }
    }
}

export function createSuburbanFacade(style,name,w,h,d) {
    const group=new T.Group();
    group.name='Facade:'+name;
    // Canopies project over the pavement, but the footprint stops at the sill.
    group.userData.footprint=new T.Box3(new T.Vector3(-w/2,0,-d),new T.Vector3(w/2,h,.18));
    const k=facadeKit(group);
    const {panel,rect,path,frame}=k;
    const [a,b]=palettes[style],r=w/2;
    const siding=new T.Color(a).multiplyScalar(.048).getHex();
    rect(siding,0,h/2,w,h,0);
    rect(siding,0,h/2,w,h,-d);
    panel(0x1c2230,[-r,h,0],[r,h,0],[r,h,-d],[-r,h,-d]);
    for(const x of [-r,r]) {
        panel(siding,[x,0,0],[x,h,0],[x,h,-d],[x,0,-d]);
        path(a,[x,0,0],[x,h,0],[x,h,-d],[x,0,-d],[x,0,0]);
        for(const y of [.42,h-.41])path(b,[x,y,0],[x,y,-d]);
        for(let i=1;i<=4;i++) {
            const z=-i*d/5,u=x+Math.sign(x)*.02;
            path(b,[u,1,z-.65],[u,2.49,z-.65],[u,2.49,z+.65],[u,1,z+.65],[u,1,z-.65]);
            path(b,[u,1.74,z-.65],[u,1.74,z+.65]);
        }
    }
    frame(a,0,h/2,w,h,.015);
    frame(a,0,h/2,w,h,-d-.02);
    // Service entrance and louvered vents on the parking lot side.
    frame(b,r-1.7,1.16,1.55,2.32,-d-.04);
    rect(cream,r-2.23,1.12,.1,.1,-d-.05);
    for(const x of [-r+1.3,-r+2.8]) {
        frame(b,x,2.25,1.28,1,-d-.04);
        for(let i=0;i<5;i++)path(a,[x-.54,1.91+i*.16,-d-.05],[x+.54,1.91+i*.16,-d-.05]);
    }
    frame(b,0,1.22,2.17,2.44,.13);
    rect(0x101726,0,1.2,2,2.4,.04);
    for(const s of [-1,1]) {
        frame(a,s*.49,1.2,.92,2.33,.09);
        rect(0x385365,s*.49,1.56,.77,1.31,.1,true);
        rect(cream,s*.16,1.11,.052,.45,.15);
        rect(cream,s*1.28,2.09,.12,.43,.11);
    }
    if(['convenience','pizza','clothing','drycleaner','coffee','flowers','shop'].includes(style))storefront(k,style,name,w,h,a,b);
    else upperStories(k,style,w,h,d,a,b);
    k.finish();
    return group;
}

export function addLandmarkTrim(group,style) {
    const {arc,path,frame,rect,label,finish}=facadeKit(group);
    const lights=new T.Group();
    if(style==='karaoke') {
        label('K A R A O K E',pink,0,5.75,11,1.48,.35,'900 86px sans-serif');
        frame(ice,0,5.75,10.6,1.4,.25);
        const bulb=new T.PlaneGeometry(.25,.13);
        for(let i=-4;i<=4;i++) {
            const lamp=new T.Mesh(bulb,new T.MeshBasicMaterial());
            lamp.position.set(i*1.17,5.17,.32);
            lights.add(lamp);
        }
        group.add(lights);
        for(const s of [-1,1]) {
            for(let i=0;i<3;i++)path(i===1?ice:pink,[s*(1.3+i*.23),.1,.26],[s*(1.3+i*.23),3.6+i*.2,.26],[s*3.6,3.6+i*.2,.26]);
            for(let i=0;i<10;i++)frame(i%2?pink:ice,s*(6.65+.31*i),2.66,.15,1.9+.88*Math.cos(i*1.5),.2);
        }
    } else if(style==='graveyard') {
        for(const s of [-1,1])for(let i=0;i<11;i++) {
            const x=s*(1.72+i*.31);
            path(0x9e93bc,[x,.08,.21],[x,1.48,.21]);
            path(cream,[x-.07,1.36,.21],[x,1.53,.21],[x+.07,1.36,.21]);
        }
        arc(gold,0,2.35,1.35,1.35,.25,0,Math.PI);
        arc(0xbab2ef,0,2.35,1.56,1.56,.25,0,Math.PI);
    } else if(style==='mansion') {
        rect(0x201d2c,0,7,22,14,.165);
        frame(cream,0,7,22,14,.21);
        frame(gold,0,9.33,1.7,2.18,.34);
        rect(0x554379,0,9.33,1.24,1.49,.18,true);
        rect(0x41253e,0,2.8,3.27,5.57,.21);
        frame(gold,0,2.8,3.31,5.62,.33);
        arc(cream,0,5.61,1.65,.92,.33,0,Math.PI);
        for(const s of [-1,1]) {
            for(const y of [14,14.52])path(cream,[0,17.84,.91],[s*11,y,.91]);
            for(const x of [3.67,7.33])for(const y of [4.67,9.33]) {
                rect(0x956139,s*x,y,1.24,1.49,.18,true);
                frame(gold,s*x,y,1.7,2.18,.34);
                arc(cream,s*x,y+1.09,.85,.62,.35,0,Math.PI);
                path(gold,[s*x,y-1.09,.35],[s*x,y+1.67,.35]);
            }
            for(let i=0;i<7;i++)frame(cream,s*(1.5+i*.88),12.02,.54,.59,5.15);
        }
        arc(gold,0,15.34,.88,.88,.95);
        arc(cream,0,15.34,.61,.61,.95);
    }
    finish();
    if(style==='karaoke')return lights;
}
