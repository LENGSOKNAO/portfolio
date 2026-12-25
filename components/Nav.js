"use client";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/app/data";

const LINKS = [["#about", "About"], ["#web", "Services"], ["#work", "Work"], ["#skills", "Skills"]];
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Phnom_Penh", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function Nav() {
  const [menu, setMenu] = useState(false);
  const [time, setTime] = useState("--:--:--"); // set after mount so server and client agree
  const ref = useRef(null);
  const close = () => setMenu(false);

  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    const onKey = (e) => e.key === "Escape" && close();
    const onDown = (e) => !ref.current?.contains(e.target) && close();
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => { clearInterval(timer); removeEventListener("keydown", onKey); removeEventListener("pointerdown", onDown); };
  }, []);

  return (
    <header className="nav" ref={ref}>
      <a className="mark" href="#hero" onClick={close} aria-label={`${profile.name}, top of page`}>
        <svg viewBox="0 0 14 14" aria-hidden="true">
          {[1, 5, 9, 13].flatMap((y) => [1, 5, 9, 13].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />))}
        </svg>
      </a>
      <span className="time" title="Local time in Phnom Penh">{time}</span>
      <nav id="site-menu" className={menu ? "open" : ""} aria-label="Main">
        {LINKS.map(([href, label]) => <a key={href} href={href} onClick={close}>{label}</a>)}
      </nav>
      <button type="button" className="burger" aria-expanded={menu} aria-controls="site-menu" onClick={() => setMenu(!menu)}>
        {menu ? "Close" : "Menu"}
      </button>
      <a className="btn acid" href="#contact" onClick={close}>Contact</a>
    </header>
  );
}
