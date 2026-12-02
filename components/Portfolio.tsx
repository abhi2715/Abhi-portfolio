import CopyEmail from "@/components/CopyEmail";
import Core from "@/components/Core";
import Experiments from "@/components/Experiments";
import Fit from "@/components/Fit";
import Lab from "@/components/Lab";
import ProjectMotion from "@/components/ProjectMotion";
import { steps } from "@/lib/flow";
import Hero from "@/components/Hero";
import { ordered, type Variant } from "@/lib/variants";
import {
  alsoWorkingWith, capabilities, education, experience, moreWork, person, projects,
} from "@/lib/content";

const External = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
  <a href={href} className={className} target="_blank" rel="noopener noreferrer">
    {children}<span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const byId = Object.fromEntries(projects.map((p) => [p.id, p.name]));

export default function Portfolio({ v }: { v: Variant }) {
  const work = ordered(projects, (p) => p.id, v.projectOrder);
  const skills = ordered(capabilities, (c) => c.name, v.capabilityOrder);
  const experienceBlock = (
        <section className="experience" id="experience" data-formation="core" aria-labelledby="exp-h">
          <h2 id="exp-h">Experience</h2>
          {experience.map((e) => (
            <div className="entry" key={e.org}>
              <h3>{e.role}</h3>
              <p className="when"><External href={e.link}>{e.org}</External>, {e.when}</p>
              <ul className="points">{e.points.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
          <h2>Education</h2>
          {education.map((e) => (
            <div className="entry" key={e.school}>
              <h3>{e.school}</h3>
              <p className="when">{e.when}</p>
              <p>{e.detail}</p>
            </div>
          ))}
        </section>
  );
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a href="#top" className="brand">{person.name}</a>
        <nav aria-label="Main">
          <a href="#fit">Job fit</a>
          <a href="#work">Work</a>
          <a href="#ml">ML</a>
          <a href="#capabilities">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <Core />
      <ProjectMotion />

      <main id="main">
        <Hero titles={v.titles} intro={v.intro} />

        {v.experienceFirst && experienceBlock}

        {v.careerTools && (
          <section className="more" id="career-tools" data-formation="core" aria-labelledby="career-h">
            <h2 id="career-h">I have built career tools before.</h2>
            <ul>
              <li>
                <h3><External href="https://github.com/abhi2715/resume-matchmaking">ResumeIQ</External></h3>
                <p>
                  Matches a PDF résumé to a job description with sentence embeddings and cosine similarity, shows matching and
                  missing skills, and writes advice with an LLM that is instructed never to suggest invented experience. If a model
                  call fails, it falls back to clearly labelled rule-based results.
                </p>
                <ul className="stack">{["Python", "Streamlit", "Sentence Transformers", "OpenAI API", "PyMuPDF", "pytest"].map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
              <li>
                <h3><a href="#fit">The job-fit check on this site</a></h3>
                <p>Paste a role and see which requirements have public code behind them, and which do not. It runs in your browser.</p>
              </li>
            </ul>
          </section>
        )}

        <section className="fit" id="fit" data-formation="core" aria-labelledby="fit-h">
          <h2 id="fit-h">Hiring? Test me against your job.</h2>
          <p>Paste the description. You get the requirements my code backs up, with links to the proof, and the ones it does not.</p>
          <Fit />
        </section>

        <div id="work">
          <header className="work-head" data-formation={work[0].formation}>
            <h2>Selected work</h2>
            <p>As you scroll, the structure rearranges into the architecture of each system.</p>
          </header>
          {work.map((p) => (
            <article key={p.id} id={p.id} className="project" data-formation={p.formation} aria-labelledby={`${p.id}-h`}>
              <div className="project-body">
                <h3 id={`${p.id}-h`}>{p.name}</h3>
                <p className="kind">{p.kind}</p>
                <p className="when">{p.when}</p>
                <p className="summary">{p.summary}</p>
                {p.figures && (
                  <dl className="figures">
                    {p.figures.map((f) => (
                      <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                    ))}
                  </dl>
                )}
                <ul className="points">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                {p.note && <p className="fine">{p.note}</p>}
                <ul className="stack" aria-label={`${p.name} technologies`}>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="actions">
                  {p.live && <External className="button solid" href={p.live}>Open live demo</External>}
                  <External className="button" href={p.repo}>Read the code</External>
                </div>
                {p.shot && (
                  <figure>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.shot.src} alt={p.shot.alt} width={1200} height={750} loading="lazy" decoding="async" />
                    <figcaption>The live deployment</figcaption>
                  </figure>
                )}
                <p className="sr-only">Diagram: {p.structure}</p>
              </div>
              <div className="structure" aria-hidden="true">
                <span className="caption">{p.structure}</span>
                <ol className="steps">{steps[p.formation]?.map((s, i) => <li key={s} data-on={i === 0 || undefined}>{s}</li>)}</ol>
                <span className="rail" />
              </div>
            </article>
          ))}
          <section className="more" id="more" data-formation="graph" aria-labelledby="more-h">
            <h2 id="more-h">More on GitHub</h2>
            <ul>
              {moreWork.filter((m) => !v.careerTools || m.name !== "ResumeIQ").map((m) => (
                <li key={m.name}>
                  <h3><External href={m.repo}>{m.name}</External></h3>
                  <p>{m.text}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="ml" id="ml" data-formation="matrix" aria-labelledby="ml-h">
          <h2 id="ml-h">Machine learning, with the errors left in.</h2>
          <p>Seven-class facial expression recognition, from a small CNN baseline to a fine-tuned ResNet-18. Compare the three models on their real test results.</p>
          <Lab />
          <Experiments />
        </section>

        <section className="capabilities" id="capabilities" data-formation="graph" aria-labelledby="cap-h">
          <h2 id="cap-h">Capabilities</h2>
          <p>Each group links to the projects where you can see it in code.</p>
          {skills.map((c) => (
            <div className="cap" key={c.name}>
              <h3>{c.name}</h3>
              <ul className="stack">{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
              <p className="proof">
                Seen in {c.proof.map((id, i) => (
                  <span key={id}>{i > 0 && (i === c.proof.length - 1 ? " and " : ", ")}<a href={`#${id}`}>{byId[id]}</a></span>
                ))}
              </p>
            </div>
          ))}
          <div className="cap">
            <h3>Also working with</h3>
            <ul className="stack">{alsoWorkingWith.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        </section>

        {!v.experienceFirst && experienceBlock}

        <section className="contact" id="contact" data-formation="converge" aria-labelledby="contact-h">
          <h2 id="contact-h">Let&rsquo;s build something that holds up.</h2>
          <p>I&rsquo;m looking for an internship where I can contribute real code from day one.</p>
          <a className="email" href={`mailto:${person.email}`}>{person.email}</a>
          <div className="actions">
            <CopyEmail email={person.email} />
            <External className="button" href={person.github}>GitHub</External>
            <External className="button" href={person.linkedin}>LinkedIn</External>
            <a className="button" href={person.resume} download>Download résumé</a>
          </div>
          <footer>{person.name}, {person.location}</footer>
        </section>
      </main>
    </>
  );
}
