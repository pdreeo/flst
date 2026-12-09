import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        alignContent: 'end',
        gap: 24,
        padding: 'var(--margin)',
      }}
    >
      <p className="label" style={{ color: 'var(--graphite)' }}>
        erro 404
      </p>
      <h1 className="title" style={{ fontSize: 'clamp(56px, 12vw, 200px)' }}>
        nada aqui.
      </h1>
      <Link href="/" style={{ fontSize: 'var(--t-small)', fontWeight: 560, textDecoration: 'underline' }}>
        voltar para o FLST
      </Link>
    </main>
  );
}
