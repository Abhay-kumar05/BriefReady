import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import TechText from './TechText';
import SpotlightCard from './SpotlightCard';

// React owns only the wordmark and four sample buttons. Never pass a client
// request into either effect. The SVG fragments come from the bundled icons.
function Glyph({symbol}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"
    dangerouslySetInnerHTML={{__html: icons[symbol]}} />;
}

function Examples({items}) {
  return items.map(({label, name, subtitle, choose}) =>
    <SpotlightCard key={name} className="sample" onClick={choose}
      theme="light" spotlightColor="#367afb" intensity={0.65}
      spotlightSize={146} borderGlow={0.94} smoothing={0.2} proximity={25}>
      <span className="tile"><Glyph symbol={name}/></span>
      <span><strong>{label}</strong><small>{subtitle}</small></span>
      <Glyph symbol="chevron-right"/>
    </SpotlightCard>
  );
}

if ('IntersectionObserver' in window && window.requestAnimationFrame) {
  const samples = createRoot(document.getElementById('samples'));
  window.showExampleCards = items => flushSync(() => samples.render(<Examples items={items}/>));
  drawSamples();

  const host = document.getElementById('wordmark');
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if ('ResizeObserver' in window && !reduced?.matches && document.createElement('canvas').getContext('2d')) {
    const brand = createRoot(host);
    brand.render(<TechText text="BriefReady" fontFamily="Inter, sans-serif"
      fontWeight={735} fontSize={24} letterSpacing={-0.055}
      color="#171a21" accentColor="#245de6" reveal="letter" strokeWidth={1}
      dashLength={3} dashGap={1.5} specks={5} labels={false} guides={false}
      intro="type" introDuration={0.85} sweep={false} clickKick bounce={0.23}/>);
  }
}
