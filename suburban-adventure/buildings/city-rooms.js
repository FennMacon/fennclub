import * as T from 'three';
import {room} from './room-kit.js';
import {fixtureKit} from './city-fixtures.js';
import {cafe,dining} from './city-food.js';
import {venue,records} from './city-music.js';
import {retail,fashion,laundry} from './city-retail.js';
import {depot,apartment} from './city-workshops.js';
import {createStoreSignFactory} from '../world/city-signs.js';
import {getConversation} from '../content-loader.js';
import {citySceneKey} from '../world/city-venues.js';

// Layout, signature color, secondary color, and the regular's place in the room.
const plans={
    bodega:[retail,0xff9966,0x85e4bb,4,-13],
    pharmacy:[retail,0x75f8d8,0xb5b4ff,-5,-13],
    hardware:[retail,0xffbd66,0x8ecaff,7,11],
    garden:[retail,0x9bec86,0xffab81,-8,7],
    smoke_shop:[retail,0xb487ff,0xff986e,9,4],
    bookshop:[retail,0xd6956b,0xffda91,-4,6],
    vintage:[fashion,0xff85b8,0xb8abff,5,10],
    tattoo:[fashion,0xff786e,0x93e8e1,-7,6],
    laundromat:[laundry,0x95e4fa,0xefaaff,-5,13],
    record_store:[records,0xff8198,0x79d8ea,4,-10],
    music_club:[venue,0xf578af,0x869aff,-7,6],
    rehearsal:[venue,0xf79c68,0xaac8ff,8,-5],
    dive_bar:[venue,0xe99262,0x8eb8a6,-6,2],
    arcade_bar:[venue,0xff73dd,0x76eaff,6,8],
    vinyl_coffee:[cafe,0xf0b17d,0xe99edb,8,-9],
    corner_cafe:[cafe,0x89d4d3,0xf8c47e,-6,-2],
    bubble_tea:[cafe,0xfda9df,0x9deecc,-6,4],
    bakery:[cafe,0xffb660,0xf2ab95,-6,10],
    sushi:[dining,0xef7e7e,0x9fe3e9,6,-4],
    pho:[dining,0xff8266,0xb0e590,-9,-1],
    dumplings:[dining,0xeeb566,0xee828b,8,2],
    sandwich:[dining,0x8cdb86,0xffbc72,-8,2],
    kitchen:[dining,0x90c6ff,0xff9068,8,1],
    bike:[depot,0xef8665,0x97c7ff,6,6],
    parcel:[depot,0xe7b876,0xb5e8ec,-4,-10],
    auto:[depot,0x8dcfff,0xfcaa6a,-5,6],
    apartment:[apartment,0xeca1a6,0x9fd8a7,-6,10]
};

// Small readable silhouettes for the different kinds of collectible.
const rings=new Set(['HARDWARE_1','VINYL_COFFEE_1','BIKE_0','DIVE_BAR_0','ARCADE_BAR_0','SMOKE_SHOP_3']);
const round=new Set(['SUSHI_0','BODEGA_0','DIVE_BAR_3','RECORD_STORE_0','RECORD_STORE_1','DUMPLINGS_1','AUTO_3','BIKE_2','PHARMACY_2','VINTAGE_3','MUSIC_CLUB_1','REHEARSAL_1']);
const jars=new Set(['BODEGA_1','BODEGA_2','GARDEN_2','DIVE_BAR_1','SANDWICH_2','CORNER_CAFE_3','SMOKE_SHOP_2']);
function discovery(k,id,x,y,z){
    let shape;
    if(rings.has(id))shape=new T.TorusGeometry(.29,.066,5,12).rotateX(Math.PI/2);
    else if(round.has(id))shape=new T.CylinderGeometry(.39,.39,.14,12);
    else if(jars.has(id))shape=new T.CylinderGeometry(.2,.28,.68,8).translate(0,.23,0);
    else if(id==='SMOKE_SHOP_1'||id==='HARDWARE_3')shape=new T.IcosahedronGeometry(.3);
    else if(id==='BUBBLE_TEA_1'||id==='BIKE_1')shape=new T.CylinderGeometry(.07,.07,.97,6).rotateZ(1.54);
    const mesh=k.item(id,x,y,z,.84,.16,.46,k.mint,shape);
    if(round.has(id)&&/^(MUSIC_CLUB|REHEARSAL|RECORD_STORE)/.test(id))mesh.rotation.x=Math.PI/2;
}

export function createCityRoom(scene,type,name) {
    const [layout,accent,trim,x,z]=plans[type];
    const key=citySceneKey(type);
    return room(scene,name,accent,trim,k=>{
        const kit=Object.assign(k,fixtureKit(k));
        // The item IDs stay stable when a storefront is renamed.
        kit.find=(index,x,y,z)=>discovery(k,type.toUpperCase()+'_'+index,x,y,z);
        layout(kit,type);
        const regular=getConversation('CityRooms',key)?.dialogue[0].speaker;
        if(regular)k.root.userData.resident={name:regular,x,z,color:k.mint};
        // Repeat the street glyph above the door so the exit is recognizable.
        const sign=createStoreSignFactory()(name);
        sign.rotation.y=Math.PI;
        sign.position.set(0,7.2,24.55);
        k.root.add(sign);
    });
}
