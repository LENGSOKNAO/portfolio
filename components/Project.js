import Scramble from "./Scramble";

export default function Project({ project }) {
  return (
    <article className="project">
      <Scramble as="h3" lines={project.title} />
      <div className="summary">
        <p>{project.text}</p>
        {project.url && <a className="btn" href={project.url}>Visit site</a>}
      </div>
      <dl className="facts">
        {project.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <ul className="did">
        {project.contributions.map(([name, text]) => <li key={name}><h4>{name}</h4><p>{text}</p></li>)}
      </ul>
    </article>
  );
}
