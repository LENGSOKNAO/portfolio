"use client";
import { useEffect, useRef } from "react";
import { FIGURES, blockCount } from "./figures";

export default function ParticleCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles;
    let cancelled = false;
    const { url, pitch } = innerWidth < 768 ? FIGURES.small : FIGURES.large;
    const figure = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`figure: ${r.status}`);
      return r.arrayBuffer();
    });
    // The person shows as soon as it is loaded; the service icons join when they are ready.
    const workers = [0, 1, 2].map(() => new Worker(new URL("./shapes.worker.js", import.meta.url), { type: "module" }));
    (async () => {
      try {
        const [{ createParticles, readFigure }, buffer] = await Promise.all([import("./particles"), figure]);
        if (cancelled) return;
        particles = createParticles(ref.current, readFigure(buffer), { reduced, pitch });
        workers.forEach((worker, index) => {
          worker.onmessage = ({ data }) => { worker.terminate(); if (!cancelled) particles.setIcon(index, data); };
          worker.postMessage({ index, count: blockCount(buffer), pitch }); // as many blocks as the person
        });
      } catch (err) {
        console.warn("Showing the page without particles.", err);
      }
    })();
    return () => { cancelled = true; workers.forEach((w) => w.terminate()); particles?.dispose(); };
  }, []);

  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}
