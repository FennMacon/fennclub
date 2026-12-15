import { getAdventureState, startCompilation, addContribution, noteConversation } from './adventure-state.js';
import { getConversation } from './content-loader.js';
import { createCityPlan, CITY_DISTRICTS } from './world/city-layout.js';

const line = (speaker, text) => ({ speaker, text });
let cityEncounters;
const conversationName = name => ['Alex', 'Sam'].includes(name) ? 'Alex & Sam' : ['Jordan', 'Riley'].includes(name) ? 'Jordan & Riley' : name;
const encounters = [
    ['CITY_NW', 'Ada'],
    ['CITY_N', 'Luis'],
    ['CITY_NE', 'Bea'],
    ['CITY_W', 'Milo'],
    ['CITY_PLAZA', 'Dee Dee'],
    ['CITY_E', 'Jin'],
    ['CITY_SW', 'Sol'],
    ['CITY_S', 'Nico'],
    ['CITY_SE', 'Inez']
];

// Put each encounter beside an actual entrance, outside its doorway and road lane.
export function getCityEncounters() {
    if (cityEncounters) return cityEncounters;
    const plan = createCityPlan();
    cityEncounters = encounters.map(([sceneKey, name]) => {
        const {unlocks: title, dialogue: lines} = getConversation(name, sceneKey);
        const district = CITY_DISTRICTS.find(entry => entry.key === sceneKey);
        const lot = plan.lots.filter(entry => entry.district === sceneKey && entry.retail && entry.enterable)
            .sort((a, b) => Math.hypot(a.x - district.x, a.z - district.z) - Math.hypot(b.x - district.x, b.z - district.z))[0];
        return {
            id: 'neighbor-' + sceneKey, name, sceneKey, districtKey: sceneKey,
            position: { x: lot.x + 3.5, z: lot.z + lot.facing * (lot.depth / 2 + 5) },
            lines,
            contribution: { id: title, title, by: name, location: district.name }
        };
    });
    return cityEncounters;
}

// A conversation owns its reward. Alternate lines reuse the same title and cannot
// accidentally award a second recording when a neighbor is revisited.
export function getStoryDialogue(name, sceneKey, phase = .42) {
    const original = getConversation(name, sceneKey);
    if (!original) return null;
    const state = getAdventureState(), {story} = state;
    const seen = state.conversations.includes(sceneKey + ':' + conversationName(name)) || state.conversations.includes(sceneKey + ':' + name);
    const song = original.unlocks;
    const night = phase < .25 || phase >= .75;
    const variants = original.variants || {};
    let lines;
    if (!seen) {
        lines = (story.completed && (variants.AFTER_FIRST || (!song && variants.AFTER))) || original.dialogue;
    } else {
        lines = (state.mystery.solved && variants.SOLVED) || (story.completed && variants.AFTER);
        if (!lines && story.completed) {
            lines = [line(name, story.setlist.includes(song)
                ? 'You played {song}? I could hear the crowd singing over my own voice. I kept that part.'
                : 'Somebody sent me the recording. For a minute it felt like everybody was in the same room again.')];
        }
        lines ||= (night && variants.NIGHT) || variants.REPEAT;
        if (!lines && song) {
            const location = sceneKey.startsWith('CITY_') ? 'Take the subway back to the plaza.' : 'The cassette deck is on the karaoke stage.';
            lines = [line(name, (night ? 'Still out collecting tapes? ' : '') + '{song} is on your phone. ' + location)];
        }
        lines ||= [line(name, night ? 'Still up? The streets sound different after dark.' : 'Good to see you again. Have you talked to Maya by the plaza?')];
    }
    return {
        story: true, unlocks: seen ? null : song,
        dialogue: lines.map(({speaker,text}) => line(speaker, text.replaceAll('{song}', () => song || 'my recording').replaceAll('{count}', String(story.contributions.length))))
    };
}

export function onConversationComplete(name, sceneKey, reward = getStoryDialogue(name, sceneKey)?.unlocks) {
    if (reward && reward !== 'Plaza Finale') addContribution(reward, reward, conversationName(name));
    if (reward || (sceneKey === 'PLAZA' && ['Maya', 'Rex'].includes(name))) startCompilation();
    noteConversation(conversationName(name), sceneKey);
}

export const getCompilationGoal = () => {
    const story = getAdventureState().story;
    if (story.completed) return 'The show is on tape. Keep exploring, or play another set at the karaoke stage.';
    if (!story.started) return 'Find Maya on the plaza sidewalk. She is putting together one last show.';
    if (story.contributions.length < 3) return `Gather ${3 - story.contributions.length} more contributions. Neighbors in the plaza, woods and Allston have recordings to share.`;
    return 'Choose your setlist at the cassette deck on the plaza karaoke stage.';
};
