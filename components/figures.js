// The person, written by scripts/bake-person.mjs. Pitch is the distance between
// blocks; the viewport is 2 units tall.
export const FIGURES = {
  large: { url: "/figure-large.bin", pitch: 0.0046 },
  small: { url: "/figure-small.bin", pitch: 0.0072 },
};

export const blockCount = (buffer) => buffer.byteLength / 13;
