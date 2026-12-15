import * as T from 'three';
import { assignFlavor, createInteriorBounds } from './shared.js';

// Bake the fixed furniture into two colored buffers. Dark faces stop the outlines
// behind them showing through. Moving parts and pickups keep their own transforms.
export function roomKit(root, accent, trim, base = 0x282237) {
    const triangles = [], colors = [], edges = [], inks = [];
    const obstacles = root.userData.collisionRects ||= [];
    const tick = [];
    const cream = 0xffe9bc, mint = 0x92ffdf;
    const point = new T.Vector3(), matrix = new T.Matrix4();
    const pieces = new Map();
    function shape(key, build, x,y,z, w,h,d, color, fill, rx,ry,rz) {
        if (!pieces.has(key)) {
            const mesh = build();
            pieces.set(key, [mesh, new T.EdgesGeometry(mesh, 24)]);
        }
        matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
        matrix.scale(point.set(w,h,d)).setPosition(x,y,z);
        const ink = new T.Color(color);
        const face = new T.Color(base).lerp(ink,fill);
        for (const geometry of pieces.get(key)) {
            const lines = geometry.type === 'EdgesGeometry';
            const positions = geometry.attributes.position, index = geometry.index;
            const buffer = lines ? edges : triangles, palette = lines ? inks : colors;
            const tint = lines ? ink : face;
            for(let i=0;i<(index?.count ?? positions.count);i++){
                point.fromBufferAttribute(positions,index ? index.getX(i) : i).applyMatrix4(matrix);
                buffer.push(point.x,point.y,point.z);
                palette.push(tint.r,tint.g,tint.b);
            }
        }
    }
    const box = (x,y,z,w,h,d,c=trim,fill=.09,ry=0,rz=0,rx=0) =>
        shape('box',()=>new T.BoxGeometry(),x,y,z,w,h,d,c,fill,rx,ry,rz);
    const drum = (x,y,z,r,h,c=accent,fill=.12,rx=0,sides=10) =>
        shape('round'+sides,()=>new T.CylinderGeometry(1,1,1,sides),x,y,z,r,h,r,c,fill,rx,0,0);
    const line = (x,y,z,u,v,t,c=trim) => {
        edges.push(x,y,z,u,v,t);
        const {r,g,b}=new T.Color(c);
        inks.push(r,g,b,r,g,b);
    };
    const block = (x,z,width,depth) => obstacles.push({x,z,width,depth});
    const solid = (x,z,w,h,d,c,fill) => {
        box(x,h/2,z,w,h,d,c,fill);
        block(x,z,w,d);
    };
    const item = (id,x,y,z,w=.7,h=.48,d=.46,c=mint,geometry) => {
        const mesh = new T.Mesh(geometry ?? new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c,wireframe:true}));
        mesh.name=id; mesh.position.set(x,y,z);
        assignFlavor(mesh,id); mesh.userData.contentId=id;
        root.add(mesh);
        return mesh;
    };
    const move = (mesh,update) => {
        root.add(mesh); update(mesh,0); tick.push(t=>update(mesh,t)); return mesh;
    };
    const dial = (x,y,z,r,c=accent,speed=1) => {
        drum(x,y,z,r,.13,c,.14,Math.PI/2,16);
        const arm = new T.Mesh(new T.BoxGeometry(.065,r*1.8,.04),new T.MeshBasicMaterial({color:cream}));
        arm.position.set(x,y,z+.1);
        move(arm,(m,t)=>m.rotation.z=t*speed);
    };
    function table(x,z,w=4,d=2,y=1.12,c=trim) {
        box(x,y-.08,z,w,.16,d,c,.23);
        for(const i of [-1,1])for(const j of [-1,1])
            box(x+i*(w/2-.18),(y-.16)/2,z+j*(d/2-.18),.13,y-.16,.13,trim);
        block(x,z,w,d);
    }
    function bench(x,z,w,side=1,c=accent) {
        box(x,.59,z,w,.32,1.14,c,.32);
        box(x,1.14,z+side*.52,w,1,.24,c,.23);
        for (const dx of [-1,1]) box(x+dx*(w/2-.25),.22,z,.24,.44,.88,trim);
        block(x,z,w,1.25);
    }
    function shelves(x,z,w=6,levels=4,stock='books') {
        const h=levels*.87+.2;
        for(const dx of [-1,1])box(x+dx*w/2,h/2,z,.12,h,1,trim);
        for(let j=0;j<=levels;j++) {
            const y=.14+j*.87;
            box(x,y,z,w,.1,1,trim);
            if(j===levels)break;
            const n=Math.floor(w/(stock==='books' ? .38 : .63));
            for(let i=0;i<n;i++) {
                if((j*5+i)%11===4)continue;
                const cx=x+w*((i+.5)/n-.5),col=[accent,cream,trim,0xcb9be9,mint][(i+3*j)%5];
                const height=.43+.08*((i*7+j)%4);
                if(stock==='bottles') {
                    drum(cx,y+.27,z,.21,.44,col,.3);
                    drum(cx,y+.57,z,.1,.16,col,.3);
                } else box(cx,y+.05+height/2,z,w/n-.06,height,.69,col,.22,0,stock==='books'&&i%11===3?-.12:0);
            }
        }
        block(x,z,w+.12,1);
    }
    function pendant(x,z,y=4.5,r=.72,c=cream) {
        line(x,9.8,z,x,y,z,trim);
        drum(x,y,z,r,.32,c,.28);
        drum(x,y-.21,z,r*.82,.1,c,.89);
    }
    function rug(x,z,w,d,c=accent) {
        box(x,.025,z,w,.03,d,c,.105);
        for(const s of [-1,1])line(x+s*(w/2-.24),.05,z-d/2,x+s*(w/2-.24),.05,z+d/2,c);
    }
    function screen(x,y,z,w=1.55,c=mint) {
        box(x,y,z,w,w*.68,.36,trim);
        box(x,y,z+.19,w*.88,w*.55,.035,c,.18);
        for(let i=0;i<3;i++)line(x-w*.37,y+i*.11,z+.22,x+w*(.26-i*.09),y+i*.11,z+.22,c);
    }
    function finish() {
        for(const lines of [false,true]) {
            const geo = new T.BufferGeometry();
            geo.setAttribute('position',new T.Float32BufferAttribute(lines?edges:triangles,3));
            geo.setAttribute('color',new T.Float32BufferAttribute(lines?inks:colors,3));
            const mesh=lines ? new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true})) :
                new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
            mesh.name=lines?'Fixture outlines':'Fixture surfaces';
            root.add(mesh);
        }
        const items=[];
        root.traverse(obj=>{if(obj.userData.isInteractive)items.push(obj);});
        root.userData.interactiveItems=items;
        let elapsed=0;
        if(tick.length) root.userData.update=dt=>{elapsed+=dt;for(const animate of tick)animate(elapsed);};
        return root;
    }
    return {root,accent,trim,cream,mint,box,drum,line,block,solid,item,move,dial,table,bench,shelves,pendant,rug,screen,finish};
}

