// Wissen: Kapitelliste mit Suche, Artikelansicht und Glossar. Inhalte stehen in src/knowledge/.
import { enterPage } from '../components/motion.js';
import Icon from '../components/Icon.jsx';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { knowledgeDe } from '../knowledge/de.js';
import { knowledgeEn } from '../knowledge/en.js';
import { pushLayer } from '../platform/backStack.js';

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function blockText(b) {
  const [type, body] = b;
  if (type === 'ul') return body.join(' ');
  if (type === 'table') return [...body.head, ...body.rows.flat()].join(' ');
  return body;
}
const chapterText = (c) => norm([c.title, c.lead, ...c.blocks.map(blockText)].join(' '));

function Block({ block, labels }) {
  const [type, body] = block;
  if (type === 'h') return <h3 className="k-h">{body}</h3>;
  if (type === 'p') return <p className="k-p">{body}</p>;
  if (type === 'ul') return <ul className="k-ul">{body.map((li) => <li key={li}>{li}</li>)}</ul>;
  if (type === 'table') {
    // Auf dem Handy als Karten: erste Spalte als Titel, der Rest mit Spaltenname.
    return (
      <div className="k-rows" role="list">
        {body.rows.map((r, i) => (
          <div key={i} className="k-row" role="listitem">
            <div className="k-row-title">{r[0] || body.head[0]}</div>
            <dl>
              {r.slice(1).map((c, j) => (
                <div key={j}><dt>{body.head[j + 1]}</dt><dd>{c}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    );
  }
  return (
    <aside className={`k-note k-${type}`}>
      <span className="k-note-label">{labels[type]}</span>
      <p>{body}</p>
    </aside>
  );
}

export default function KnowledgeScreen({ initialId = null, fromLink = false, onBack }) {
  const { t, lang } = useI18n();
  const K = lang === 'en' ? knowledgeEn : knowledgeDe;
  const [openId, setOpenId] = useState(initialId);
  const [query, setQuery] = useState('');

  // Android-Zurücktaste: aus dem Artikel zurück zur Liste.
  useEffect(() => {
    if (!openId) return undefined;
    window.scrollTo(0, 0);
    return pushLayer(() => (fromLink && openId === initialId ? onBack() : setOpenId(null)));
  }, [openId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kam man über einen Verweis aus der App, führt "Zurück" dorthin. Sonst zur Kapitelliste.
  const back = () => (fromLink && openId === initialId ? onBack() : setOpenId(null));
  const backLabel = fromLink && openId === initialId ? t('common.back') : t('knowledge.title');

  const q = norm(query.trim());
  // Kapitel kommt von rechts, die Liste beim Zurückgehen von links.
  const rootRef = useRef(null);
  const lastOpen = useRef(openId);
  useLayoutEffect(() => {
    if (lastOpen.current === openId) return;
    lastOpen.current = openId;
    enterPage(rootRef.current, openId ? 40 : -28);
  }, [openId]);

  const texts = useMemo(() => K.chapters.map((c) => [c, chapterText(c)]), [K]);
  const chapters = q ? texts.filter(([, txt]) => txt.includes(q)).map(([c]) => c) : K.chapters;
  const glossary = q ? K.glossary.filter(([term, text]) => norm(`${term} ${text}`).includes(q)) : K.glossary;
  const chapter = K.chapters.find((c) => c.id === openId);

  if (openId === 'glossary') {
    return (
      <div className="stack knowledge" ref={rootRef}>
        <button type="button" className="btn ghost k-back" onClick={back}><Icon name="left" size={20} />{backLabel}</button>
        <h2 className="k-title">{t('knowledge.glossary')}</h2>
        <p className="muted">{t('knowledge.glossaryLead')}</p>
        <dl className="k-glossary">
          {K.glossary.map(([term, text]) => (
            <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </div>
    );
  }

  if (chapter) {
    const index = K.chapters.indexOf(chapter);
    const next = K.chapters[index + 1];
    return (
      <article className="stack knowledge" ref={rootRef}>
        <button type="button" className="btn ghost k-back" onClick={back}><Icon name="left" size={20} />{backLabel}</button>
        <p className="k-kicker">{t('knowledge.chapter', { n: index + 1, total: K.chapters.length })} · {t('knowledge.minutes', { n: chapter.minutes })}</p>
        <h2 className="k-title">{chapter.title}</h2>
        <p className="k-lead">{chapter.lead}</p>
        {chapter.blocks.map((b, i) => <Block key={i} block={b} labels={K.labels} />)}
        <p className="muted small k-source">{t('knowledge.source')}</p>
        {next && (
          <button type="button" className="k-next" onClick={() => setOpenId(next.id)}>
            <span className="k-next-label">{t('knowledge.next')}</span>
            <span className="k-next-title">{next.title}</span>
          </button>
        )}
      </article>
    );
  }

  return (
    <div className="stack knowledge" ref={rootRef}>
      <p className="muted">{t('knowledge.intro')}</p>
      <div className="k-legend" aria-label={t('knowledge.legend')}>
        {['fact', 'rule', 'tip', 'device'].map((k) => <span key={k} className={`k-chip k-${k}`}>{K.labels[k]}</span>)}
      </div>
      <input type="search" className="k-search" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder={t('knowledge.search')} aria-label={t('knowledge.search')} enterKeyHint="search" />
      {chapters.length === 0 && glossary.length === 0 && <p className="muted">{t('knowledge.none')}</p>}
      <ul className="k-list">
        {chapters.map((c) => (
          <li key={c.id}>
            <button type="button" className="k-card" onClick={() => setOpenId(c.id)}>
              <span className="k-card-title">{c.title}</span>
              <span className="k-card-lead">{c.lead}</span>
              <span className="k-card-meta">{t('knowledge.minutes', { n: c.minutes })}</span>
            </button>
          </li>
        ))}
        {glossary.length > 0 && (
          <li>
            <button type="button" className="k-card" onClick={() => setOpenId('glossary')}>
              <span className="k-card-title">{t('knowledge.glossary')}</span>
              <span className="k-card-lead">{q ? t('knowledge.glossaryHits', { n: glossary.length }) : t('knowledge.glossaryLead')}</span>
              <span className="k-card-meta">{t('knowledge.terms', { n: K.glossary.length })}</span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
