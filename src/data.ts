export type SourceTier = "announced" | "legacy" | "community";

export type BuildClassId =
  | "barbarian"
  | "druid"
  | "necromancer"
  | "rogue"
  | "sorcerer"
  | "spiritborn"
  | "paladin"
  | "warlock";

export type ItemClassId = BuildClassId | "all";

export type Tag =
  | "abyss"
  | "aoe"
  | "barrier"
  | "basic"
  | "bleed"
  | "block"
  | "blood"
  | "bone"
  | "bossing"
  | "burning"
  | "cold"
  | "control"
  | "cooldown"
  | "core"
  | "corpse"
  | "critical"
  | "cutthroat"
  | "damage"
  | "darkness"
  | "defense"
  | "demon"
  | "dot"
  | "earth"
  | "faith"
  | "fire"
  | "fortify"
  | "grenade"
  | "holy"
  | "imbuement"
  | "lightning"
  | "luckyHit"
  | "marksmanship"
  | "minion"
  | "mobility"
  | "nature"
  | "overpower"
  | "physical"
  | "poison"
  | "resource"
  | "shadow"
  | "sigil"
  | "singleTarget"
  | "speed"
  | "stealth"
  | "storm"
  | "stun"
  | "subterfuge"
  | "summon"
  | "thorns"
  | "trap"
  | "ultimate"
  | "vigor"
  | "vulnerable"
  | "weaponSwap"
  | "werebear"
  | "werewolf";

export interface DataSource {
  tier: SourceTier;
  label: string;
  detail: string;
  url?: string;
}

export interface Skill {
  id: string;
  name: string;
  group: string;
  tags: Tag[];
  sourceTier: SourceTier;
}

export interface SkillGroup {
  name: string;
  skills: Skill[];
}

export interface ClassProfile {
  id: BuildClassId;
  name: string;
  accent: string;
  resource: string;
  fantasy: string;
  dataNote: string;
  skillGroups: SkillGroup[];
}

export interface UniqueItem {
  id: string;
  name: string;
  classId: ItemClassId;
  slot: string;
  tags: Tag[];
  supportsSkills: string[];
  guaranteedAffixes: string[];
  why: string;
  uniqueEffect?: string;
  sourceTier: SourceTier;
}

export interface Intent {
  id: string;
  label: string;
  tags: Tag[];
}

export const sourceSummaries: DataSource[] = [
  {
    tier: "announced",
    label: "Newest announced data",
    detail:
      "Blizzard Diablo IV 3.1.0 Build #72578 patch notes, listed for June 30, 2026. The app marks this separately because it is newer than live data on June 24, 2026.",
    url: "https://news.blizzard.com/en-us/article/24287406/diablo-iv-patch-notes",
  },
  {
    tier: "legacy",
    label: "Legacy curated skill map",
    detail:
      "Class skill lists are normalized from established Diablo IV skill trees and should be replaced by a datamined/imported source before claiming full simulator accuracy.",
  },
  {
    tier: "community",
    label: "Community/unverified coverage",
    detail:
      "Used only where the newest announced patch mentions a class or mechanic but not a complete public skill tree. These entries are intentionally marked.",
  },
];

export const tagLabels: Record<Tag, string> = {
  abyss: "Abyss",
  aoe: "AoE",
  barrier: "Barrier",
  basic: "Basic",
  bleed: "Bleed",
  block: "Block",
  blood: "Blood",
  bone: "Bone",
  bossing: "Bossing",
  burning: "Burning",
  cold: "Cold",
  control: "Control",
  cooldown: "Cooldown",
  core: "Core",
  corpse: "Corpse",
  critical: "Critical",
  cutthroat: "Cutthroat",
  damage: "Damage",
  darkness: "Darkness",
  defense: "Defense",
  demon: "Demon",
  dot: "DoT",
  earth: "Earth",
  faith: "Faith",
  fire: "Fire",
  fortify: "Fortify",
  holy: "Holy",
  imbuement: "Imbuement",
  lightning: "Lightning",
  luckyHit: "Lucky Hit",
  marksmanship: "Marksman",
  minion: "Minion",
  mobility: "Mobility",
  nature: "Nature",
  overpower: "Overpower",
  physical: "Physical",
  poison: "Poison",
  resource: "Resource",
  shadow: "Shadow",
  sigil: "Sigil",
  singleTarget: "Single Target",
  speed: "Speed",
  stealth: "Stealth",
  storm: "Storm",
  stun: "Stun",
  subterfuge: "Subterfuge",
  summon: "Summon",
  thorns: "Thorns",
  trap: "Trap",
  ultimate: "Ultimate",
  vigor: "Vigor",
  vulnerable: "Vulnerable",
  weaponSwap: "Weapon Swap",
  werebear: "Werebear",
  werewolf: "Werewolf",
  grenade: "Grenade",
};

const skill = (
  id: string,
  name: string,
  group: string,
  tags: Tag[],
  sourceTier: SourceTier = "legacy",
): Skill => ({ id, name, group, tags, sourceTier });

export const intents: Intent[] = [
  { id: "balanced", label: "Balanced", tags: ["defense", "core", "resource"] },
  { id: "boss", label: "Boss Killer", tags: ["bossing", "singleTarget", "critical"] },
  { id: "aoe", label: "Dungeon Clear", tags: ["aoe", "speed", "cooldown"] },
  { id: "tank", label: "Hardcore", tags: ["defense", "barrier", "fortify"] },
  { id: "farm", label: "Speed Farm", tags: ["mobility", "speed", "aoe"] },
  { id: "resource", label: "Resource Fix", tags: ["resource", "basic", "core"] },
];

