// Wissen: Kapitelliste mit Suche, Artikelansicht und Glossar. Inhalte stehen in src/knowledge/.
import { enterPage } from '../components/motion.js';
import { Cup } from '../components/Drawings.jsx';
import GoRow from '../components/GoRow.jsx';
import Icon from '../components/Icon.jsx';
import SubPage from '../components/SubPage.jsx';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/i18n.jsx';
import { knowledgeDe } from '../knowledge/de.js';
import { knowledgeEn } from '../knowledge/en.js';

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function blockText(b) {
  const [type, body] = b;
  if (type === 'ul') return body.join(' ');
  if (type === 'drinks') return body.map(([, name, text]) => `${name} ${text}`).join(' ');
  if (type === 'table') return [...body.head, ...body.rows.flat()].join(' ');
  return body;
}
const chapterText = (c) => norm([c.title, c.lead, ...c.blocks.map(blockText)].join(' '));

function Block({ block, labels }) {
  const [type, body] = block;
  if (type === 'h') return <h3 className="k-h">{body}</h3>;
  if (type === 'p') return <p className="k-p">{body}</p>;
  if (type === 'ul') return <ul className="k-ul">{body.map((li) => <li key={li}>{li}</li>)}</ul>;
  if (type === 'drinks') {
    return (
      <ul className="line-list k-drinks">
        {body.map(([id, name, text]) => (
          <li key={id} className="line-row flat">
            <span className="line-pic"><Cup drink={id} size={40} /></span>
            <span className="line-main"><span className="line-title">{name}</span><span className="k-drink-text">{text}</span></span>
          </li>
        ))}
      </ul>
    );
  }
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

// Reihenfolge und Symbole der Übersicht. «Weiter mit» folgt derselben Reihenfolge.
const GROUPS = [
  ['bean', [['overview', 'route'], ['beans', 'bean'], ['roast', 'flame']]],
  ['make', [['grinding', 'grinder'], ['extraction', 'clock'], ['espresso', 'cup'], ['pressure', 'gauge'], ['temperature', 'thermo'], ['water', 'drop'], ['methods', 'scale']]],
  ['drink', [['drinks', 'cup'], ['milk', 'drop'], ['taste', 'smile'], ['troubleshooting', 'search']]],
  ['care', [['care', 'spark'], ['app', 'phone'], ['glossary', 'book']]],
];
const ORDER = GROUPS.flatMap(([, rows]) => rows.map(([id]) => id)).filter((id) => id !== 'glossary');

export default function KnowledgeScreen({ initialId = null, fromLink = false, onBack }) {
  const { t, lang } = useI18n();
  const K = lang === 'en' ? knowledgeEn : knowledgeDe;
  const [openId, setOpenId] = useState(initialId);
  const [query, setQuery] = useState('');

  // Kam man über einen Verweis aus der App, führt "Zurück" dorthin. Sonst zur Kapitelliste.
  const back = () => (fromLink && openId === initialId ? onBack() : setOpenId(null));
  const backLabel = fromLink && openId === initialId ? t('common.back') : t('knowledge.title');

  const q = norm(query.trim());
  // Beim Zurückgehen kommt die Liste von links (Kapitel: siehe SubPage).
  const listRef = useRef(null);
  const wasOpen = useRef(false);
  // Zurück aus einem Kapitel: wieder an derselben Stelle der Liste (UM-27Q1-064).
  const listScroll = useRef(0);
  useLayoutEffect(() => {
    if (!openId && wasOpen.current) { window.scrollTo(0, listScroll.current); enterPage(listRef.current, -28); }
    else if (openId && !wasOpen.current) listScroll.current = lastListScroll.current;
    wasOpen.current = Boolean(openId);
  }, [openId]);
  // Scroll-Stelle der Liste, solange sie zu sehen ist (beim Öffnen eines Kapitels springt die Seite nach oben).
  const lastListScroll = useRef(0);
  useEffect(() => {
    if (openId) return undefined;
    const onScroll = () => { lastListScroll.current = window.scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [openId]);

  const texts = useMemo(() => K.chapters.map((c) => [c, chapterText(c)]), [K]);
  const found = new Set(texts.filter(([, txt]) => !q || txt.includes(q)).map(([c]) => c.id));
  const glossary = q ? K.glossary.filter(([term, text]) => norm(`${term} ${text}`).includes(q)) : K.glossary;
  if (glossary.length) found.add('glossary');
  const byId = new Map(K.chapters.map((c) => [c.id, c]));
  const chapter = byId.get(openId);

  if (openId === 'glossary') {
    return (
      <SubPage key="glossary" className="knowledge" title={t('knowledge.glossary')} backLabel={backLabel} onBack={back}>
        <dl className="card k-glossary">
          {K.glossary.map(([term, text]) => (
            <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </SubPage>
    );
  }

  if (chapter) {
    const index = ORDER.indexOf(chapter.id);
    const next = byId.get(ORDER[index + 1]);
    return (
      <SubPage key={chapter.id} className="knowledge" title={t('knowledge.title')} backLabel={backLabel} onBack={back}>
        <p className="k-kicker">{t('knowledge.chapter', { n: index + 1, total: ORDER.length })} · {t('knowledge.minutes', { n: chapter.minutes })}</p>
        <h2 className="k-title">{chapter.title}</h2>
        <p className="k-lead">{chapter.lead}</p>
        {chapter.blocks.map((b, i) => <Block key={i} block={b} labels={K.labels} />)}
        <p className="muted small k-source">{t('knowledge.source')}</p>
        {next && (
          <div className="card line-card"><button type="button" className="line-row" onClick={() => setOpenId(next.id)}>
            <span className="line-main"><span className="line-sub">{t('knowledge.next')}</span><span className="line-title">{next.title}</span></span>
            <Icon name="right" size={20} className="line-go" />
          </button></div>
        )}
      </SubPage>
    );
  }

  return (
    <div className="stack knowledge" ref={listRef}>
      <label className="k-search">
        <Icon name="search" size={20} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={t('knowledge.search')} aria-label={t('knowledge.search')} enterKeyHint="search" />
      </label>
      {found.size === 0 && <p className="muted">{t('knowledge.none')}</p>}
      {GROUPS.map(([group, rows]) => {
        const shown = rows.filter(([id]) => found.has(id));
        return shown.length > 0 && (
          <section key={group} className="day-group">
            <h2 className="day-title">{t(`knowledge.group.${group}`)}</h2>
            <div className="card line-card">
              {shown.map(([id, icon]) => (
                <GoRow key={id} icon={icon} onClick={() => setOpenId(id)}
                  title={id === 'glossary' ? t('knowledge.glossary') : byId.get(id).title}
                  sub={id === 'glossary' ? (q ? t('knowledge.glossaryHits', { n: glossary.length }) : null) : byId.get(id).lead} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
