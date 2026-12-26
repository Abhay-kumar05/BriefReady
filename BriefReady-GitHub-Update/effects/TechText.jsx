'use client';

import {useRef} from 'react';
import './TechText.css';

// BriefReady's header adaptation of TechText. Each character has one ink
// layer, its own advance width and a fixed place on the shared baseline.
export default function TechText({text}) {
  const drag = useRef(null);
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function press(event) {
    if (!event.isPrimary || event.button !== 0 || reduced()) return;
    const letter = event.currentTarget;
    // A pointer can already be released when its event is replayed after hydration.
    try {
      letter.setPointerCapture?.(event.pointerId);
    } catch (error) {
      if (error.name !== 'NotFoundError') throw error;
    }
    drag.current = {pointer: event.pointerId, y: event.clientY, moved: false};
  }

  function move(event) {
    const active = drag.current;
    if (active?.pointer !== event.pointerId) return;
    const dy = event.clientY - active.y;
    if (Math.abs(dy) > 3) active.moved = true;
    if (!active.moved) return;
    // Only allow a vertical lift, so no two letters can cover one another.
    const letter = event.currentTarget;
    const limit = letter.offsetHeight * 0.19;
    letter.style.transform = 'translateY(' + Math.round(Math.max(-limit, Math.min(limit, dy))) + 'px)';
  }

  function release(event) {
    const active = drag.current;
    if (active?.pointer !== event.pointerId) return;
    drag.current = null;
    const letter = event.currentTarget;
    letter.style.removeProperty('transform');
    if (event.type !== 'pointerup' || active.moved || reduced()) return;
    const letters = Array.from(letter.parentElement.children);
    const center = letters.indexOf(letter);
    letters.forEach((node, i) => {
      const distance = Math.abs(center - i);
      if (distance > 3 || !node.animate) return;
      const height = [5, 3, 2, 1][distance];
      node.animate([
        {transform: 'translateY(0)'},
        {transform: 'translateY(-' + height + 'px)', color: '#245de6', offset: 0.32},
        {transform: 'translateY(1px)', offset: 0.72},
        {transform: 'translateY(0)'}
      ], {duration: 360, delay: distance * 48, easing: 'ease-out'});
    });
  }

  return <span className="tech-text" role="img" aria-label={text}>
    {Array.from(text, (letter, i) =>
      <span key={i} style={{'--i': i}} onPointerDown={press} onPointerMove={move}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        {letter}
      </span>
    )}
  </span>;
}
