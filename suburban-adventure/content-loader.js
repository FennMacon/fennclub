// content-loader.js - Runtime loader for dialogue and flavor text from .txt files
// Friend edits files in content/ folder - no code changes needed

import { dialogueFallback, flavorFallback } from './content/dialogue-fallback.js';
const dialogueCache = {};
const flavorCache = {};
let loaded = false;

// Simple format parser: "=== SCENE ===" blocks, "KEY: value" metadata, "Speaker: text" lines
export function parseDialogueFile(text, npcName) {
    const result = {};
    let linesForStage;
    let currentBlock = null;
    const lines = text.split('\n');

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const sceneMatch = trimmed.match(/^===\s*(.+?)\s*===$/);
        if (sceneMatch) {
            const currentScene = sceneMatch[1].trim();
            currentBlock = { dialogue: [], unlocks: null };
            result[currentScene] = currentBlock;
            linesForStage = currentBlock.dialogue;
            continue;
        }
        if (!currentBlock) continue;

        const stage = trimmed.match(/^\[(REPEAT|NIGHT|AFTER|AFTER_FIRST|SOLVED)\]$/);
        if (stage) {
            currentBlock.variants ||= {};
            linesForStage = currentBlock.variants[stage[1]] = [];
            continue;
        }
        const metaMatch = trimmed.match(/^UNLOCKS:\s*(.+)$/i);
        if (metaMatch) {
            currentBlock.unlocks = metaMatch[1].trim();
            continue;
        }

        const colonIdx = trimmed.indexOf(':');
        if (colonIdx > 0) {
            const speaker = trimmed.slice(0, colonIdx).trim();
            const text = trimmed.slice(colonIdx + 1).trim();
            if (speaker && text) {
                linesForStage.push({ speaker, text });
            }
        }
    }
    return result;
}

// Flavor format: "=== ID ===" blocks, "NAME: value", paragraphs = flavor variants
export function parseFlavorFile(text) {
    const result = {};
    let currentId = null;
    let currentBlock = null;
    const lines = text.split('\n');
    let paragraphBuffer = [];

    const flushParagraph = () => {
        const p = paragraphBuffer.join(' ').trim();
        if (p && currentBlock) {
            currentBlock.flavorText.push(p);
        }
        paragraphBuffer = [];
    };

    for (const line of lines) {
        const headerMatch = line.match(/^===\s*(.+?)\s*===$/);
        if (headerMatch) {
            flushParagraph();
            currentId = headerMatch[1].trim();
            currentBlock = { name: currentId, flavorText: [], itemName: null };
            result[currentId] = currentBlock;
            continue;
        }
        if (!currentBlock) continue;

        const nameMatch = line.match(/^NAME:\s*(.+)$/i);
        if (nameMatch) {
            flushParagraph();
            currentBlock.name = nameMatch[1].trim();
            continue;
        }
        const itemMatch = line.match(/^ITEM:\s*(.+)$/i);
        if (itemMatch) {
            flushParagraph();
            currentBlock.itemName = itemMatch[1].trim();
            continue;
        }

        const trimmed = line.trim();
        if (trimmed === '') {
            flushParagraph();
        } else {
            paragraphBuffer.push(trimmed);
        }
    }
    flushParagraph();
    return result;
}

// Fallback: embedded data when fetch fails (e.g. file://, offline)
const FALLBACK_CONVERSATIONS = {};
const FALLBACK_FLAVOR = {};
for (const text of Object.values(flavorFallback)) Object.assign(FALLBACK_FLAVOR, parseFlavorFile(text));

export function registerFallbackConversations(data) {
    Object.assign(FALLBACK_CONVERSATIONS, data);
}

export function registerFallbackFlavor(id, data) {
    FALLBACK_FLAVOR[id] = data;
}

