// @ts-nocheck
import { topics, swaps, regulars } from '@/data/banter.js';
import * as P from './data/portfolio';
import { allowedTopic, LIMITS } from './enhancementRules';
export class Banter {
  recent = new Map(); serial = 0; next = 0; bubbles = []; heard = new Set();
  line(now, mode, weather, achievement = '') {
    const keys = Object.keys(topics).filter(k => k !== 'replies' && allowedTopic(k, mode));
    keys.push('tech');
    let text = '', id = '', topic = '';
    for (let i = 0; i < 250; i++) {
      const n = this.serial++; topic = keys[n % keys.length];
      const pool = topic === 'tech' ? P.projects.map(p => `${p.name}: ${p.summary}`).concat(P.clubs.map(c => `Anandhu is part of ${c.name}.`)) : topics[topic];
      const index = Math.floor(n / keys.length) % pool.length; const base = pool[index];
      text = base.replace(/\{(\w+)\}/g, (_, k) => k === 'number' ? String(7 + n % 83) : k === 'weather' ? weather.replaceAll('-', ' ') : swaps[k]?.[n % swaps[k].length] || k);
      if (achievement && topic === 'daily') text = `Our visitor just earned ${achievement}. Athu sheriya!`;
      text = text.replace(/µ/g,'u').replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/[^\x20-\x7e]/g,'');
      if (mode === 'tech' || n > 120) text += ` ${topics.replies[n % topics.replies.length]} Cup ${1+n%97} is ready.`;
      id = topic === 'rumours' ? `rumour-${index}` : text;
      if (!this.recent.has(text) || now - this.recent.get(text) >= LIMITS.memorySeconds) break;
    }
    this.recent.set(text, now);
    for (const [t, at] of this.recent) if (now - at >= LIMITS.memorySeconds) this.recent.delete(t);
    return { text, topic, id };
  }
  update(now, near, mode, weather, activeIds, achievement) {
    this.bubbles = this.bubbles.filter(b => b.until > now && activeIds.includes(b.regular));
    if (!near) { this.bubbles = []; return null; }
    if (now < this.next || !activeIds.length) return null;
    this.next = now + 4.5;
    const line = this.line(now, mode, weather, achievement);
    const regular = activeIds[this.serial % activeIds.length];
    this.bubbles = [...this.bubbles.filter(b => b.regular !== regular), { ...line, regular, until: now + 7 }].slice(-LIMITS.bubbles);
    return { ...line, regular };
  }
}
export { regulars };
