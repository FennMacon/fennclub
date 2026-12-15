import {getStoryDialogue} from './adventure-story.js';
import {resetAdventureProgress} from './adventure-state.js';
import { storage } from './storage.js';
// Track unlocked songs and conversation state
// Changed from Set to Map to store song metadata (NPC who unlocked it)
export let unlockedSongs = new Map(); // Map<songName, { unlockedBy: npcName }>
export let currentConversation = null;
export let conversationStep = 0;
export let conversationAtEnd = false;

// Track encountered items (items player has interacted with)
export let encounteredItems = new Set(); // Set of item names

// Keep older reward saves independent of the current catalog: new songs can be
// added without invalidating progress. Bound their shape before UI or story code
// reads metadata, while preserving healthy entries from a partly damaged save.
const MAX_SAVED_SONGS = 256;
const MAX_SAVED_ITEMS = 1000;
const MAX_PROGRESS_TEXT = 160;
const MAX_PROGRESS_SAVE_LENGTH = 512000;
const validProgressText = value => typeof value === 'string' && value.trim().length > 0
    && value.length <= MAX_PROGRESS_TEXT && !/[\u0000-\u001f\u007f]/.test(value);
const readRewardSave = raw => {
    if (typeof raw !== 'string' || raw.length > MAX_PROGRESS_SAVE_LENGTH) return [];
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
};
const savedSongMap = values => {
    const songs = new Map();
    // The original Set-based version saved an array of song titles without artists.
    const legacyTitles = values.length > 0 && values.every(value => typeof value === 'string');
    for (const entry of values.slice(0, MAX_SAVED_SONGS * 4)) {
        const pair = legacyTitles ? [entry, { unlockedBy: 'Unknown' }] : entry;
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        const [title, metadata] = pair;
        if (!validProgressText(title) || !metadata || typeof metadata !== 'object' || Array.isArray(metadata)
            || !Object.hasOwn(metadata, 'unlockedBy') || !validProgressText(metadata.unlockedBy)) continue;
        if (!songs.has(title) && songs.size >= MAX_SAVED_SONGS) break;
        songs.set(title, { unlockedBy: metadata.unlockedBy });
    }
    return songs;
};
const savedItemSet = values => {
    const items = new Set();
    for (const item of values.slice(0, MAX_SAVED_ITEMS * 4)) {
        if (!validProgressText(item)) continue;
        items.add(item);
        if (items.size >= MAX_SAVED_ITEMS) break;
    }
    return items;
};

// Load persisted state from localStorage
const loadPersistedState = () => {
    // Load unlocked songs
    try {
        const savedSongs = storage.getItem('suburbanAdventureUnlockedSongs');
        if (savedSongs) {
            unlockedSongs = savedSongMap(readRewardSave(savedSongs));
            console.log('Loaded unlocked songs from localStorage:', Array.from(unlockedSongs.keys()));
        }
    } catch (e) {
        console.warn('Failed to load unlocked songs from localStorage:', e);
    }
    
    // Load encountered items
    try {
        const savedItems = storage.getItem('suburbanAdventureEncounteredItems');
        if (savedItems) {
            encounteredItems = savedItemSet(readRewardSave(savedItems));
            console.log('Loaded encountered items from localStorage:', Array.from(encounteredItems));
        }
    } catch (e) {
        console.warn('Failed to load encountered items from localStorage:', e);
    }
};

// Save state to localStorage
const savePersistedState = () => {
    // Save unlocked songs (convert Map to array for JSON)
    try {
        const songsArray = Array.from(unlockedSongs.entries());
        storage.setItem('suburbanAdventureUnlockedSongs', JSON.stringify(songsArray));
    } catch (e) {
        console.warn('Failed to save unlocked songs to localStorage:', e);
    }
    
    // Save encountered items (convert Set to array for JSON)
    try {
        const itemsArray = Array.from(encounteredItems);
        storage.setItem('suburbanAdventureEncounteredItems', JSON.stringify(itemsArray));
    } catch (e) {
        console.warn('Failed to save encountered items to localStorage:', e);
    }
};

// Load state on module initialization
loadPersistedState();

