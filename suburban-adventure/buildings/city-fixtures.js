import * as T from 'three';

// Shared equipment for Allston's kitchens, listening rooms and workshops.
export function fixtureKit(k) {
    const {box,solid,drum,line,table,bench,pendant,accent,trim,cream,mint}=k;
    const colors=[accent,trim,cream,mint,0xef8eaf,0x9884f8];
    function stool(x,z) {
        drum(x,.93,z,.58,.24,accent,.44);
        drum(x,.42,z,.11,.84,trim);
        drum(x,.09,z,.45,.14,trim);
        k.block(x,z,1,1);
    }
    function booth(x,z) {
        table(x,z,6,2.6);
        for(const s of [-1,1]){
            bench(x,z+s*2.3,6.6,s);
            drum(x+s*2,1.4,z,.23,.56,cream);
            line(x+s*2,1.6,z,x+s*2.24,2,z,accent);
        }
        pendant(x,z,4.2);
    }
    function till(x,z,w=10) {
        solid(x,z,w,1.26,2.4,accent,.24);
        box(x,1.35,z,w+.3,.18,2.65,cream,.35);
        k.screen(x+w*.29,2,z,1.6);
        for(let i=0;i<4;i++)box(x-w*.32+i*.48,1.65,z,.39,.4,.5,colors[i],.32);
        pendant(x,z,4.7,1);
    }
    function speaker(x,z){
        solid(x,z,3.2,5,2.4,trim);
        for(const y of [1.45,3.75]){
            drum(x,y,z+1.22,1.04,.12,accent,.12,Math.PI/2,16);
            drum(x,y,z+1.32,.43,.15,cream,.37,Math.PI/2);
        }
    }
    function wheel(x,y,z,r,speed=0) {
        const rim=new T.Group();
        const points=[];
        for(let i=0;i<24;i++){
            const a=i*Math.PI/12;
            points.push(new T.Vector3(r*Math.sin(a),r*Math.cos(a),0));
        }
        const mat=new T.LineBasicMaterial({color:cream});
        rim.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points),mat));
        rim.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points.flatMap((p,i)=>i%3?[]:[p,new T.Vector3()])),mat));
        rim.position.set(x,y,z);
        k.move(rim,(m,t)=>m.rotation.z=t*speed);
    }
    function deck(x,z,y=1.12) {
        box(x,y+.16,z,3.4,.32,2.7,trim);
        drum(x-.25,y+.36,z,1.17,.09,accent,.12,0,24);
        drum(x-.25,y+.42,z,.4,.06,cream,.52);
        line(x+1.34,y+.47,z-.91,x+.46,y+.47,z+.33,cream);
        const dot=new T.Mesh(new T.BoxGeometry(.14,.06,.12),new T.MeshBasicMaterial({color:mint}));
        k.move(dot,(m,t)=>m.position.set(x-.25+.32*Math.sin(t*3.49),y+.48,z+.32*Math.cos(t*3.49)));
    }
    function steam(x,y,z) {
        for(let i=0;i<3;i++){
            const puff=new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshBasicMaterial({color:cream,wireframe:true}));
            k.move(puff,(m,t)=>{
                const phase=(t*.53+i/3)%1;
                m.position.set(x+.4*Math.sin(t*2+i),y+phase*2,z+.15*Math.cos(i));
                m.scale.setScalar(Math.sin(phase*Math.PI));
            });
        }
    }
    function posters(x,z,n=5){
        for(let i=0;i<n;i++){
            const cx=x+(i-(n-1)/2)*3.4;
            box(cx,4,z,2.91,4,.13,colors[i%6],.21,0,(i%3-1)*.08);
            drum(cx,4.44,z+.12,.95,.09,colors[(i+2)%6],.46,Math.PI/2,3+i%6);
            for(let j=0;j<3;j++)box(cx,2.55+.23*j,z+.1,1.96-j*.35,.09,.05,cream,.64);
        }
    }
    return {stool,booth,till,speaker,deck,wheel,steam,posters,colors};
}
