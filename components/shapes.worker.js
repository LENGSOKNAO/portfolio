// Sampling a shape takes a moment: keep it off the main thread, one worker per shape.
import { SHAPES } from "./shapes";

self.onmessage = ({ data: { index, count, pitch } }) => {
  const s = SHAPES[index](count, pitch);
  self.postMessage(s, [s.position.buffer, s.normal.buffer, s.accent.buffer]);
};
