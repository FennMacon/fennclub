import test from 'node:test';
import assert from 'node:assert/strict';
import { bearing, mapPoint, destinations } from '../world/wayfinding.js';

test('compass respects world north, screen right and camera yaw', () => {
    const here = {x:0,z:0};
    assert.deepEqual(mapPoint({x:-333,z:333}), {left:50-33.3,top:50-33.3});
    assert.equal(bearing(here, {x:20,z:0}, 0).angle, Math.PI/2);
    assert.ok(Math.abs(bearing(here,{x:-5,z:0},Math.PI/2).angle)<1e-7);
});
test('destinations reveal visited areas, shops and inspected signals', () => {
    const state = {visited:{suburban:[{key:'POND',label:'Pond'}]}, discoveries:[{id:'note'}],businesses:[{name:'A'}]};
    const shops = ['A','B'].map(name=>({name, position:{x:1,z:2}}));
    const signal = {id:'note', name:'Radio', position:{x:12,z:40}};
    const points = destinations('suburban', state, shops, [signal]);
    assert.deepEqual(points.map(it=>it.name), ['Bus · Pond','Pond shore','Campsite','Radio','A']);
    assert.ok(points.every(it=>Number.isFinite(it.z) && Number.isFinite(it.x)));
});
