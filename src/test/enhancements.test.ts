import { describe, expect, it } from 'vitest';
import { LIMITS, allowedTopic, orderVisit, rainAmount, seasonAt, weatherAt, mergeWorldSettings, weatherBudget } from '@/game/enhancementRules';
import { Banter } from '@/game/banter';

describe('living-world safeguards', () => {
 it('migrates legacy rain to an explicit lock without overriding a newer weather choice',()=>{
  expect(mergeWorldSettings({weather:'auto'},{rain:true})['weather']).toBe('light-rain');
  expect(mergeWorldSettings({weather:'auto'},{rain:true,weather:'clear'})['weather']).toBe('clear');
 });
 it('shares the 150-effect budget and removes weather effects in Low Graphics',()=>{
  expect(weatherBudget(100,false)).toBe(20);expect(weatherBudget(150,false)).toBe(0);expect(weatherBudget(0,true)).toBe(0);
 });
 it('caps particles at 150, wildlife at 40 and tea bubbles at four', () => {
  expect(LIMITS.particles).toBe(150); expect(LIMITS.wildlife).toBe(40); expect(LIMITS.bubbles).toBe(4); expect(LIMITS.teaParticles).toBe(30);
 });
 it('respects locked weather even during monsoon season', () => {
  expect(weatherAt(900,'clear',true)).toBe('clear'); expect(rainAmount('clear')).toBe(0); expect(rainAmount('storm')).toBe(1);
 });
 it('uses IST calendar months for seasonal decoration', () => {
  expect(seasonAt(Date.parse('2026-07-31T20:00:00Z'))).toBe('onam'); expect(seasonAt(Date.parse('2026-12-06T09:45:00Z'))).toBe('none'); expect(seasonAt(0,'monsoon')).toBe('monsoon');
 });
 it('removes politics in Light mode and non-tech topics in Tech only mode', () => {
  expect(allowedTopic('politics','light')).toBe(false); expect(allowedTopic('weather','light')).toBe(true); expect(allowedTopic('weather','tech')).toBe(false); expect(allowedTopic('tech','tech')).toBe(true);
 });
 it('unlocks Regular only on the third distinct shop visit', () => {
  const flags: Record<string, any> = {};
  expect(orderVisit(flags,1000)).toBe(false); expect(orderVisit(flags,2000)).toBe(false); expect(flags['teaVisits']).toBe(1);
  flags['teaVisitOpen']=false; expect(orderVisit(flags,3000)).toBe(false);
  flags['teaVisitOpen']=false; expect(orderVisit(flags,4000)).toBe(true); expect(flags['teaVisits']).toBe(3); expect(flags['teaBoostUntil']).toBe(49000);
 });
 it('never repeats an exact banter line during five minutes', () => {
  const b=new Banter(), seen=new Set<string>();
  for(let t=0;t<300;t+=4.5){const line=b.line(t,'full','cloudy');expect(seen.has(line.text)).toBe(false);expect(line.text).toMatch(/^[\x20-\x7E]+$/);seen.add(line.text);}
 });
 it('keeps conversation bubbles within the four-bubble cap and deactivates beyond 12 tiles', () => {
  const b=new Banter();for(let t=0;t<300;t+=4.5){b.update(t,true,'full','clear',['master','teacher','student','elder'],'');expect(b.bubbles.length).toBeLessThanOrEqual(4);}b.update(301,false,'full','clear',[],'');expect(b.bubbles).toHaveLength(0);
 });
});
