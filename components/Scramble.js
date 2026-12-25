"use client";
import { useEffect, useRef } from "react";

const GLYPHS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789";

/** Heading that resolves left to right out of random glyphs each time it enters view. */
export default function Scramble({ as: Tag = "h2", lines }) {
  const ref = useRef(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = [...ref.current.querySelectorAll("[data-line]")];
    const texts = rows.map((r) => r.dataset.line);
    let raf = 0;

    const run = () => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      let lastStep = -1;
      const tick = (now) => {
        const step = Math.floor((now - t0) / 38);
        if (step !== lastStep) {
          lastStep = step;
          texts.forEach((text, i) => {
            const done = Math.max(0, Math.min(text.length, step - i * 5));
            const [solid, noise] = rows[i].children;
            solid.textContent = text.slice(0, done);
            noise.textContent = text.slice(done).replace(/\S/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
          });
        }
        if (texts.some((t, i) => step - i * 5 < t.length)) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && run(), { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <Tag ref={ref}>
      <span className="sr">{lines.join(" ")}</span>
      {lines.map((l) => (
        <span key={l} data-line={l} className="line" aria-hidden="true"><span>{l}</span><span className="noise" /></span>
      ))}
    </Tag>
  );
}