export const classes: ClassProfile[] = [
  {
    id: "barbarian",
    name: "Barbarian",
    accent: "#dd6153",
    resource: "Fury",
    fantasy: "Weapon swaps, bleeds, overpower, and berserking.",
    dataNote: "Legacy skills; newest items marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("barb-bash", "Bash", "Basic", ["basic", "physical", "stun", "bossing", "overpower"].filter(Boolean) as Tag[]),
          skill("barb-flay", "Flay", "Basic", ["basic", "bleed", "dot", "vulnerable"]),
          skill("barb-frenzy", "Frenzy", "Basic", ["basic", "speed", "defense"]),
          skill("barb-lunging-strike", "Lunging Strike", "Basic", ["basic", "mobility", "physical"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("barb-hota", "Hammer of the Ancients", "Core", ["core", "aoe", "overpower", "bossing"]),
          skill("barb-rend", "Rend", "Core", ["core", "bleed", "dot", "singleTarget"]),
          skill("barb-double-swing", "Double Swing", "Core", ["core", "speed", "weaponSwap", "singleTarget"]),
          skill("barb-upheaval", "Upheaval", "Core", ["core", "aoe", "physical", "control"]),
          skill("barb-whirlwind", "Whirlwind", "Core", ["core", "aoe", "speed"]),
        ],
      },
      {
        name: "Defensive",
        skills: [
          skill("barb-rallying-cry", "Rallying Cry", "Defensive", ["defense", "resource", "speed"]),
          skill("barb-ground-stomp", "Ground Stomp", "Defensive", ["defense", "control", "cooldown"]),
          skill("barb-iron-skin", "Iron Skin", "Defensive", ["defense", "barrier"]),
          skill("barb-challenging-shout", "Challenging Shout", "Defensive", ["defense", "fortify"]),
        ],
      },
      {
        name: "Brawling",
        skills: [
          skill("barb-charge", "Charge", "Brawling", ["mobility", "control", "aoe"]),
          skill("barb-kick", "Kick", "Brawling", ["control", "singleTarget"]),
          skill("barb-leap", "Leap", "Brawling", ["mobility", "resource", "aoe"]),
          skill("barb-war-cry", "War Cry", "Brawling", ["damage", "speed", "cooldown"].filter(Boolean) as Tag[]),
        ],
      },
      {
        name: "Weapon Mastery",
        skills: [
          skill("barb-death-blow", "Death Blow", "Weapon Mastery", ["singleTarget", "bossing", "physical"]),
          skill("barb-rupture", "Rupture", "Weapon Mastery", ["bleed", "dot", "aoe"]),
          skill("barb-steel-grasp", "Steel Grasp", "Weapon Mastery", ["control", "vulnerable", "aoe"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("barb-call-ancients", "Call of the Ancients", "Ultimate", ["ultimate", "summon", "aoe"]),
          skill("barb-iron-maelstrom", "Iron Maelstrom", "Ultimate", ["ultimate", "weaponSwap", "aoe"]),
          skill("barb-wotb", "Wrath of the Berserker", "Ultimate", ["ultimate", "speed", "damage"].filter(Boolean) as Tag[]),
        ],
      },
    ],
  },
  {
    id: "druid",
    name: "Druid",
    accent: "#8bb66b",
    resource: "Spirit",
    fantasy: "Storm, earth, shapeshift forms, companions, and fortify.",
    dataNote: "Legacy skills; newest items marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("druid-earth-spike", "Earth Spike", "Basic", ["basic", "earth", "control", "fortify"]),
          skill("druid-wind-shear", "Wind Shear", "Basic", ["basic", "storm", "vulnerable"]),
          skill("druid-storm-strike", "Storm Strike", "Basic", ["basic", "storm", "defense"]),
          skill("druid-claw", "Claw", "Basic", ["basic", "werewolf", "poison", "speed"]),
          skill("druid-maul", "Maul", "Basic", ["basic", "werebear", "fortify"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("druid-landslide", "Landslide", "Core", ["core", "earth", "bossing", "critical"]),
          skill("druid-lightning-storm", "Lightning Storm", "Core", ["core", "storm", "lightning", "aoe"]),
          skill("druid-pulverize", "Pulverize", "Core", ["core", "werebear", "aoe", "overpower"]),
          skill("druid-shred", "Shred", "Core", ["core", "werewolf", "mobility", "critical"]),
          skill("druid-tornado", "Tornado", "Core", ["core", "storm", "aoe", "vulnerable"]),
        ],
      },
      {
        name: "Defensive",
        skills: [
          skill("druid-earthen-bulwark", "Earthen Bulwark", "Defensive", ["defense", "barrier", "earth"]),
          skill("druid-cyclone-armor", "Cyclone Armor", "Defensive", ["defense", "storm"]),
          skill("druid-blood-howl", "Blood Howl", "Defensive", ["defense", "werewolf", "resource"]),
          skill("druid-debilitating-roar", "Debilitating Roar", "Defensive", ["defense", "werebear", "control"]),
        ],
      },
      {
        name: "Companion",
        skills: [
          skill("druid-wolves", "Wolves", "Companion", ["minion", "summon", "singleTarget"]),
          skill("druid-ravens", "Ravens", "Companion", ["minion", "summon", "vulnerable"]),
          skill("druid-vine-creeper", "Vine Creeper", "Companion", ["minion", "poison", "control", "aoe"]),
        ],
      },
      {
        name: "Wrath",
        skills: [
          skill("druid-hurricane", "Hurricane", "Wrath", ["storm", "aoe", "defense"]),
          skill("druid-boulder", "Boulder", "Wrath", ["earth", "aoe", "control"]),
          skill("druid-rabies", "Rabies", "Wrath", ["werewolf", "poison", "dot", "aoe"]),
          skill("druid-trample", "Trample", "Wrath", ["werebear", "mobility", "control"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("druid-cataclysm", "Cataclysm", "Ultimate", ["ultimate", "storm", "aoe"]),
          skill("druid-grizzly-rage", "Grizzly Rage", "Ultimate", ["ultimate", "werebear", "defense"]),
          skill("druid-lacerate", "Lacerate", "Ultimate", ["ultimate", "werewolf", "singleTarget"]),
          skill("druid-petrify", "Petrify", "Ultimate", ["ultimate", "earth", "control", "critical"]),
        ],
      },
    ],
  },
  {
    id: "necromancer",
    name: "Necromancer",
    accent: "#79a7a0",
    resource: "Essence",
    fantasy: "Blood, bone, darkness, corpses, curses, and minions.",
    dataNote: "Legacy skills; newest items marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("necro-bone-splinters", "Bone Splinters", "Basic", ["basic", "bone", "critical"]),
          skill("necro-reap", "Reap", "Basic", ["basic", "darkness", "defense"]),
          skill("necro-decompose", "Decompose", "Basic", ["basic", "darkness", "minion", "resource"]),
          skill("necro-hemorrhage", "Hemorrhage", "Basic", ["basic", "blood", "fortify"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("necro-bone-spear", "Bone Spear", "Core", ["core", "bone", "critical", "bossing"]),
          skill("necro-sever", "Sever", "Core", ["core", "darkness", "aoe"]),
          skill("necro-blight", "Blight", "Core", ["core", "darkness", "dot", "aoe"]),
          skill("necro-blood-lance", "Blood Lance", "Core", ["core", "blood", "overpower", "singleTarget"]),
          skill("necro-blood-surge", "Blood Surge", "Core", ["core", "blood", "overpower", "aoe"]),
        ],
      },
      {
        name: "Macabre",
        skills: [
          skill("necro-blood-mist", "Blood Mist", "Macabre", ["defense", "blood", "mobility"]),
          skill("necro-bone-prison", "Bone Prison", "Macabre", ["bone", "control", "vulnerable"]),
          skill("necro-corpse-explosion", "Corpse Explosion", "Macabre", ["corpse", "aoe", "shadow"]),
          skill("necro-corpse-tendrils", "Corpse Tendrils", "Macabre", ["corpse", "control", "critical"]),
        ],
      },
      {
        name: "Curse",
        skills: [
          skill("necro-decrepify", "Decrepify", "Curse", ["control", "cooldown", "defense"]),
          skill("necro-iron-maiden", "Iron Maiden", "Curse", ["thorns", "resource", "aoe"].filter(Boolean) as Tag[]),
        ],
      },
      {
        name: "Summoning",
        skills: [
          skill("necro-skeleton-warriors", "Skeleton Warriors", "Summoning", ["minion", "summon", "physical"]),
          skill("necro-skeleton-mages", "Skeleton Mages", "Summoning", ["minion", "summon", "shadow"]),
          skill("necro-golem", "Golem", "Summoning", ["minion", "summon", "defense"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("necro-army-dead", "Army of the Dead", "Ultimate", ["ultimate", "minion", "summon"]),
          skill("necro-blood-wave", "Blood Wave", "Ultimate", ["ultimate", "blood", "aoe"]),
          skill("necro-bone-storm", "Bone Storm", "Ultimate", ["ultimate", "bone", "defense", "critical"]),
          skill("necro-soulrift", "Soulrift", "Ultimate", ["ultimate", "darkness", "barrier"]),
        ],
      },
    ],
  },
  {
    id: "rogue",
    name: "Rogue",
    accent: "#b7a35d",
    resource: "Energy",
    fantasy: "Traps, imbuements, speed, precision, and burst windows.",
    dataNote: "Legacy skills; newest items marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("rogue-blade-shift", "Blade Shift", "Basic", ["basic", "cutthroat", "mobility"]),
          skill("rogue-invigorating-strike", "Invigorating Strike", "Basic", ["basic", "cutthroat", "resource"]),
          skill("rogue-puncture", "Puncture", "Basic", ["basic", "vulnerable", "poison"]),
          skill("rogue-forceful-arrow", "Forceful Arrow", "Basic", ["basic", "marksmanship", "vulnerable"]),
          skill("rogue-heartseeker", "Heartseeker", "Basic", ["basic", "marksmanship", "critical"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("rogue-barrage", "Barrage", "Core", ["core", "marksmanship", "aoe", "singleTarget"]),
          skill("rogue-flurry", "Flurry", "Core", ["core", "cutthroat", "aoe", "speed"]),
          skill("rogue-penetrating-shot", "Penetrating Shot", "Core", ["core", "marksmanship", "aoe", "critical"]),
          skill("rogue-rapid-fire", "Rapid Fire", "Core", ["core", "marksmanship", "singleTarget", "bossing"]),
          skill("rogue-twisting-blades", "Twisting Blades", "Core", ["core", "cutthroat", "mobility", "aoe"]),
        ],
      },
      {
        name: "Agility",
        skills: [
          skill("rogue-caltrops", "Caltrops", "Agility", ["mobility", "trap", "control"]),
          skill("rogue-dash", "Dash", "Agility", ["mobility", "speed"]),
          skill("rogue-shadow-step", "Shadow Step", "Agility", ["mobility", "control", "singleTarget"]),
        ],
      },
      {
        name: "Subterfuge",
        skills: [
          skill("rogue-concealment", "Concealment", "Subterfuge", ["stealth", "critical", "mobility"]),
          skill("rogue-dark-shroud", "Dark Shroud", "Subterfuge", ["defense", "shadow"]),
          skill("rogue-poison-trap", "Poison Trap", "Subterfuge", ["trap", "poison", "control"]),
          skill("rogue-smoke-grenade", "Smoke Grenade", "Subterfuge", ["control", "vulnerable"]),
        ],
      },
      {
        name: "Imbuement",
        skills: [
          skill("rogue-cold-imbuement", "Cold Imbuement", "Imbuement", ["imbuement", "cold", "control"]),
          skill("rogue-poison-imbuement", "Poison Imbuement", "Imbuement", ["imbuement", "poison", "dot"]),
          skill("rogue-shadow-imbuement", "Shadow Imbuement", "Imbuement", ["imbuement", "shadow", "aoe"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("rogue-death-trap", "Death Trap", "Ultimate", ["ultimate", "trap", "aoe", "control"]),
          skill("rogue-rain-arrows", "Rain of Arrows", "Ultimate", ["ultimate", "marksmanship", "aoe"]),
          skill("rogue-shadow-clone", "Shadow Clone", "Ultimate", ["ultimate", "summon", "bossing"]),
        ],
      },
    ],
  },
  {
    id: "sorcerer",
    name: "Sorcerer",
    accent: "#6fb8ef",
    resource: "Mana",
    fantasy: "Fire, frost, lightning, barriers, and cooldown loops.",
    dataNote: "Legacy skills; newest items marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("sorc-arc-lash", "Arc Lash", "Basic", ["basic", "lightning", "cooldown", "control"]),
          skill("sorc-fire-bolt", "Fire Bolt", "Basic", ["basic", "fire", "burning", "dot"]),
          skill("sorc-frost-bolt", "Frost Bolt", "Basic", ["basic", "cold", "control"]),
          skill("sorc-spark", "Spark", "Basic", ["basic", "lightning", "luckyHit"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("sorc-chain-lightning", "Chain Lightning", "Core", ["core", "lightning", "aoe", "resource"]),
          skill("sorc-charged-bolts", "Charged Bolts", "Core", ["core", "lightning", "aoe"]),
          skill("sorc-fireball", "Fireball", "Core", ["core", "fire", "aoe", "burning"]),
          skill("sorc-frozen-orb", "Frozen Orb", "Core", ["core", "cold", "aoe", "control"]),
          skill("sorc-incinerate", "Incinerate", "Core", ["core", "fire", "burning", "dot"]),
          skill("sorc-ice-shards", "Ice Shards", "Core", ["core", "cold", "singleTarget", "vulnerable"]),
        ],
      },
      {
        name: "Defensive",
        skills: [
          skill("sorc-flame-shield", "Flame Shield", "Defensive", ["defense", "fire", "mobility"]),
          skill("sorc-frost-nova", "Frost Nova", "Defensive", ["control", "cold", "vulnerable"]),
          skill("sorc-ice-armor", "Ice Armor", "Defensive", ["defense", "barrier", "cold"]),
          skill("sorc-teleport", "Teleport", "Defensive", ["mobility", "lightning", "control"]),
        ],
      },
      {
        name: "Conjuration",
        skills: [
          skill("sorc-hydra", "Hydra", "Conjuration", ["summon", "fire", "singleTarget"]),
          skill("sorc-ice-blades", "Ice Blades", "Conjuration", ["summon", "cold", "cooldown"]),
          skill("sorc-lightning-spear", "Lightning Spear", "Conjuration", ["summon", "lightning", "stun"].filter(Boolean) as Tag[]),
          skill("sorc-familiar", "Familiar", "Conjuration", ["summon", "fire", "cold", "lightning"]),
        ],
      },
      {
        name: "Mastery",
        skills: [
          skill("sorc-ball-lightning", "Ball Lightning", "Mastery", ["lightning", "aoe", "luckyHit"]),
          skill("sorc-blizzard", "Blizzard", "Mastery", ["cold", "aoe", "control"]),
          skill("sorc-firewall", "Firewall", "Mastery", ["fire", "burning", "dot", "aoe"]),
          skill("sorc-meteor", "Meteor", "Mastery", ["fire", "aoe", "bossing"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("sorc-deep-freeze", "Deep Freeze", "Ultimate", ["ultimate", "cold", "defense", "aoe"]),
          skill("sorc-inferno", "Inferno", "Ultimate", ["ultimate", "fire", "aoe", "control"]),
          skill("sorc-unstable-currents", "Unstable Currents", "Ultimate", ["ultimate", "lightning", "speed"]),
        ],
      },
    ],
  },
  {
    id: "spiritborn",
    name: "Spiritborn",
    accent: "#45c19b",
    resource: "Vigor",
    fantasy: "Spirit skills with fast combo and Vigor scaling.",
    dataNote: "Legacy skills; item coverage marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("sb-thrash", "Thrash", "Basic", ["basic", "physical", "speed"]),
          skill("sb-withering-fist", "Withering Fist", "Basic", ["basic", "poison", "dot"]),
          skill("sb-rock-splitter", "Rock Splitter", "Basic", ["basic", "physical", "defense"]),
          skill("sb-thunderspike", "Thunderspike", "Basic", ["basic", "lightning", "mobility"]),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("sb-crushing-hand", "Crushing Hand", "Core", ["core", "aoe", "physical", "defense"]),
          skill("sb-quill-volley", "Quill Volley", "Core", ["core", "aoe", "vulnerable"]),
          skill("sb-rake", "Rake", "Core", ["core", "fire", "speed", "aoe"]),
          skill("sb-stinger", "Stinger", "Core", ["core", "poison", "dot", "singleTarget"]),
        ],
      },
      {
        name: "Focus",
        skills: [
          skill("sb-ravager", "Ravager", "Focus", ["speed", "cooldown", "critical"]),
          skill("sb-vortex", "Vortex", "Focus", ["control", "aoe"]),
          skill("sb-soar", "Soar", "Focus", ["mobility", "lightning", "aoe"]),
          skill("sb-toxic-skin", "Toxic Skin", "Focus", ["poison", "defense", "dot"]),
        ],
      },
      {
        name: "Defensive",
        skills: [
          skill("sb-armored-hide", "Armored Hide", "Defensive", ["defense", "barrier"]),
          skill("sb-counterattack", "Counterattack", "Defensive", ["defense", "critical", "singleTarget"]),
          skill("sb-scourge", "Scourge", "Defensive", ["poison", "control", "aoe"]),
          skill("sb-replenishing-ravager", "Replenishing Ravager", "Defensive", ["resource", "speed", "vigor"]),
        ],
      },
      {
        name: "Potency",
        skills: [
          skill("sb-touch-death", "Touch of Death", "Potency", ["poison", "dot", "bossing"]),
          skill("sb-payback", "Payback", "Potency", ["singleTarget", "critical"]),
          skill("sb-concussive-stomp", "Concussive Stomp", "Potency", ["control", "aoe", "defense"]),
          skill("sb-devourer", "The Devourer", "Potency", ["poison", "summon", "aoe"]),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("sb-hunter", "The Hunter", "Ultimate", ["ultimate", "mobility", "singleTarget"]),
          skill("sb-protector", "The Protector", "Ultimate", ["ultimate", "defense", "aoe"]),
          skill("sb-seeker", "The Seeker", "Ultimate", ["ultimate", "lightning", "control"]),
        ],
      },
    ],
  },
  {
    id: "paladin",
    name: "Paladin",
    accent: "#e7c85d",
    resource: "Faith",
    fantasy: "Auras, holy strikes, shields, zeal, and block payoffs.",
    dataNote: "Partial class map; entries marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("pal-zeal", "Zeal", "Basic", ["basic", "holy", "speed", "singleTarget"], "community"),
          skill("pal-brandish", "Brandish", "Basic", ["basic", "physical", "block"], "community"),
          skill("pal-smite", "Smite", "Basic", ["basic", "holy", "control"], "community"),
          skill("pal-judgment-strike", "Judgment Strike", "Basic", ["basic", "faith", "vulnerable"], "community"),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("pal-blessed-shield", "Blessed Shield", "Core", ["core", "holy", "block", "aoe"], "announced"),
          skill("pal-shield-charge", "Shield Charge", "Core", ["core", "mobility", "control", "block"], "announced"),
          skill("pal-heavens-fury", "Heaven's Fury", "Core", ["core", "holy", "aoe", "bossing"], "announced"),
          skill("pal-clash", "Clash", "Core", ["core", "physical", "singleTarget"], "announced"),
        ],
      },
      {
        name: "Conviction",
        skills: [
          skill("pal-advance", "Advance", "Conviction", ["mobility", "faith", "speed"], "announced"),
          skill("pal-zenith", "Zenith", "Conviction", ["holy", "cooldown", "aoe"], "announced"),
          skill("pal-fanaticism", "Fanaticism Aura", "Conviction", ["speed", "resource", "holy"], "announced"),
          skill("pal-redoubt", "Redoubt", "Conviction", ["defense", "block", "barrier"], "community"),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("pal-death-glory", "Death or Glory", "Ultimate", ["ultimate", "holy", "bossing"], "announced"),
          skill("pal-divine-intervention", "Divine Intervention", "Ultimate", ["ultimate", "defense", "barrier"], "community"),
          skill("pal-sacred-host", "Sacred Host", "Ultimate", ["ultimate", "summon", "holy"], "community"),
        ],
      },
    ],
  },
  {
    id: "warlock",
    name: "Warlock",
    accent: "#b66bf1",
    resource: "Occult Power",
    fantasy: "Demon forms, sigils, abyss control, and summons.",
    dataNote: "Partial class map; entries marked.",
    skillGroups: [
      {
        name: "Basic",
        skills: [
          skill("war-hellion-sting", "Hellion Sting", "Basic", ["basic", "demon", "fire", "singleTarget"], "announced"),
          skill("war-wall-agony", "Wall of Agony", "Basic", ["basic", "abyss", "control", "dot"], "announced"),
          skill("war-shadow-bolt", "Shadow Bolt", "Basic", ["basic", "shadow", "resource"], "community"),
          skill("war-blood-price", "Blood Price", "Basic", ["basic", "blood", "resource"], "community"),
        ],
      },
      {
        name: "Core",
        skills: [
          skill("war-blazing-scream", "Blazing Scream", "Core", ["core", "fire", "burning", "aoe"], "announced"),
          skill("war-valloch", "Valloch", "Core", ["core", "demon", "singleTarget", "bossing"], "announced"),
          skill("war-sigil-subversion", "Sigil of Subversion", "Core", ["core", "sigil", "control", "vulnerable"], "announced"),
          skill("war-sigil-summons", "Sigil of Summons", "Core", ["core", "sigil", "summon", "minion"], "announced"),
        ],
      },
      {
        name: "Abyss",
        skills: [
          skill("war-nether-step", "Nether Step", "Abyss", ["mobility", "abyss", "stealth"], "announced"),
          skill("war-tyrants-grasp", "Tyrant's Grasp", "Abyss", ["control", "demon", "aoe"], "announced"),
          skill("war-bombardment", "Bombardment", "Abyss", ["fire", "aoe", "cooldown"], "announced"),
          skill("war-harash-shadow", "Harash's Shadow", "Abyss", ["shadow", "dot", "cooldown"], "announced"),
        ],
      },
      {
        name: "Ultimate",
        skills: [
          skill("war-metamorphosis", "Metamorphosis", "Ultimate", ["ultimate", "demon", "defense", "speed"], "announced"),
          skill("war-apocalypse", "Apocalypse", "Ultimate", ["ultimate", "fire", "aoe", "bossing"], "announced"),
          skill("war-eightfold-rite", "Eightfold Rite", "Ultimate", ["ultimate", "sigil", "summon"], "community"),
        ],
      },
    ],
  },
];

