import type { Metadata } from 'next';
import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import { Header, Footer, CTA, JsonLd } from '../../components';
import { blogPosts, site } from '../../data';
import { richArticles } from '../article-data';
import { generatedArticles } from '../generated-articles';
import { ArticleTopicVisual } from '../../article-topic-visual';
import { ActiveTableOfContents } from '../../article-toc';
import { dec16BlogArticles, type GuideArticle } from '../../dec16-blog';
import { dec17BlogArticles } from '../../dec17-blog';
import { dec29BlogArticles } from '../../dec29-blog';
import { dec30BlogArticles } from '../../dec30-blog';

const allRichArticles = { ...richArticles, ...generatedArticles };
const metadataTitleOverrides: Record<string, string> = {
  'philippines-hr-employee-file-index-provenance-map': 'Philippines HR employee-file index provenance map',
  'philippines-hr-absence-calendar-version-reconciliation': 'Philippines HR absence calendar version reconciliation',
};

const base = `https://${site.domain.toLowerCase()}`;
const formatPublicDate = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return {};
  const article = allRichArticles[slug];
  const guide = dec16BlogArticles[slug] ?? dec17BlogArticles[slug] ?? dec29BlogArticles[slug] ?? dec30BlogArticles[slug];
  const title = metadataTitleOverrides[slug] ?? guide?.title ?? article?.title ?? post.title;
  const description = guide?.description ?? article?.description ?? post.excerpt;
  const url = `${base}/blog/${slug}`;
  const image = `${base}${guide?.heroImage ?? article?.heroImage ?? '/hr-team.jpg'}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: site.brand, type: 'article', publishedTime: guide?.published ?? article?.published, modifiedTime: guide?.updated ?? article?.updated, images: [{ url: image, alt: `${site.brand} - ${title}` }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] }
  };
}

export default async function Post({ params }: Params) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();
  const guide = dec16BlogArticles[slug] ?? dec17BlogArticles[slug] ?? dec29BlogArticles[slug] ?? dec30BlogArticles[slug];
  if (guide) return <GuideArticlePage guide={guide} />;
  const article = allRichArticles[slug];

  if (!article) {
    const tocItems = [
      { id: 'defined-workflow', label: 'Start with a defined workflow' },
      { id: 'representative-examples', label: 'Prepare representative examples' },
      { id: 'access-and-handoffs', label: 'Plan access and handoffs' },
      { id: 'related-guidance', label: 'Related guidance' },
    ];
    return <><Header /><main className="editorial-page"><article className="section"><header className="container article-header"><p className="eyebrow">{site.brand} blog</p><h1>{post.title}</h1><p className="lead">{post.excerpt}</p><ArticleTopicVisual title={post.title} kind="guide" /></header><div className="container article-layout"><div className="article-reading-column"><section className="article-section" id="defined-workflow"><h2>Start with a defined workflow</h2><p>Document the work, tools, schedule, desired outcome, and named review owner before candidate matching. Keep business judgment and final approvals with your team.</p></section><section className="article-section" id="representative-examples"><h2>Prepare representative examples</h2><p>Use appropriately redacted examples to show accepted work, rejected work, common exceptions, and the evidence required for completion. Review the first small batch together and update the instructions when a new exception appears.</p></section><section className="article-section" id="access-and-handoffs"><h2>Plan access and handoffs</h2><p>Provide only the access needed for the task. Use named accounts and define where personal data, approvals, corrections, and escalations belong. A concise daily handoff should show completed work, blocked items, decisions needed, and the next owner.</p></section><section className="article-section" id="related-guidance"><h2>Related guidance</h2><p><a href="/services">Review HR support services</a> or <a href="/research">read the research library</a> for more detailed controls, examples, and planning guidance.</p></section></div><aside className="article-sidebar"><ActiveTableOfContents items={tocItems} title="Article contents" /><div className="article-sidebar-module"><h2>Plan the handoff</h2><p>Bring one real queue, its source system, and the person who approves exceptions.</p><a href="/contact-us">Discuss your workflow</a></div></aside></div></article></main><Footer /></>;
  }

  const articleUrl = `${base}/blog/${article.slug}`;
  const articleImage = `${base}${article.heroImage ?? '/hr-team.jpg'}`;
  const tocItems = [
    { id: 'takeaways-heading', label: 'Key takeaways' },
    { id: 'task-map-heading', label: 'Task and ownership map' },
    { id: 'pilot-board-heading', label: 'Pilot evidence' },
    { id: 'scripts-heading', label: 'Working scripts' },
    { id: 'workflow-heading', label: 'Launch workflow' },
    { id: 'faq-heading', label: 'Frequently asked questions' },
    { id: 'related-heading', label: 'Related guidance' },
    { id: 'sources-heading', label: 'Sources' },
  ];
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${articleUrl}#article`,
    headline: article.title,
    description: article.description,
    image: articleImage,
    datePublished: article.published,
    dateModified: article.updated,
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
    author: { '@type': 'Organization', name: site.brand, url: base },
    publisher: { '@type': 'Organization', name: site.brand, url: base },
    citation: article.sources.map((source) => source.url),
    about: ['HR outsourcing', 'Philippines-based HR administration', 'HR support staffing']
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: article.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer }
    }))
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
      { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl }
    ]
  };

  return <>
    <Header articleMode />
    <main className="hr-article" data-article-revision={article.revision}>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />

      <header className="hr-article-hero">
        <div className="container hr-article-hero-grid">
          <div>
            <p className="eyebrow">Philippines staffing guide</p>
            <h1>{article.title}</h1>
            <p className="lead">{article.description}</p>
            <div className="hr-article-meta"><span className="hr-article-date">Published <time dateTime={article.published}>{formatPublicDate(article.published)}</time></span><span>{article.minutes} minute read</span>{article.updated !== article.published ? <span>Updated <time dateTime={article.updated}>{formatPublicDate(article.updated)}</time></span> : null}<span>Philippines-only talent</span></div>
            {article.heroImage ? <img src={article.heroImage} alt={article.title} width={1200} height={630} loading="eager" /> : <ArticleTopicVisual title={article.title} kind="guide" />}
          </div>
          <aside className="hr-direct-answer" aria-label="Direct answer">
            <span>Direct answer</span>
            {article.directAnswer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </aside>
        </div>
      </header>

      <article className="container hr-article-body">
        <aside className="article-sidebar"><ActiveTableOfContents items={tocItems} title="Article contents" /><div className="article-sidebar-module"><h3>Use this guide</h3><p>Translate the guidance into one bounded workflow with a named reviewer and exception owner.</p><a href="/contact-us">Discuss your HR support plan</a></div><div className="article-sidebar-module"><h3>Publisher</h3><p>{site.brand} publishes practical guidance for controlled HR administration handoffs.</p></div></aside>
        <div className="hr-article-main">
        <section className="hr-takeaways" aria-labelledby="takeaways-heading">
          <p className="eyebrow">Start here</p>
          <h2 id="takeaways-heading">Five rules for a safe first handoff</h2>
          <ul>{article.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>

        <section className="hr-wide-block" aria-labelledby="task-map-heading">
          <div className="hr-section-heading"><p className="eyebrow">Task map</p><h2 id="task-map-heading">Split admin work from owner decisions</h2></div>
          <div className="hr-table-wrap">
            <table>
              <thead><tr><th>Work lane</th><th>Philippines team</th><th>Company owner</th><th>Useful check</th></tr></thead>
              <tbody>{article.taskRows.map((row) => <tr key={row.lane}><th scope="row">{row.lane}</th><td data-label="Philippines team">{row.philippinesTeam}</td><td data-label="Company owner">{row.owner}</td><td data-label="Useful check">{row.check}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section className="hr-pilot-board" aria-labelledby="pilot-board-heading">
          <div><p className="eyebrow">{article.chart ? 'Evidence snapshot' : 'Example pilot board'}</p><h2 id="pilot-board-heading">{article.chart ? 'Why careful access and review matter' : 'Use small numbers for the first review'}</h2></div>
          <div className="hr-stat-grid">{article.pilotStats.map((stat) => <div key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span><small>{stat.note}</small></div>)}</div>
        </section>

        {article.banners?.[0] && <aside className="hr-article-banner" data-banner-slot="1"><div><p className="eyebrow">{article.banners[0].eyebrow}</p><h2>{article.banners[0].title}</h2><p>{article.banners[0].text}</p></div><a href={article.banners[0].href}>{article.banners[0].linkLabel}</a></aside>}

        {article.sections.slice(0, 4).map((section) => <section className="hr-prose-section" key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{article.contextualLink?.afterSection === section.heading ? <p data-contextual-service-handoff="true">{article.contextualLink.lead} <a href={article.contextualLink.href}>{article.contextualLink.label}</a>.</p> : null}</section>)}

        {article.expertQuote && <figure className="hr-expert-quote"><blockquote>&quot;{article.expertQuote.text}&quot;</blockquote><figcaption><a href={article.expertQuote.url} rel="noopener noreferrer">{article.expertQuote.attribution}</a></figcaption></figure>}

        <section className="hr-script-panel" aria-labelledby="scripts-heading">
          <div><p className="eyebrow">Copy-ready scripts</p><h2 id="scripts-heading">Make the stop points easy to say</h2></div>
          <div className="hr-script-grid">{article.scripts.map((script) => <blockquote key={script.label}><span>{script.label}</span>&quot;{script.text}&quot;</blockquote>)}</div>
        </section>

        {article.sections.slice(4, 5).map((section) => <section className="hr-prose-section" key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}

        {article.chart && <figure className="hr-svg-module" tabIndex={0} aria-labelledby="handoff-chart-title handoff-chart-desc">
          <div className="hr-section-heading"><p className="eyebrow">Planning chart</p><h2 id="handoff-chart-title">{article.chart.title}</h2><p id="handoff-chart-desc">{article.chart.subtitle}</p></div>
          <svg viewBox="0 0 860 360" role="img" aria-labelledby="handoff-chart-title handoff-chart-desc">
            <line x1="210" y1="30" x2="210" y2="310" className="hr-chart-axis" />
            {[0, 10, 20, 30].map((tick) => <g key={tick}><line x1={210 + tick * 19} y1="30" x2={210 + tick * 19} y2="310" className="hr-chart-grid" /><text x={210 + tick * 19} y="336" textAnchor="middle" className="hr-chart-tick">Day {tick}</text></g>)}
            {article.chart.bars.map((bar, index) => <g key={bar.label} transform={`translate(0 ${48 + index * 67})`}><text x="195" y="20" textAnchor="end" className="hr-chart-label">{bar.label}</text><rect x="210" y="0" width={bar.value * 19} height="34" rx="8" className="hr-chart-bar" /><text x={bar.value === 30 ? 770 : 220 + bar.value * 19} y="22" textAnchor={bar.value === 30 ? 'end' : 'start'} className={`hr-chart-note ${bar.value === 30 ? 'hr-chart-note-inside' : ''}`}>{bar.note}</text></g>)}
          </svg>
          <figcaption>{article.chart.methods}</figcaption>
        </figure>}

        {article.banners?.[1] && <aside className="hr-article-banner hr-article-banner-alt" data-banner-slot="2"><div><p className="eyebrow">{article.banners[1].eyebrow}</p><h2>{article.banners[1].title}</h2><p>{article.banners[1].text}</p></div><a href={article.banners[1].href}>{article.banners[1].linkLabel}</a></aside>}

        <section className="hr-workflow" aria-labelledby="workflow-heading">
          <div className="hr-section-heading"><p className="eyebrow">Launch path</p><h2 id="workflow-heading">A five-step HR outsourcing workflow</h2></div>
          <ol>{article.workflow.map((item) => <li key={item.step}><span>{item.step}</span><div><h3>{item.title}</h3><p>{item.text}</p></div></li>)}</ol>
        </section>

        {article.graphic && <figure className="hr-svg-module hr-loop-graphic" tabIndex={0} aria-labelledby="handoff-loop-title handoff-loop-desc">
          <div className="hr-section-heading"><p className="eyebrow">Process graphic</p><h2 id="handoff-loop-title">{article.graphic.title}</h2><p id="handoff-loop-desc">{article.graphic.caption}</p></div>
          <svg viewBox="0 0 900 300" role="img" aria-labelledby="handoff-loop-title handoff-loop-desc">
            <path d="M145 150 H755" className="hr-loop-line" />
            {article.graphic.steps.map((step, index) => { const x = 145 + index * 203; return <g key={step.label}><circle cx={x} cy="150" r="62" className="hr-loop-node" /><text x={x} y="143" textAnchor="middle" className="hr-loop-label">{step.label}</text><text x={x} y="169" textAnchor="middle" className="hr-loop-detail">{step.detail}</text>{index < article.graphic!.steps.length - 1 && <path d={`M ${x + 86} 150 l -18 -10 v 20 z`} className="hr-loop-arrow" />}</g>})}
          </svg>
          <figcaption>{article.graphic.caption}</figcaption>
        </figure>}

        {article.sections.slice(5).map((section) => <section className="hr-prose-section" key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}

        {article.banners?.[2] && <aside className="hr-article-banner" data-banner-slot="3"><div><p className="eyebrow">{article.banners[2].eyebrow}</p><h2>{article.banners[2].title}</h2><p>{article.banners[2].text}</p></div><a href={article.banners[2].href}>{article.banners[2].linkLabel}</a></aside>}

        <section className="hr-faq" aria-labelledby="faq-heading">
          <p className="eyebrow">Buyer FAQ</p><h2 id="faq-heading">HR outsourcing questions</h2>
          <div>{article.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
        </section>

        <section className="hr-related" aria-labelledby="related-heading">
          <p className="eyebrow">Keep planning</p><h2 id="related-heading">Related HR guides and services</h2>
          <div>{article.related.map((link) => <a href={link.href} key={link.href}><strong>{link.title}</strong><span>{link.note}</span></a>)}</div>
        </section>

        <section className="hr-sources" aria-labelledby="sources-heading">
          <p className="eyebrow">Sources</p><h2 id="sources-heading">Source notes</h2>
          <ol>{article.sources.map((source) => <li key={source.url}><a href={source.url} rel="noopener noreferrer">{source.name}</a><span>{source.note}</span></li>)}</ol>
        </section>
        </div>
      </article>
    </main>
    <Footer articleMode />
  </>;
}


const guideBanners = [
  { eyebrow: 'Build your HR support plan', title: 'Define the work before hiring.', text: 'Share the positions, systems, hours, and approval points your team needs. A staffing specialist can use that context to discuss fit.', label: 'Book a free consultation', href: '/contact-us' },
  { eyebrow: 'Compare support options', title: 'Need help with payroll, hiring, or policy?', text: 'Pick only the tasks you need. Keep the calls that shape your team in house.', label: 'Review HR support services', href: '/services' },
  { eyebrow: 'Start small', title: 'Ready to test a small HR handoff?', text: "Share your headcount, main tasks, and top pain points. We'll suggest a simple first step.", label: 'Plan your support', href: '/contact-us' },
] as const;

function renderInlineGuideText(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) return <a key={`${match[2]}-${index}`} href={match[2]}>{match[1]}</a>;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={`strong-${index}`}>{bold[1]}</strong>;
    return part;
  });
}

function GuideBanner({ banner }: { banner: typeof guideBanners[number] }) {
  return <aside className="hr-article-banner owner-sheet-banner" data-owner-banner>
    <div><p className="eyebrow">{banner.eyebrow}</p><h2>{banner.title}</h2><p>{banner.text}</p></div>
    <a className="owner-sheet-banner-button" data-banner-cta href={banner.href}>{banner.label}</a>
  </aside>;
}

function GuideArticlePage({ guide }: { guide: GuideArticle }) {
  const url = `${base}/blog/${guide.slug}`;
  const image = `${base}${guide.heroImage}`;
  const tocItems = [
    ...guide.sections.map((section) => ({ id: section.id, label: section.heading })),
    { id: guide.faq.id, label: guide.faq.heading },
  ];
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: guide.title,
    description: guide.description,
    image,
    datePublished: guide.published,
    dateModified: guide.updated,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: site.brand, url: base },
    publisher: { '@type': 'Organization', name: site.brand, url: base },
    citation: guide.references.items.map((item) => item.url),
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.paragraphs.join(' ').replace(/\*\*([^*]+)\*\*/g, '$1') },
    })),
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
      { '@type': 'ListItem', position: 3, name: guide.title, item: url },
    ],
  };

  return <>
    <Header articleMode />
    <main className="hr-article hr-guide-article owner-split-hero" data-article-revision={guide.revision}>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbSchema} />
      <header className="hr-article-hero">
        <div className="container hr-article-hero-grid">
          <div>
            <p className="eyebrow">{guide.categoryLabel}</p>
            <h1>{guide.title}</h1>
            <p className="lead">{guide.description}</p>
            <div className="hr-article-meta">
              <span className="hr-article-date">Published <time dateTime={guide.published}>{formatPublicDate(guide.published)}</time></span>
              <span>{guide.minutes} minute read</span>
            </div>
          </div>
          <figure className="hr-guide-hero-media">
            <img src={guide.heroImage} alt={guide.title} width={1200} height={630} loading="eager" />
          </figure>
        </div>
      </header>

      <article className="hr-article-body hr-guide-layout">
        <div className="owner-article-body" data-article-body>
          {guide.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

          <GuideBanner banner={guideBanners[0]} />

          {guide.sections.map((section, index) => (
            <Fragment key={section.id}>
              <section className="hr-guide-section">
                <h2 id={section.id}>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{renderInlineGuideText(paragraph)}</p>)}
              </section>
              {index === 2 ? <GuideBanner banner={guideBanners[1]} /> : null}
            </Fragment>
          ))}

          <section className="hr-guide-faq" aria-labelledby={guide.faq.id}>
            <h2 id={guide.faq.id}>{guide.faq.heading}</h2>
            {guide.faq.items.map((item) => (
              <div className="hr-guide-faq-item" key={item.id}>
                <h3 id={item.id}>{item.question}</h3>
                {item.paragraphs.map((paragraph) => <p key={paragraph}>{renderInlineGuideText(paragraph)}</p>)}
              </div>
            ))}
          </section>

          <GuideBanner banner={guideBanners[2]} />

          <section className="hr-guide-references" aria-labelledby={guide.references.id}>
            <h2 id={guide.references.id}>{guide.references.heading}</h2>
            <ul>
              {guide.references.items.map((item) => <li key={item.url}><a href={item.url} rel="noopener noreferrer">{item.label}</a></li>)}
            </ul>
          </section>
        </div>

        <aside className="owner-article-sidebar" aria-label="Article sidebar">
          <ActiveTableOfContents items={tocItems} title="Article contents" />
          <div className="owner-consult-card">
            <h2>Plan the handoff</h2>
            <p>Start with one task and a clear owner. We&apos;ll help you map the handoff and keep control of people decisions.</p>
            <a className="owner-sidebar-cta" data-sidebar-cta href="/contact-us">Plan your HR support</a>
          </div>
        </aside>
      </article>
    </main>
    <Footer articleMode />
  </>;
}
