import { services } from "../data";
import { fleetServices } from "../fleet-data";
import handoffs from "./additional-service-handoffs.json";
import Image from "next/image";
import Link from "next/link";
import { serviceBriefs, type ServiceBrief } from "./published-service-data";
import "./published-service-catalog.css";

const groups: Record<string, string> = {"hiring": "Recruiting operations", "onboarding": "Onboarding and transitions", "records": "Employee records and HR operations", "learning": "Learning administration"};
type ServiceHandoff = {
  heading: string;
  setup: string;
  review: string;
  question: string;
  answer: string;
  detail?: {
    steps: { title: string; description: string }[];
    example: string;
    questions: { question: string; answer: string }[];
  };
};
const additionalServiceHandoffs: Record<string, ServiceHandoff> = handoffs;
const catalog = Object.entries(serviceBriefs);
const contact = "/contact-us";

export function PublishedServiceDirectory() {
  return (
    <section className="sp-directory" id="mapped-service-catalog" data-service-catalog="hr">
      <header className="sp-directory-heading">
        <h2>Find support across the employee lifecycle</h2>
        <nav aria-label="Browse service categories">
          {Object.entries(groups).map(([id, name]) => <a key={id} href={`#catalog-${id}`}>{name}</a>)}
        </nav>
      </header>
      {Object.entries(groups).map(([id, name]) => (
        <section id={`catalog-${id}`} className="sp-category" key={id} aria-labelledby={`catalog-${id}-heading`}>
          <h3 id={`catalog-${id}-heading`}>{name}</h3>
          <ul>
            {catalog.filter(([, entry]) => entry.group === id).map(([slug, entry]) => (
              <li key={slug}>
                <Link href={`/services/${slug}`} className="sp-card">
                  <span className="sp-card-photo"><Image unoptimized src={entry.photo} alt={entry.alt} width={720} height={480} /></span>
                  <span className="sp-card-copy"><strong>{entry.title}</strong><span>{entry.deliverable}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function ServiceWorkflow({ service }: { service: ServiceBrief }) {
  return (
    <>
      <nav className="sp-jumps" aria-label="Service section links">
        <a href="#mapped-workflow">Workflow</a><a href="#mapped-example">Example</a>
        <a href="#mapped-handoff">Handoff</a><a href="#mapped-faq">FAQ</a>
      </nav>
      <section id="mapped-workflow" className="sp-band" aria-labelledby="mapped-workflow-title">
        <h2 id="mapped-workflow-title">Scope and working sequence</h2>
        <p>{service.intro}</p>
        <ol>{service.workflow.map((item) => <li key={item.title}><strong>{item.title}</strong><p>{item.description}</p></li>)}</ol>
      </section>
      <section id="mapped-example" className="sp-band sp-example" aria-labelledby="mapped-example-title">
        <h2 id="mapped-example-title">A worked example</h2>
        <p>{service.example}</p>
      </section>
      <section id="mapped-handoff" className="sp-band" aria-labelledby="mapped-handoff-title">
        <h2 id="mapped-handoff-title">What comes back to your team</h2>
        <p>{service.deliverable}</p>
        <p>{service.owner}</p>
      </section>
      <ScopeExample id={service.title}/><section id="mapped-faq" className="sp-band sp-faq" aria-labelledby="mapped-faq-title">
        <h2 id="mapped-faq-title">Questions before you start</h2>
        {service.questions.map(({ question, answer }) => (
          <details key={question}><summary>{question}</summary><p>{answer}</p></details>
        ))}
      </section>
      <section className="sp-band sp-close" aria-labelledby="mapped-cta-title">
        <h2 id="mapped-cta-title">Scope the first handoff</h2>
        <p>{service.start}</p>
        <Link href={contact} className="sp-action">Discuss this service</Link>
      </section>
    </>
  );
}

export function NewPublishedService({ service }: { service: ServiceBrief }) {
  const guide = service.guide;
  const related = guide?.related.flatMap((slug) => {
    const brief = serviceBriefs[slug];
    if (brief) return [{ slug, title: brief.title, description: brief.deliverable }];
    const original = [...services, ...fleetServices].find((item) => item.slug === slug);
    return original ? [{ slug, title: original.title, description: original.desc }] : [];
  }) ?? [];

  return (
    <>
      <section className="service-hero">
        <div className="container service-hero-grid">
          <div>
            <p className="eyebrow">Philippines-based human resources support</p>
            <h1>{service.title}</h1>
            <p className="lead">{service.deliverable}</p>
            <div className="actions">
              <Link className="btn primary" href={contact}>Discuss this service</Link>
              <a className="btn secondary" href="#service-brief">Review the service brief</a>
            </div>
          </div>
          <figure className="service-hero-media">
            <Image unoptimized src={service.photo} alt={service.alt} width={1200} height={800} priority />
          </figure>
        </div>
      </section>

      <div className="container service-longform hro-service-guide" id="service-brief">
        <nav className="hro-service-jump" aria-label="On this page">
          {guide && <a href="#mapped-audience">Audience</a>}
          <a href="#mapped-workflow">Workflow</a>
          <a href="#mapped-example">Examples</a>
          <a href="#mapped-handoff">Handoff</a>
          <a href="#mapped-faq">FAQ</a>
          <Link href="/services#service-directory">All services</Link>
        </nav>

        {guide && (
          <section id="mapped-audience" className="service-intro">
            <h2>Who this service is for</h2>
            <p>{guide.audience}</p>
          </section>
        )}

        {guide && (
          <section className="service-scope-grid">
            <div>
              <h2>Work in scope</h2>
              <ul>{service.workflow.map(({ title }) => <li key={title}>{title}</li>)}</ul>
            </div>
            <div>
              <h2>Inputs and access</h2>
              <ul>{guide.inputs.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </section>
        )}

        <section id="mapped-workflow" className="service-workflow">
          <h2>Scope and working sequence</h2>
          <p>{service.intro}</p>
          <ol className="service-flow hro-workflow">
            {service.workflow.map(({ title, description }) => (
              <li key={title}><article><h3>{title}</h3><p>{description}</p></article></li>
            ))}
          </ol>
          <div id="mapped-handoff">
            <h3>What comes back to your team</h3>
            <p>{service.deliverable}</p>
          </div>
        </section>

        <section className="service-boundaries">
          {guide && (
            <div>
              <h2>Quality checks</h2>
              <ul>{guide.quality.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          )}
          <div><h2>Human decision boundaries</h2><p>{service.owner}</p></div>
        </section>

        <section id="mapped-example" className="service-example">
          <h2>{guide ? "Worked examples" : "A worked example"}</h2>
          <p>{service.example}</p>
          {guide && <><h3>{guide.scenario.title}</h3><p>{guide.scenario.description}</p></>}
        </section>

        <ScopeExample id={service.title} />

        <section id="mapped-faq" className="service-faq">
          <h2>Questions before you start</h2>
          {service.questions.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </section>

        {related.length > 0 && (
          <section className="service-related">
            <h2>Related services</h2>
            <div>
              {related.map(({ slug, title, description }) => (
                <Link href={`/services/${slug}`} key={slug}><strong>{title}</strong><span>{description}</span></Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <section className="final-cta fleet-final" aria-labelledby="mapped-cta-title">
        <h2 id="mapped-cta-title">Scope the first handoff</h2>
        <p>{service.start}</p>
        <Link className="btn primary" href={contact}>Discuss this service</Link>
      </section>
    </>
  );
}

export function MappedServiceBrief({ slug }: { slug: string }) {
  const service = serviceBriefs[slug];
  if (!service) {
    const handoff = additionalServiceHandoffs[slug];
    if (!handoff) return null;

    return (
      <article className="sp-service sp-existing" data-service-catalog="hr" aria-labelledby="additional-handoff-title">
        <section id="additional-handoff" className="sp-band">
          <h2 id="additional-handoff-title">{handoff.heading}</h2>
          <p>{handoff.setup}</p>
          <p>{handoff.review}</p>
        </section>
        {handoff.detail && (
          <>
            <section className="sp-band" aria-labelledby="additional-workflow-title">
              <h2 id="additional-workflow-title">How the handoff works</h2>
              <ol>
                {handoff.detail.steps.map(({ title, description }) => (
                  <li key={title}><strong>{title}</strong><p>{description}</p></li>
                ))}
              </ol>
            </section>
            <section className="sp-band sp-example" aria-labelledby="additional-example-title">
              <h2 id="additional-example-title">A worked example</h2>
              <p>{handoff.detail.example}</p>
            </section>
          </>
        )}
        <section className="sp-band sp-faq" aria-label="Service handoff questions">
          <details><summary>{handoff.question}</summary><p>{handoff.answer}</p></details>
          {handoff.detail?.questions.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </section>
      </article>
    );
  }
  if (!service.existing) return null;
  return (
    <article className="sp-service sp-existing" data-service-catalog="hr" aria-label="Detailed service brief">
      <header className="sp-brief-heading"><h2>{service.title}</h2></header>
      <ServiceWorkflow service={service} />
    </article>
  );
}
import ScopeExample from "./ScopeExample";
