export function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}
export function randFloat(min, max) {
    return min + Math.random() * (max - min);
}
export function pick(values) {
    return values[Math.floor(Math.random() * values.length)];
}
