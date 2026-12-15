import test from 'node:test';
import assert from 'node:assert/strict';
import { getSuburbanAtmosphere } from '../world/suburban-atmosphere.js';
import { resolutionScale } from '../world/quality.js';
import { soundscape } from '../landmark-audio.js';

test('showers clear and dawn mist lifts smoothly', () => {
    const dawn = getSuburbanAtmosphere(.29);
    const noon = getSuburbanAtmosphere(.5);
    const shower = getSuburbanAtmosphere(.57);
    assert.ok(dawn.far < noon.far && dawn.near < noon.near);
    assert.ok(shower.far < noon.far && shower.rain === 1 && noon.rain === 0);
    let previous = getSuburbanAtmosphere(0);
    for (let i = 1; i <= 1000; i++) {
        const next = getSuburbanAtmosphere(i / 1000);
        assert.ok(Math.abs(next.rain - previous.rain) < .08);
        assert.ok(Math.abs(next.far - previous.far) < 1);
        previous = next;
    }
});
test('low-end device defaults respect explicit quality override', () => {
    assert.equal(resolutionScale('auto', {hardwareConcurrency: 4}), .7);
    assert.equal(resolutionScale('auto', {deviceMemory: 2}), .7);
    assert.equal(resolutionScale('auto', {}), 1);
    assert.equal(resolutionScale('high', {deviceMemory: 2}), 1);
    assert.equal(resolutionScale('low', {hardwareConcurrency: 16}), .7);
});
test('ambient soundscapes vary by district with bounded gain and pan', () => {
    const keys = ['ZONE_NW','ZONE_SE','ZONE_NE','CITY_N','PLAZA'];
    assert.equal(new Set(keys.map(key => JSON.stringify(soundscape(key, 3)))).size, keys.length);
    for (const key of keys) for (let i=0;i<100;i++) {
        const { gain, pan, frequency } = soundscape(key, i);
        assert.ok(gain > 0 && gain < .07 && Math.abs(pan) <= 1 && frequency <= 1600);
    }
});
