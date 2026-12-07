// @ts-nocheck
import { describe, expect, it, vi } from "vitest";
import { buildInterior, buildOverworld, buildUnderwater, tileAt, WALK, WATERS, ZONES } from "@/game/world";
import { T } from "@/game/art";

const engine = () => ({
  modal: vi.fn(), say: vi.fn(), npcSay: vi.fn(), friendTalk: vi.fn(),
  enterInterior: vi.fn(), busTravelTo: vi.fn(), repoModal: vi.fn(), achieve: vi.fn(),
});

describe("connected world", () => {
  it("uses the detailed cottage and summer tree assets in Start Village", () => {
    const s = buildOverworld(engine());
    const home = s.objects.find((o) => o.kind === "building" && o.name === "Anandhu's House");
    expect(home.img).toBe("pack_summer_house");
    expect([home.drawWidth, home.drawHeight]).toEqual([135, 180]);
    expect(s.objects.some((o) => o.kind === "tree" && o.img.startsWith("pack_summer_tree_"))).toBe(true);
    expect(s.objects.filter((o) => o.img === "pack_summer_tent")).toHaveLength(3);
    expect(s.objects.some((o) => o.img === "pack_summer_bridge_horizontal")).toBe(false);
    expect(s.tiles.filter((tile) => tile === T.BRIDGE)).toHaveLength(9);
  });
  it('replaces Rebeen’s private house with the shared Resting Mansion', () => {
    const e=engine(), s=buildOverworld(e);
    expect(s.objects.some(o=>o.name === "Rebeen Thomas's House")).toBe(false);
    const mansion=s.objects.find(o=>o.name==='Resting Mansion');
    expect(mansion).toBeDefined(); mansion.enter();
    expect(e.enterInterior).toHaveBeenCalledWith('mansion');
    expect(reachable(s).has(`${mansion.door[0]},${mansion.door[1]+1}`)).toBe(true);
  });
  it('provides accessible rest, sleep, meals, toilet and shower facilities for everyone', () => {
    const e=engine(),s=buildInterior(e,'mansion'),seen=reachable(s);
    for(const action of ['rest','sleep','eat','toilet','shower']) {
      const fixture=s.objects.find(o=>o.mansionAction===action||o.action===action);
      expect(fixture,action).toBeDefined();
      expect([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has(`${fixture.x+dx},${fixture.y+dy}`)),action).toBe(true);
      fixture.interact();expect(e.modal).toHaveBeenCalledWith('mansion',{action});
    }
    expect(s.objects.filter(o=>o.mansionGuest!==undefined)).toHaveLength(4);
    expect(seen.has(s.exit.join(','))).toBe(true);
  });
  it('places all supplied Friends Village characters with gender-matched looks and roaming behavior', () => {
    const s = buildOverworld(engine());
    const villageFriends = s.objects.filter(o => o.kind === 'npc' && o.friendId?.startsWith('vf'));
    expect(villageFriends).toHaveLength(16);
    expect(villageFriends.slice(-3).map(o => o.name)).toEqual(['Alan Jacob', 'Advaith Aikkulath', 'Alphin Mathew']);
    expect(villageFriends.filter(o => ['vf2', 'vf3', 'vf4', 'vf7', 'vf8'].includes(o.friendId)).map(o => o.portrait)).toEqual(['av_27', 'av_13', 'av_15', 'av_15', 'av_20']);
    expect(villageFriends.every(o => !o.spriteKey)).toBe(true);
    for (const friend of villageFriends) {
      expect(friend.roam).toBeGreaterThan(2);
      expect(friend.roamBounds).toEqual([9,61,37,26]);
      expect(reachable(s).has(`${friend.x},${friend.y}`)).toBe(true);
      expect(friend.look.gender).toBe(['vf1', 'vf5', 'vf11', 'vf12'].includes(friend.friendId) ? 'girl' : 'boy');
    }
  });
  it('keeps the roaming bus route clear through Campus, Start Village and Code Colony', () => {
    const s = buildOverworld(engine());
    const bus = s.objects.find(o => o.kind === 'bus');
    expect(bus.solidTiles).toEqual([]);
    for (let x=20;x<=98;x++) for (const y of [46,47]) {
      expect(WALK.has(tileAt(s,x,y))).toBe(true);
      expect(s.solid.has(`${x},${y}`),`bus road ${x},${y}`).toBe(false);
    }
  });
  it('builds a walkable Jai Krishna cabin with Libu and three working destination choices', () => {
    const e=engine(), s=buildInterior(e,'bus'), libu=s.objects.find(o=>o.name==='Libu');
    expect(s.name).toBe('Jai Krishna Bus');
    expect(s.busInterior).toBe(true);
    expect(reachable(s).has(s.exit.join(','))).toBe(true);
    expect(s.objects.filter(o=>o.name==='Passenger')).toHaveLength(3);
    libu.talk();
    const choices=e.npcSay.mock.calls[0][3].choices;
    expect(choices.map(choice=>choice.label)).toEqual(["Friends' Village",'Start Street','Code Colony']);
    choices.forEach(choice=>choice.action());
    expect(e.busTravelTo.mock.calls.map(call=>call[0])).toEqual(['friends','start','colony']);
  });
  it("omits the rejected bus stop and flat library, church and temple additions", () => {
    const s = buildOverworld(engine());
    for (const art of ["busstop", "library", "church", "temple"]) {
      expect(s.objects.some((o) => o.kind === "living" && o.art === art)).toBe(false);
    }
  });
  it("keeps the direct village-to-memory gate open in both directions without equipment", () => {
    const s = buildOverworld(engine());
    for (const x of [60, 61]) for (let y = 54; y <= 59; y++) {
      expect(WALK.has(tileAt(s, x, y)), `gate ${x},${y}`).toBe(true);
      expect(s.solid.has(`${x},${y}`)).toBe(false);
    }
  });
  it("keeps every zone entrance reachable from the player spawn through walkable gates", () => {
    const s = buildOverworld(engine());
    const queue = [s.spawn];
    const seen = new Set([s.spawn.join(",")]);
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
        if (seen.has(key) || !WALK.has(tileAt(s, nx, ny)) || s.solid.has(key)) continue;
        seen.add(key); queue.push([nx, ny]);
      }
    }
    for (const zone of ZONES) {
      expect(seen.has(zone.entry.join(",")), `${zone.name} entry ${zone.entry}`).toBe(true);
    }
  });

  it("uses solid hedges, fences and mountain faces instead of open grass between districts", () => {
    const s = buildOverworld(engine());
    expect(tileAt(s, 49, 40)).toBe(T.FENCE);
    expect(tileAt(s, 60, 36)).toBe(T.PATH);
    expect(tileAt(s, 90, 21)).toBe(T.MOUNTAIN);
    expect(WALK.has(T.FENCE)).toBe(false);
    expect(WALK.has(T.HEDGE)).toBe(false);
    expect(WALK.has(T.MOUNTAIN)).toBe(false);
  });
  it("provides a reachable front approach to every house, including all twelve repository cottages", () => {
    const s = buildOverworld(engine());
    const seen = reachable(s);
    const houses = s.objects.filter((o) => o.kind === "building");
    expect(houses.filter((o) => o.repoIndex != null)).toHaveLength(12);
    for (const house of houses) expect(seen.has(`${house.door[0]},${house.door[1] + 1}`), `${house.name} at ${house.door}`).toBe(true);
  });
  it('opens a three-tile fence corridor below every house door', () => {
    const s=buildOverworld(engine());
    for(const b of s.objects.filter(o=>o.kind==='building')) for(let y=b.door[1]+1;y<=b.door[1]+3;y++) {
      expect(WALK.has(tileAt(s,b.door[0],y)),`${b.name} approach ${b.door[0]},${y}`).toBe(true);
      if (y===b.door[1]+1) expect(s.solid.has(`${b.door[0]},${y}`),b.name).toBe(false);
    }
  });
  it("keeps every collectible and interactive landmark accessible with equipment", () => {
    const s = buildOverworld(engine()); const seen = reachable(s);
    for (const o of s.objects) {
      if (o.kind === "item") expect(seen.has(`${o.x},${o.y}`), o.id).toBe(true);
      if (!o.interact || o.kind === "building") continue;
      const points = o.interTiles || [[o.x, o.y]];
      const accessible = points.some(([x, y]) => [[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => seen.has(`${a},${b}`)));
      expect(accessible, `${o.prop || o.kind} at ${o.x},${o.y}`).toBe(true);
    }
  });
  it("uses visible mountain terrain for the western mountain wall", () => {
    const s = buildOverworld(engine());
    expect(tileAt(s, 86, 10)).toBe(T.MOUNTAIN);
    expect(tileAt(s, 87, 10)).toBe(T.MOUNTAIN);
    expect(s.solid.has("86,10")).toBe(false);
  });
  it("adds mature forest trees without placing trunks on the marked loop", () => {
    const s = buildOverworld(engine());
    expect(s.objects.filter((o) => o.kind === "tree" && o.x >= 108 && o.x <= 116 && o.y >= 24 && o.y < 67).length).toBeGreaterThan(25);
    for (let y = 38; y <= 58; y++) for (let x = 109; x <= 110; x++) expect(s.solid.has(`${x},${y}`)).toBe(false);
  });
});