const DIALOGUE_FILES = [
    { npc: 'CityRooms', file: 'CityRooms.txt' },
    { npc: 'Allston', file: 'Allston.txt' },
    { npc: 'Maya', file: 'Maya.txt' },
    { npc: 'Jake', file: 'Jake.txt' },
    { npc: 'Tony', file: 'Tony.txt' },
    { npc: 'Rex', file: 'Rex.txt' },
    { npc: 'Morgan', file: 'Morgan.txt' },
    { npc: 'Alex & Sam', file: 'Alex_Sam.txt' },
    { npc: 'Jordan & Riley', file: 'Jordan_Riley.txt' },
    { npc: 'Casey', file: 'Casey.txt' },
    { npc: 'Leah', file: 'Leah.txt' },
    { npc: 'Theo', file: 'Theo.txt' },
    { npc: 'Nina', file: 'Nina.txt' },
    { npc: 'Priya', file: 'Priya.txt' },
    { npc: 'Mr. Clean', file: 'Mr_Clean.txt' },
    { npc: 'Kayla', file: 'Kayla.txt' },
    { npc: 'Elli', file: 'Elli.txt' },
    { npc: 'Pastor Ruth', file: 'Pastor_Ruth.txt' },
    { npc: 'Clara', file: 'Clara.txt' },
    { npc: 'June', file: 'June.txt' },
    { npc: 'Nurse Mel', file: 'Nurse_Mel.txt' },
    { npc: 'Owen', file: 'Owen.txt' },
    { npc: 'Harvey', file: 'Harvey.txt' },
    { npc: 'Customer', file: 'Customer.txt' },
    { npc: 'Foreman Dee', file: 'Foreman_Dee.txt' },
    { npc: 'Caretaker Mo', file: 'Caretaker_Mo.txt' }
];

for (const { npc,file } of DIALOGUE_FILES) {
    FALLBACK_CONVERSATIONS[npc] = parseDialogueFile(dialogueFallback[file] || '');
}

const FLAVOR_FILES = [
    'drycleaner.txt',
    'grumby.txt',
    'grohos.txt',
    'interiors.txt',
    'city-rooms.txt',
    'clothing.txt',
    'donut.txt',
    'supermarket.txt',
    'clearings.txt',
    'signals.txt',
    'flowers.txt',
    'carnival.txt'
];

let loading;
export async function loadAllContent() {
    if (loaded) return;
    if (loading) return loading;
    const load = async (path, accept) => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        try {
            const url = new URL(`content/${path}`, import.meta.url);
            url.search = new URL(import.meta.url).search;
            const response = await fetch(url.href, { signal: controller.signal, cache: 'no-cache' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            accept(await response.text());
        } catch (error) {
            console.warn(`Content load failed for ${path}; using fallback:`, error.message);
        } finally { clearTimeout(timeout); }
    };
    loading = Promise.all([
        ...DIALOGUE_FILES.map(({ npc, file }) => load(`dialogue/${file}`, text => {
            const parsed = parseDialogueFile(text, npc);
            if (!Object.keys(parsed).length || Object.values(parsed).some(block => !block.dialogue.length || Object.values(block.variants || {}).some(lines => !lines.length))) throw new Error('No dialogue blocks');
            dialogueCache[npc] = parsed;
        })),
        ...FLAVOR_FILES.map(file => load(`flavor/${file}`, text => Object.assign(flavorCache, parseFlavorFile(text))))
    ]).then(() => { loaded = true; });
    return loading;
}

export function getConversation(npcName, scene) {
    const resident = dialogueCache.CityRooms?.[scene] || FALLBACK_CONVERSATIONS.CityRooms?.[scene];
    if (resident?.dialogue[0]?.speaker === npcName) return resident;
    const groupKey = (npcName === 'Alex' || npcName === 'Sam') ? 'Alex & Sam' :
        (npcName === 'Jordan' || npcName === 'Riley') ? 'Jordan & Riley' : null;
    if (scene?.startsWith('CITY_')) {
        const block = dialogueCache.Allston?.[scene] || FALLBACK_CONVERSATIONS.Allston?.[scene];
        if (block?.dialogue.length) return block;
    }
    let data = dialogueCache[npcName] || (groupKey ? dialogueCache[groupKey] : null);
    if (!data) data = FALLBACK_CONVERSATIONS[npcName] || (groupKey ? FALLBACK_CONVERSATIONS[groupKey] : null);
    if (!data) return null;
    const sceneData = data[scene] || FALLBACK_CONVERSATIONS[npcName]?.[scene] || FALLBACK_CONVERSATIONS[groupKey]?.[scene];
    return sceneData?.dialogue.length ? sceneData : null;
}

export function getFlavorContent(id) {
    const data = flavorCache[id] || FALLBACK_FLAVOR[id];
    if (!data) return { name: id, flavorText: ['Nothing particular.'] };
    return {
        name: data.name || id,
        flavorText: Array.isArray(data.flavorText) ? data.flavorText : [data.flavorText || ''],
        itemName: data.itemName || null
    };
}
