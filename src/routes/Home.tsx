import './home.css';

/** Pořadí = cesta hlášení: od hřiště přes kontrolu a režii až do vysílání. */
const FLOW = [
  { href: '/hriste', title: 'Hřiště', desc: 'Vybrat hráče, zaškrtnout, co udělal, odeslat ke kontrole.', device: 'mobil' },
  { href: '/kontrola', title: 'Kontrola', desc: 'Schválit nebo zamítnout hlášení. Do režie jde jen schválené.', device: 'tablet' },
  { href: '/panel', title: 'Režie', desc: 'Náhled výstupu, spouštění grafik, export pro vMix.', device: 'desktop' },
  { href: '/overlay', title: 'Overlay', desc: '1920 × 1080 s průhledností pro vMix Browser input.', device: 'vMix' },
];

export function Home() {
  return (
    <div className="home">
      <header className="home-head">
        <h1 className="home-title">Rupra</h1>
        <p className="home-lead">Živá grafika pro ragbyové přenosy</p>
        <span className="home-ver">gama</span>
      </header>

      <ol className="home-flow">
        {FLOW.map((r, i) => (
          <li key={r.href}>
            <a className="home-step" href={r.href} target={r.href === '/hriste' ? undefined : '_blank'} rel="noreferrer">
              <span className="home-n tabular">{String(i + 1).padStart(2, '0')}</span>
              <span className="home-step-body">
                <b>{r.title}</b>
                <span>{r.desc}</span>
              </span>
              <code>
                {r.href} · {r.device}
              </code>
            </a>
          </li>
        ))}
      </ol>

      <p className="home-alt">
        Bez kontroly: <a href="/zapis">přímý zápis</a> posílá body, čas a karty rovnou do režie.
      </p>
    </div>
  );
}