function reachable(s) {
  const queue = [s.spawn]; const seen = new Set([s.spawn.join(",")]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`, t = tileAt(s, nx, ny);
      if (seen.has(key) || !(WALK.has(t) || WATERS.has(t) || t === T.CLIFF) || s.solid.has(key)) continue;
      if (t === T.CLIFF && dx !== 0 || t === T.STEPS && dy === -1) continue;
      seen.add(key); queue.push([nx, ny]);
    }
  }
  return seen;
}

describe("repository cottages", () => {
  it('uses the interior pack to furnish houses and enlarge repo showcases', () => {
    const e=engine(), home=buildInterior(e,'home'), repo=buildInterior(e,'repo',{id:'repo-0',repoIndex:0});
    expect(home.objects.some(o=>o.img==='interior_sofa_rust')).toBe(true);
    expect(home.objects.some(o=>o.img==='interior_tv')).toBe(true);
    expect(repo.objects.some(o=>o.img==='interior_sofa_rust')).toBe(true);
    expect(repo.objects.some(o=>o.img==='interior_tv')).toBe(true);
    expect(repo.objects.find(o=>o.img==='repo_street').s).toBe(0.36);
  });
  it("builds a real interior with an interactive repository terminal", () => {
    const E = engine();
    const s = buildInterior(E, "repo", { id: "repo-0", repoIndex: 0 });
    expect(s.name).toContain("RUNFREE-Marathon");
    expect(s.indoor).toBe(true);
    const terminal = s.objects.find((o) => o.prop === "terminal");
    expect(terminal.interact).toBeTypeOf("function");
    terminal.interact();
    expect(E.modal).toHaveBeenCalledWith("repo", expect.objectContaining({ name: "RUNFREE-Marathon" }));
  });
});

describe('dive-only chapel',()=>{
  it('places its only door underwater and keeps its approach reachable',()=>{
    const e=engine(),over=buildOverworld(e),s=buildUnderwater(e);
    expect(over.objects.some(o=>o.img==='sunken_chapel')).toBe(false);
    const chapel=s.objects.find(o=>o.img==='sunken_chapel');
    expect(chapel).toBeDefined(); expect(reachable(s).has(`${chapel.door[0]},${chapel.door[1]+1}`)).toBe(true);
    chapel.enter();expect(e.enterInterior).toHaveBeenCalledWith('chapel');
  });
  it('keeps every underwater interaction reachable from the descent rope',()=>{
    const s=buildUnderwater(engine()),seen=reachable(s);
    for(const o of s.objects.filter(o=>o.interact||o.enter))expect((o.interTiles||[[o.x,o.y]]).some(([x,y])=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([a,b])=>seen.has(`${a},${b}`))),o.label||o.name||o.prop).toBe(true);
  });
});

describe('interior access audit',()=>{
  it('keeps each display and exit reachable in every type of house and hidden room',()=>{
    const e=engine(),kinds=[];
    e.enterInterior=(kind,data)=>kinds.push([kind,data]);
    for(const o of buildOverworld(e).objects) { o.enter?.(); if(['cave','ruin'].includes(o.art))o.interact?.(); }
    kinds.push(['chapel']);
    for(const [kind,data] of kinds){const s=buildInterior(e,kind,data),seen=reachable(s);
      expect(seen.has(s.exit.join(',')),`${s.name} exit`).toBe(true);
      for(const o of s.objects.filter(o=>o.interact))expect((o.interTiles||[[o.x,o.y]]).some(([x,y])=>[[x,y],[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([a,b])=>seen.has(`${a},${b}`))),`${s.name}: ${o.label||o.prop||o.img}`).toBe(true);
    }
  });
});