const item = (
  id: string,
  name: string,
  classId: ItemClassId,
  slot: string,
  tags: Tag[],
  supportsSkills: string[],
  guaranteedAffixes: string[],
  why: string,
  sourceTier: SourceTier = "announced",
  uniqueEffect?: string,
): UniqueItem => ({
  id,
  name,
  classId,
  slot,
  tags,
  supportsSkills,
  guaranteedAffixes,
  why,
  uniqueEffect,
  sourceTier,
});

export const uniqueItems: UniqueItem[] = [
  item("harlequin-crest", "Harlequin Crest", "all", "Helm", ["defense", "cooldown", "resource"], [], ["+Ranks to all skills", "Cooldown reduction"], "A universal mythic safety pick when a build needs more ranks, cooldown uptime, and general durability.", "legacy"),
  item("ring-starless", "Ring of Starless Skies", "all", "Ring", ["core", "resource", "critical"], [], ["Critical strike chance", "Attack speed", "Core skill damage"], "Excellent for Core-heavy builds that spend frequently and need resource pressure reduced.", "announced"),
  item("banished-lord", "Banished Lord's Talisman", "all", "Amulet", ["core", "overpower", "bossing"], [], ["Core skill ranks", "Overpower damage"], "Fits slow, heavy Core builds that build toward overpower bursts.", "announced"),
  item("fists-fate", "Fists of Fate", "all", "Gloves", ["luckyHit", "critical", "speed"], [], ["Lucky hit chance", "Attack speed"], "High variance but useful for lucky-hit builds, proc builds, and fast-hit skill packages.", "announced"),
  item("paingorger", "Paingorger's Gauntlets", "all", "Gloves", ["basic", "singleTarget", "bossing"], [], ["Basic skill damage", "Attack speed"], "Boosts builds that weave or center Basic attacks instead of only dumping resource.", "legacy"),
  item("x-fal", "X'Fal's Corroded Signet", "all", "Ring", ["dot", "fire", "poison", "shadow"], [], ["Damage over time", "Lucky hit chance"], "A cross-class DoT payoff item for burn, poison, shadow, bleed-adjacent, and darkness plans.", "legacy"),
  item("shroud-false-death", "Shroud of False Death", "all", "Chest", ["defense", "stealth", "speed"], [], ["Maximum life", "All stats"], "Good when the build is functional but needs safer repositioning and broad stat coverage.", "legacy"),
  item("tyraels-might", "Tyrael's Might", "all", "Chest", ["defense", "barrier"], [], ["Damage reduction", "Resistance"], "General defensive mythic for fragile high-damage builds.", "legacy"),
  item("grandfather", "The Grandfather", "all", "Two-Handed Sword", ["critical", "bossing", "physical"], [], ["Critical strike damage", "Maximum life"], "Strong generic payoff for weapon builds scaling crit and large direct hits.", "legacy"),

  item("barb-100k", "100,000 Steps", "barbarian", "Boots", ["control", "cooldown", "resource"], ["barb-ground-stomp"], ["Ranks to Ground Stomp", "Fury per second"], "Best when Ground Stomp is your reset/control engine.", "announced"),
  item("barb-ancients-oath", "Ancients' Oath", "barbarian", "Two-Handed Axe", ["control", "vulnerable", "aoe"], ["barb-steel-grasp"], ["Ranks to Steel Grasp", "Strength"], "Pairs naturally with Steel Grasp setups that group enemies and expose them.", "announced"),
  item("barb-fields-crimson", "Fields of Crimson", "barbarian", "Two-Handed Sword", ["bleed", "dot", "aoe"], ["barb-rupture", "barb-rend"], ["Ranks to Rupture", "Strength"], "A direct bleed package for Rend and Rupture pressure.", "announced"),
  item("barb-gohrs", "Gohr's Devastating Grips", "barbarian", "Gloves", ["core", "aoe", "speed"], ["barb-whirlwind"], ["Ranks to Whirlwind", "Attack speed"], "One of the clearest Whirlwind support uniques.", "announced"),
  item("barb-hellhammer", "Hellhammer", "barbarian", "Two-Handed Mace", ["core", "fire", "aoe"], ["barb-upheaval"], ["Ranks to Upheaval", "Strength"], "Adds a fire-flavored payoff to Upheaval lines.", "announced"),
  item("barb-mountain-mantle", "Mantle of Mountain's Fury", "barbarian", "Chest", ["earth", "defense", "aoe"], ["barb-ground-stomp"], ["Earthquake size", "Defensive stats"], "Supports earthquake-style stomp and brawling setups.", "announced"),
  item("barb-overkill", "Overkill", "barbarian", "Two-Handed Mace", ["singleTarget", "bossing", "physical"], ["barb-death-blow"], ["Ranks to Death Blow", "Strength"], "Straightforward Death Blow finisher support.", "announced"),
  item("barb-ravenous", "Ring of the Ravenous", "barbarian", "Ring", ["bleed", "resource", "core"], ["barb-rend"], ["Ranks to Rend", "Fury generation"], "Helps Rend keep bleed pressure moving without starving Fury.", "announced"),
  item("barb-third-blade", "The Third Blade", "barbarian", "One-Handed Sword", ["core", "weaponSwap", "speed"], ["barb-double-swing", "barb-death-blow"], ["Core skill ranks", "Weapon mastery ranks"], "Useful for hybrid Core and Weapon Mastery packages.", "announced"),
  item("barb-twin-strikes", "Twin Strikes", "barbarian", "Gloves", ["core", "speed", "singleTarget"], ["barb-double-swing"], ["Ranks to Double Swing", "Attack speed"], "Pushes Double Swing toward a fast bossing profile.", "announced"),

  item("druid-dolmen", "Dolmen Stone", "druid", "Amulet", ["earth", "aoe", "control"], ["druid-boulder", "druid-hurricane"], ["Ranks to Boulder", "Nature magic damage"], "A defining Boulder/Hurricane style unique.", "announced"),
  item("druid-earthbreaker", "Earthbreaker", "druid", "Ring", ["earth", "core", "bossing"], ["druid-landslide"], ["Ranks to Landslide", "Critical strike chance"], "Makes Landslide builds easier to identify and scale.", "announced"),
  item("druid-fleshrender", "Fleshrender", "druid", "One-Handed Mace", ["storm", "poison", "aoe"], ["druid-tornado", "druid-rabies"], ["Ranks to Tornado", "Willpower"], "Useful for builds mixing shout-style defensive buttons with nature damage.", "announced"),
  item("druid-crone", "Greatstaff of the Crone", "druid", "Staff", ["basic", "storm", "werewolf"], ["druid-claw", "druid-storm-strike"], ["Ranks to Claw", "Basic attack speed"], "Classic Basic attack bridge between Claw and Storm Strike.", "announced"),
  item("druid-insatiable-fury", "Insatiable Fury", "druid", "Chest", ["werebear", "defense", "overpower"], ["druid-pulverize", "druid-trample"], ["Werebear skill ranks", "Damage reduction"], "A defensive anchor for Werebear skill packages.", "announced"),
  item(
    "druid-mad-wolf",
    "Mad Wolf's Glee",
    "druid",
    "Chest",
    ["werewolf", "core", "critical", "singleTarget", "resource", "cooldown"],
    ["druid-lacerate"],
    ["Primary Core Stat", "Skill Ranks to Core Skills"],
    "Turns Lacerate into a no-cooldown Core spender, making it a real Werewolf damage engine instead of only an Ultimate button.",
    "announced",
    "Lacerate has no Cooldown, costs 100 Spirit to cast, deals 80-100% bonus damage, no longer grants Immunity, and is also a Core Skill.",
  ),
  item("druid-mjolnic", "Mjolnic Ryng", "druid", "Ring", ["storm", "lightning", "resource"], ["druid-lightning-storm", "druid-cataclysm"], ["Willpower", "Lightning damage"], "Strong for Storm builds that care about Cataclysm windows and resource stability.", "announced"),
  item("druid-purified-lightbringer", "The Basilisk", "druid", "Staff", ["earth", "control", "bossing"], ["druid-earth-spike", "druid-landslide"], ["Earth skill ranks", "Crowd control damage"], "Good for earth-control plans that want hard single-target payoffs.", "legacy"),
  item("druid-storms-companion", "Storm's Companion", "druid", "Pants", ["minion", "storm", "defense"], ["druid-wolves"], ["Ranks to Wolves", "Companion damage"], "The obvious pick when Wolves are part of the build identity.", "announced"),
  item("druid-unsung", "Unsung Ascetic's Wraps", "druid", "Gloves", ["storm", "lightning", "core"], ["druid-lightning-storm"], ["Ranks to Lightning Storm", "Critical strike chance"], "Directly supports Lightning Storm scaling.", "announced"),
  item("druid-waxing", "Waxing Gibbous", "druid", "Axe", ["werewolf", "critical", "stealth"], ["druid-shred"], ["Ranks to Shred", "Critical strike damage"], "A Shred crit payoff that works best with aggressive melee uptime.", "announced"),

  item("necro-bloodless", "Bloodless Scream", "necromancer", "Scythe", ["darkness", "cold", "control"], ["necro-blight", "necro-sever"], ["Darkness skill ranks", "Intelligence"], "Turns darkness builds toward chill/control utility.", "announced"),
  item("necro-cruors", "Cruor's Embrace", "necromancer", "Gloves", ["blood", "core", "aoe"], ["necro-blood-surge"], ["Ranks to Blood Surge", "Overpower damage"], "Direct Blood Surge support for overpower AoE builds.", "announced"),
  item("necro-deathless", "Deathless Visage", "necromancer", "Helm", ["bone", "critical", "bossing"], ["necro-bone-spear"], ["Ranks to Bone Spear", "Critical strike damage"], "The first check for Bone Spear direct-hit builds.", "announced"),
  item("necro-ebonpiercer", "Ebonpiercer", "necromancer", "Amulet", ["darkness", "dot", "aoe"], ["necro-blight"], ["Ranks to Blight", "Damage over time"], "A clean Blight and shadow DoT recommendation.", "announced"),
  item("necro-howl", "Howl from Below", "necromancer", "Gloves", ["corpse", "shadow", "aoe"], ["necro-corpse-explosion"], ["Ranks to Corpse Explosion", "Lucky hit chance"], "Makes Corpse Explosion a stronger screen-clear button.", "announced"),
  item("necro-kessime", "Kessime's Legacy", "necromancer", "Pants", ["blood", "ultimate", "aoe"], ["necro-blood-wave"], ["Ranks to Blood Wave", "Damage reduction"], "A Blood Wave identity item for blood ultimate builds.", "announced"),
  item("necro-lidless", "Lidless Wall", "necromancer", "Shield", ["bone", "defense", "ultimate"], ["necro-bone-storm"], ["Ranks to Bone Storm", "Block chance"], "Great when Bone Storm is your defensive engine.", "announced"),
  item("necro-king-leoric", "Mace of King Leoric", "necromancer", "Mace", ["minion", "summon", "bossing"], ["necro-golem", "necro-skeleton-warriors"], ["Ranks to Golem", "Minion attack speed"], "A minion-forward weapon for golem and skeletal pressure.", "announced"),
  item("necro-ring-mendeln", "Ring of Mendeln", "necromancer", "Ring", ["minion", "summon", "luckyHit"], ["necro-skeleton-warriors", "necro-skeleton-mages", "necro-golem"], ["Minion damage", "Lucky hit chance"], "Useful when most of the build's damage budget sits on minions.", "legacy"),
  item("necro-tragoul", "Path of Trag'Oul", "necromancer", "Boots", ["bone", "control", "vulnerable"], ["necro-bone-prison"], ["Ranks to Bone Prison", "Movement speed"], "Best for Bone Prison utility and setup builds.", "announced"),

  item("rogue-condemnation", "Condemnation", "rogue", "Dagger", ["core", "critical", "singleTarget"], ["rogue-flurry", "rogue-barrage", "rogue-rapid-fire"], ["Core skill ranks", "Critical strike damage"], "A strong Combo Point/Core payoff.", "announced"),
  item("rogue-skyhunter", "Skyhunter", "rogue", "Bow", ["marksmanship", "critical", "bossing"], ["rogue-rapid-fire", "rogue-heartseeker"], ["Marksman ranks", "Critical strike chance"], "Great for direct marksman crit builds.", "announced"),
  item("rogue-eaglehorn", "Eaglehorn", "rogue", "Bow", ["marksmanship", "aoe", "critical"], ["rogue-penetrating-shot"], ["Ranks to Penetrating Shot", "Vulnerable damage"], "The obvious Penetrating Shot unique.", "announced"),
  item("rogue-grasp-shadow", "Grasp of Shadow", "rogue", "Gloves", ["summon", "cutthroat", "marksmanship"], ["rogue-twisting-blades", "rogue-rapid-fire"], ["Attack speed", "Core skill ranks"], "Useful when the build wants clone pressure and frequent Core hits.", "announced"),
  item("rogue-word-hakan", "Word of Hakan", "rogue", "Amulet", ["ultimate", "imbuement", "aoe"], ["rogue-rain-arrows"], ["Ranks to Rain of Arrows", "Imbuement damage"], "Turns Rain of Arrows into a true imbuement payoff.", "announced"),
  item("rogue-eyes-dark", "Eyes in the Dark", "rogue", "Pants", ["trap", "ultimate", "control"], ["rogue-death-trap"], ["Ranks to Death Trap", "Damage reduction"], "Best when Death Trap is central rather than incidental.", "announced"),
  item("rogue-scoundrel-kiss", "Scoundrel's Kiss", "rogue", "Ring", ["marksmanship", "core", "bossing"], ["rogue-rapid-fire"], ["Ranks to Rapid Fire", "Critical strike damage"], "Direct Rapid Fire scaling for single-target Rogue builds.", "announced"),
  item("rogue-saboteur", "Saboteur's Signet", "rogue", "Ring", ["trap", "grenade", "aoe"].filter(Boolean) as Tag[], ["rogue-poison-trap", "rogue-caltrops"], ["Trap cooldown reduction", "Lucky hit chance"], "Helps trap and grenade-flavored setups keep pressure active.", "legacy"),
  item("rogue-beastfall", "Beastfall Boots", "rogue", "Boots", ["ultimate", "resource", "speed"], ["rogue-shadow-clone", "rogue-rain-arrows", "rogue-death-trap"], ["Ultimate damage", "Energy cost reduction"], "Fits builds that spend around ultimate windows.", "legacy"),
  item("rogue-umbracrux", "The Umbracrux", "rogue", "Dagger", ["shadow", "subterfuge", "aoe"].filter(Boolean) as Tag[], ["rogue-dark-shroud", "rogue-shadow-imbuement"], ["Subterfuge ranks", "Damage to vulnerable"], "A shadow/subterfuge option when the build clusters damage around a target.", "legacy"),

  item("sorc-endless-rage", "Staff of Endless Rage", "sorcerer", "Staff", ["fire", "core", "aoe"], ["sorc-fireball"], ["Ranks to Fireball", "Fire damage"], "A primary Fireball build signal.", "announced"),
  item("sorc-illuminator", "Gloves of the Illuminator", "sorcerer", "Gloves", ["fire", "core", "aoe"], ["sorc-fireball"], ["Ranks to Fireball", "Attack speed"], "Fireball builds should test this early.", "announced"),
  item("sorc-raiment", "Raiment of the Infinite", "sorcerer", "Chest", ["mobility", "lightning", "control"], ["sorc-teleport"], ["Ranks to Teleport", "Damage reduction"], "Excellent when Teleport is used to group, stun, and start damage windows.", "announced"),
  item("sorc-esadora", "Esadora's Overflowing Cameo", "sorcerer", "Amulet", ["lightning", "luckyHit", "aoe"], ["sorc-arc-lash", "sorc-spark", "sorc-ball-lightning"], ["Crackling Energy damage", "Lucky hit chance"], "Lightning builds with many procs get the most from it.", "announced"),
  item("sorc-winterglass", "Fractured Winterglass", "sorcerer", "Amulet", ["cold", "summon", "core"], ["sorc-frozen-orb", "sorc-ice-blades"], ["Ranks to Frozen Orb", "Conjuration mastery"], "A major Frozen Orb and conjuration bridge.", "announced"),
  item("sorc-blue-rose", "Blue Rose", "sorcerer", "Ring", ["cold", "aoe", "luckyHit"], ["sorc-blizzard", "sorc-frozen-orb"], ["Cold damage", "Lucky hit chance"], "Best when the build naturally creates cold AoE and frequent hits.", "announced"),
  item("sorc-starfall", "Starfall Coronet", "sorcerer", "Helm", ["fire", "aoe", "bossing"], ["sorc-meteor"], ["Ranks to Meteor", "Cooldown reduction"], "A Meteor-specific payoff item.", "announced"),
  item("sorc-axial", "Axial Conduit", "sorcerer", "Pants", ["lightning", "core", "resource"], ["sorc-chain-lightning"], ["Ranks to Chain Lightning", "Mana reduction"], "Turns Chain Lightning into a clearer build center.", "announced"),
  item("sorc-ophidian", "Ophidian Iris", "sorcerer", "Amulet", ["fire", "summon", "singleTarget"], ["sorc-hydra"], ["Ranks to Hydra", "Conjuration damage"], "Direct support for Hydra/conjuration builds.", "announced"),
  item("sorc-flameweaver", "Flameweaver", "sorcerer", "Gloves", ["fire", "basic", "burning"], ["sorc-fire-bolt", "sorc-firewall"], ["Ranks to Fire Bolt", "Burning damage"], "For firewall and burn builds that actively use Fire Bolt interactions.", "announced"),

  item("sb-kepeleke", "Rod of Kepeleke", "spiritborn", "Quarterstaff", ["core", "resource", "critical"], ["sb-crushing-hand", "sb-quill-volley", "sb-rake", "sb-stinger"], ["Core skill ranks", "Maximum vigor"], "The most direct Spiritborn Core skill scaler.", "legacy"),
  item("sb-harmony", "Harmony of Ebewaka", "spiritborn", "Helm", ["nature", "defense", "core"], ["sb-crushing-hand", "sb-quill-volley", "sb-rake", "sb-stinger"], ["Spirit skill ranks", "Damage reduction"], "Broad Spiritborn identity item when multiple spirit tags matter.", "legacy"),
  item("sb-jacinth", "Jacinth Shell", "spiritborn", "Chest", ["cooldown", "defense", "resource"], ["sb-ravager", "sb-armored-hide", "sb-toxic-skin"], ["Cooldown reduction", "Maximum life"], "Useful for cooldown-heavy Spiritborn plans that can handle the life tradeoff.", "legacy"),
  item("sb-loyalty", "Loyalty's Mantle", "spiritborn", "Helm", ["defense", "resource", "vigor"], ["sb-armored-hide", "sb-replenishing-ravager"], ["Vigor generation", "Damage reduction"], "Great when a Spirit Hall-focused setup needs stability.", "legacy"),
  item("sb-sepazontec", "Sepazontec", "spiritborn", "Quarterstaff", ["basic", "speed", "resource"], ["sb-thrash", "sb-withering-fist", "sb-rock-splitter", "sb-thunderspike"], ["Basic skill ranks", "Attack speed"], "Makes Basic attacks a real engine instead of filler.", "legacy"),
  item("sb-wushe", "Wushe Nak Pa", "spiritborn", "Glaive", ["ultimate", "cooldown", "bossing"], ["sb-hunter", "sb-protector", "sb-seeker"], ["Ultimate ranks", "Cooldown reduction"], "A strong signal for ultimate-loop Spiritborn builds.", "legacy"),
  item("sb-balazan", "Balazan's Maxtlatl", "spiritborn", "Pants", ["poison", "defense", "dot"], ["sb-toxic-skin", "sb-stinger", "sb-touch-death"], ["Poison damage", "Damage reduction"], "Useful for centipede/poison durability packages.", "legacy"),

  item("pal-red-sermon", "The Red Sermon", "paladin", "Shield", ["holy", "block", "core"], ["pal-blessed-shield", "pal-brandish"], ["Block chance", "Holy damage"], "Newest notes call out Paladin unique tuning; this supports block-heavy holy Core setups.", "announced"),
  item("pal-dawnfire", "Dawnfire", "paladin", "Mace", ["holy", "fire", "bossing"], ["pal-heavens-fury", "pal-death-glory"], ["Faith generation", "Holy damage"], "A direct recommendation for Heaven's Fury and holy burst builds.", "announced"),
  item("pal-judicators-oath", "Judicator's Oath", "paladin", "Amulet", ["faith", "resource", "defense"], ["pal-fanaticism", "pal-advance"], ["Aura ranks", "Cooldown reduction"], "Helps aura builds smooth Faith and cooldown pressure.", "community"),
  item("pal-open-eye", "Open Eye of Gorgorra", "paladin", "Ring", ["control", "critical", "block"], ["pal-clash", "pal-shield-charge"], ["Critical strike chance", "Block chance"], "A practical recommendation for shield-charge control and clash burst.", "community"),

  item("war-fulcrum-mefis", "Fulcrum of Mefis", "warlock", "Focus", ["abyss", "sigil", "resource"], ["war-sigil-subversion", "war-sigil-summons"], ["Occult power generation", "Sigil ranks"], "The newest notes mention Mefis-related tuning; use this for sigil-centered Warlock builds.", "announced"),
  item("war-harash", "Harash's Shadow", "warlock", "Dagger", ["shadow", "dot", "cooldown"], ["war-harash-shadow", "war-nether-step"], ["Shadow damage", "Cooldown reduction"], "Supports shadow DoT and mobility-heavy abyss plans.", "announced"),
  item("war-eightfold", "The Eightfold Idol", "warlock", "Totem", ["sigil", "summon", "ultimate"], ["war-eightfold-rite", "war-sigil-summons"], ["Summon damage", "Ultimate ranks"], "A likely fit when the build stacks sigils and summons.", "announced"),
  item("war-fecund-seal", "The Fecund Seal", "warlock", "Ring", ["summon", "resource", "minion"], ["war-sigil-summons", "war-valloch"], ["Summon damage", "Resource generation"], "Useful when the build needs summoned pressure and smoother resource flow.", "announced"),
  item("war-hemat", "The Hemat Stone", "warlock", "Amulet", ["blood", "defense", "dot"], ["war-blood-price", "war-metamorphosis"], ["Maximum life", "Damage over time"], "A defensive pick for blood-cost or demon-form Warlock setups.", "announced"),
  item("war-thrice-woven", "Thrice-Woven Nightmare", "warlock", "Chest", ["demon", "defense", "ultimate"], ["war-metamorphosis", "war-apocalypse"], ["Demon skill ranks", "Damage reduction"], "Good when Metamorphosis or Apocalypse is the build's main window.", "announced"),
];
