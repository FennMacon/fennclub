export function resolutionScale(mode, device = globalThis.navigator) {
    const limited = device?.hardwareConcurrency <= 4 || device?.deviceMemory <= 4;
    return mode === 'low' || (mode === 'auto' && limited) ? .7 : 1;
}