// Function to start a conversation with an NPC
export const startConversation = (npcName, currentScene, dayProgress) => {
    // Check for group conversations first
    const conversationData = getStoryDialogue(npcName, currentScene, dayProgress);
    if (conversationData) {
        currentConversation = conversationData;
        if (typeof document !== 'undefined') document.dispatchEvent(new Event('game-modal-change'));
        conversationStep = 0;
        conversationAtEnd = false;
        return true;
    }
    return false;
};

// Function to get the current dialogue line
export const getCurrentDialogue = () => {
    if (!currentConversation || conversationStep >= currentConversation.dialogue.length) {
        return null;
    }
    return currentConversation.dialogue[conversationStep];
};

// Function to advance the conversation
export const advanceConversation = () => {
    if (!currentConversation) return false;
    
    conversationStep++;
    
    // Check if conversation is complete
    if (conversationStep >= currentConversation.dialogue.length) {
        return false; // Conversation ended, but don't clear it yet
    }
    
    return true; // Conversation continues
};

// Function to get the current conversation's unlock value (without unlocking)
export const getCurrentConversationUnlock = () => {
    if (!currentConversation) return null;
    return currentConversation.unlocks || null;
};

// Function to check if a song is already unlocked
export const isSongUnlocked = (songName) => {
    return unlockedSongs.has(songName);
};

// Function to mark an item as encountered
export const markItemEncountered = (itemName) => {
    if (validProgressText(itemName) && (encounteredItems.has(itemName) || encounteredItems.size < MAX_SAVED_ITEMS)) {
        // Check if already encountered
        const wasAlreadyEncountered = encounteredItems.has(itemName);
        
        // Add to set
        encounteredItems.add(itemName);
        savePersistedState(); // Persist to localStorage
        
        // Return the item name and whether it was newly encountered
        return { item: itemName, newlyEncountered: !wasAlreadyEncountered };
    }
    return null;
};

// Function to get encountered items
export const getEncounteredItems = () => {
    return Array.from(encounteredItems);
};

// Function to unlock the current conversation's song
// Now accepts optional npcName parameter to track who unlocked it
export const unlockCurrentSong = (npcName = null) => {
    if (!currentConversation) return null;
    const result = unlockSong(currentConversation.unlocks, npcName || 'Unknown');
    if (result) {
        console.log('Unlocked songs:', Array.from(unlockedSongs.keys()));
    }
    return result;
};

// Shared reward entry point for performances, encounters and optional mysteries.
export const unlockSong = (title,by='Neighborhood') => {
    if(!validProgressText(title)||!validProgressText(by)||(!unlockedSongs.has(title)&&unlockedSongs.size>=MAX_SAVED_SONGS))return null;
    const newlyUnlocked=!unlockedSongs.has(title);
    unlockedSongs.set(title,{unlockedBy:by});savePersistedState();
    return {song:title,newlyUnlocked};
};

// Function to end the current conversation
export const endConversation = () => {
    currentConversation = null;
    conversationStep = 0;
    conversationAtEnd = false;
};

// Function to reset game progress (unlocked songs and items)
export const resetGameProgress = () => {
    resetAdventureProgress();
    // Clear unlocked songs
    unlockedSongs.clear();
    
    // Clear encountered items
    encounteredItems.clear();
    
    // Remove from localStorage
    try {
        storage.removeItem('suburbanAdventureUnlockedSongs');
        storage.removeItem('suburbanAdventureEncounteredItems');
        console.log('Game progress reset: cleared unlocked songs and items');
    } catch (e) {
        console.warn('Failed to remove game progress from localStorage:', e);
    }
};

// Function to check if there's an active conversation
export const hasActiveConversation = () => {
    return currentConversation !== null;
};

// Function to get unlocked songs
// Returns array of objects with song name and metadata
export const getUnlockedSongs = () => {
    return Array.from(unlockedSongs.entries()).map(([songName, metadata]) => ({
        name: songName,
        unlockedBy: metadata.unlockedBy
    }));
};

// Function to set conversation at end flag
export const setConversationAtEnd = (value) => {
    conversationAtEnd = value;
};

// Function to get conversation at end flag
export const getConversationAtEnd = () => {
    return conversationAtEnd;
};

// Function to check if we're at the last line of dialogue
export const checkIfLastLine = () => {
    if (!currentConversation) return false;
    return conversationStep === currentConversation.dialogue.length - 1;
};
