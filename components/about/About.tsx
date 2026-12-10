'use client';

import { useEffect, useRef } from 'react';
import { ARTIST, STATS } from '@/lib/releases';
import { longDuration } from '@/lib/format';
import { EASE, gsap, prefersReducedMotion, SplitText } from '@/lib/gsap';
import { Picture } from '@/components/ui/Picture';
import { useMotion } from '@/components/motion/MotionProvider';
import s from './About.module.css';

export function About() {
  const rootRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const { stage } = useMotion();

  useEffect(() => {
    if (stage === 'boot') return;
    const root = rootRef.current!;
    const reduce = prefersReducedMotion();
    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      // the statement arrives line by line, once
      if (!reduce && statementRef.current) {
        split = SplitText.create(statementRef.current, { type: 'lines', mask: 'lines', linesClass: s.line });
        gsap.from(split.lines, {
          yPercent: 105,
          duration: 1.1,
          stagger: 0.09,
          ease: EASE.out,
          scrollTrigger: { trigger: statementRef.current, start: 'top 82%', once: true },
        });
      }
      // the banner opens like a frame being pulled wide
      const band = bandRef.current!;
      const img = band.querySelector('img');
      if (!reduce) {
        gsap.fromTo(
          band,
          { clipPath: 'inset(14% 22% 14% 22%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: band, start: 'top 95%', end: 'center 55%', scrub: true },
          },
        );
        gsap.fromTo(
          img,
          { scale: 1.18 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      }
    }, root);
    return () => {
      ctx.revert();
      split?.revert();
    };
  }, [stage]);

  return (
    <section ref={rootRef} id="sobre" className={s.about} aria-labelledby="sobre-title">
      <div className={s.top}>
        <h2 id="sobre-title" className={`title worn ${s.h2}`}>
          sobre.
        </h2>
        <Picture
          base="/media/artist/avatar"
          widths={[320, 627]}
          sizes="120px"
          width={627}
          height={627}
          alt="foto de perfil do FLST no spotify: um gato preto contra a luz do sol"
          className={s.avatar}
          imgClassName={s.avatarImg}
        />
      </div>

      <p ref={statementRef} className={`worn ${s.statement}`}>
        {ARTIST.bio}
      </p>

      <div className={s.text}>
        <p>
          {STATS.releases === 16 ? 'dezesseis' : STATS.releases} singles entre março e dezembro de 2026. nenhuma das {STATS.tracks} faixas passa de três minutos.
        </p>
        <p>
          a maioria das capas é um objeto sozinho num fundo branco: um fone embolado, um pica-pau, uma chave
          derretendo, um anjo de pedra, um copo de isopor. os títulos vêm quase sempre em minúsculas e terminados em
          ponto.
        </p>
      </div>

      <div ref={bandRef} className={`grain ${s.band}`}>
        <Picture
          base="/media/artist/banner"
          widths={[800, 1493]}
          sizes="100vw"
          width={1493}
          height={640}
          alt="quatro cordeiros saltando num pasto verde sob céu nublado, a imagem de capa do perfil do FLST"
          imgClassName={s.bandImg}
        />
      </div>

      <dl className={s.facts}>
        <div>
          <dt className="label">projeto</dt>
          <dd>{ARTIST.name}</dd>
        </div>
        <div>
          <dt className="label">direção e gestão</dt>
          <dd>{ARTIST.company}</dd>
        </div>
        <div>
          <dt className="label">lançamentos</dt>
          <dd className="num">{STATS.releases} singles</dd>
        </div>
        <div>
          <dt className="label">faixas</dt>
          <dd className="num">
            {STATS.tracks}, {longDuration(STATS.totalMs)} no total
          </dd>
        </div>
        <div>
          <dt className="label">parcerias</dt>
          <dd>
            {STATS.featurings.map((f) => (
              <span key={f.artist} className={s.feat}>
                {f.artist} em {f.release.title}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="label">catálogo</dt>
          <dd>{ARTIST.catalogGenre}</dd>
        </div>
      </dl>
    </section>
  );
}
