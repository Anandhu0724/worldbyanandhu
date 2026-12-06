export function explorationGoals(stats: { houses: number; housesTotal: number; zones: number; zonesTotal: number; friends: number; friendsTotal: number; collectibles: number; collectiblesTotal: number; achievements: string[] }) {
  return [
    { id: "houses", title: "Code explorer", target: "colony", done: stats.houses, total: stats.housesTotal, detail: "Visit every project house" },
    { id: "zones", title: "World wanderer", target: "tea", done: stats.zones, total: stats.zonesTotal, detail: "Discover every region" },
    { id: "friends", title: "Meet the village", target: "friends", done: stats.friends, total: stats.friendsTotal, detail: "Talk to every friend" },
    { id: "collectibles", title: "Skill collector", target: "forest", done: stats.collectibles, total: stats.collectiblesTotal, detail: "Find the skill orbs and Summit Star" },
    { id: "secrets", title: "Off the beaten path", target: "forest", done: stats.achievements.filter((id) => id.startsWith("spot-")).length, total: 5, detail: "Find five hidden viewpoints and gardens" },
  ];
}