export function room(scene,name,accent,trim,build) {
    const root = new T.Group();
    root.name=name;
    root.userData.bounds=createInteriorBounds(50,50,.7,9.5);
    const kit=roomKit(root,accent,trim);
    const {box,line,mint}=kit;
    const muted=0x675f80;
    box(0,-.09,0,50,.18,50,muted,.12);
    box(0,10.1,0,50,.2,50,muted,.04);
    for(const s of [-1,1]) {
        box(24.95*s,5,0,.2,10,50,trim,.05);
        box(0,5,24.95*s,50,10,.2,trim,.05);
        for(const y of [.22,1.35,8.4]){
            line(24.8*s,y,-25,24.8*s,y,25,trim);
            line(-25,y,24.8*s,25,y,24.8*s,trim);
        }
        for(let z=-20;z<=20;z+=8) {
            box(s*24.78,4.6,z,.1,4.8,5,accent,.14);
            box(s*24.69,4.6,z,.1,.1,5,trim);
            box(s*24.69,4.6,z,.1,4.8,.1,trim);
        }
        box(1.44*s,1.85,24.62,.17,3.7,.25,mint,.6);
    }
    for(let i=-20;i<=20;i+=5) {
        line(i,.01,-25,i,.01,25,muted);
        line(-25,.01,i,25,.01,i,muted);
        box(0,9.65,i,50,.32,.26,muted);
    }
    box(0,3.76,24.6,3.08,.2,.25,mint,.8);
    const exit=new T.Mesh(new T.BoxGeometry(2.7,3.6,.12),new T.MeshBasicMaterial({color:mint,wireframe:true}));
    exit.position.set(0,1.8,24.6); exit.userData.isExitPortal=true; root.add(exit);
    build(kit);
    scene.add(root);
    return kit.finish();
}
