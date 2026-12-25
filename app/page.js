import ParticleCanvas from "@/components/ParticleCanvas";
import Nav from "@/components/Nav";
import Scramble from "@/components/Scramble";
import Project from "@/components/Project";
import { Chip } from "@/components/ui";
import { profile, hero, about, services, projects, experience, skills, background } from "./data";

const Rows = ({ items }) => (
  <dl className="rows">
    {items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
  </dl>
);

// The figure in particles.js has one pose per section id used here.
export default function Page() {
  return (
    <>
      <ParticleCanvas />
      <Nav />
      <main>
        <section id="hero" className="hero">
          <h1 className="giant" aria-label={hero.title.join(" ")}>
            {hero.title.map((part) => <span key={part} aria-hidden="true">{part}</span>)}
          </h1>
          <div className="intro">
            <p className="meta"><Chip>{profile.status}</Chip>{profile.location}</p>
            <p className="say">{hero.text} <span>{hero.quiet}</span></p>
          </div>
          <a className="btn" href="#work">See my work</a>
        </section>

        <section id="about" className="scene">
          <div className="copy">
            <Scramble lines={about.title} />
            <p>{about.text}</p>
          </div>
        </section>

        {services.map(([id, name, text]) => (
          <section key={id} id={id} className="scene">
            <div className="copy">
              <Scramble lines={[name]} />
              <p>{text}</p>
            </div>
          </section>
        ))}

        <section id="work" className="block"><h2 className="sr">Work</h2>{projects.map((p) => <Project key={p.title.join(" ")} project={p} />)}</section>

        <section id="skills" className="block">
          <Scramble lines={["Experience"]} />
          <Rows items={experience} />
          <Scramble lines={["Skills"]} />
          <Rows items={skills} />
          <Scramble lines={["Background"]} />
          <Rows items={background} />
        </section>

        <section id="contact" className="hero">
          <h2 className="giant" aria-label="Let's talk"><span aria-hidden="true">Let&apos;s</span><span aria-hidden="true">talk</span></h2>
          <div className="intro">
            <p className="say">Have a role or project? <span>Write to me.</span></p>
          </div>
          <div className="actions">
            {profile.phone && <a className="btn" href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>}
            {profile.github && <a className="btn" href={profile.github}>GitHub</a>}
            {profile.linkedin && <a className="btn" href={profile.linkedin}>LinkedIn</a>}
            <a className="btn acid" href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </section>
      </main>
      <footer>
        <span>© 2026 {profile.name}</span>
        <a href="#hero">Back to top</a>
      </footer>
    </>
  );
}
