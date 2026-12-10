'use client';

import { STATS } from '@/lib/releases';
import { IndexList } from './IndexList';
import s from './Archive.module.css';

/** every release as a printed index: name large, facts small, the cover surfacing under the pointer */
export function Archive() {
  const minutes = Math.floor(STATS.totalMs / 60000);
  const seconds = String(Math.floor(STATS.totalMs / 1000) % 60).padStart(2, '0');
  return (
    <section id="arquivo" className={s.archive} aria-labelledby="arquivo-title">
      <div className={s.head}>
        <h2 id="arquivo-title" className={`title worn ${s.h2}`}>
          arquivo.
        </h2>
        <p className={s.stats}>
          <span className="num">({STATS.releases}) singles</span>
          <span className="num">({STATS.tracks}) faixas</span>
          <span className="num">
            ({minutes}:{seconds}) no total
          </span>
        </p>
        <p className={s.note}>passe o cursor por um título para ver a capa. clique para abrir o lançamento.</p>
      </div>
      <IndexList />
    </section>
  );
}
