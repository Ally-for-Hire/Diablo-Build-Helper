import type { ClassProfile, Intent, Skill, Tag, UniqueItem } from "./data";
import { tagLabels } from "./data";

export interface Recommendation {
  item: UniqueItem;
  score: number;
  reasons: string[];
  matchedTags: Tag[];
}

export interface BuildAnalysis {
  selectedSkills: Skill[];
  recommendations: Recommendation[];
  focusTags: Array<{ tag: Tag; score: number }>;
  strengths: string[];
  weaknesses: string[];
}

const sourceWeight = {
  announced: 1.15,
  legacy: 1,
  community: 0.9,
};

const tagPriority: Partial<Record<Tag, number>> = {
  core: 4,
  basic: 3,
  ultimate: 3,
  resource: 3,
  defense: 3,
  mobility: 2,
  bossing: 3,
  aoe: 3,
  singleTarget: 3,
  critical: 2,
  overpower: 2,
  cooldown: 2,
  dot: 2,
  minion: 2,
};

function isKnownTag(value: string): value is Tag {
  return Object.prototype.hasOwnProperty.call(tagLabels, value);
}

export function flattenSkills(profile: ClassProfile): Skill[] {
  return profile.skillGroups.flatMap((group) => group.skills);
}

export function analyzeBuild(
  profile: ClassProfile,
  allItems: UniqueItem[],
  selectedSkillIds: string[],
  selectedIntents: Intent[],
): BuildAnalysis {
  const skills = flattenSkills(profile);
  const selectedSkills = selectedSkillIds
    .map((id) => skills.find((skill) => skill.id === id))
    .filter((skill): skill is Skill => Boolean(skill));

  const tagScores = new Map<Tag, number>();
  const addTag = (tag: Tag, value: number) => {
    tagScores.set(tag, (tagScores.get(tag) ?? 0) + value);
  };

  selectedSkills.forEach((skill) => {
    const groupTag = skill.group.toLowerCase().replace(/\s+/g, "");
    if (isKnownTag(groupTag)) {
      addTag(groupTag, 0.35);
    }
    skill.tags.forEach((tag) => addTag(tag, tagPriority[tag] ?? 1.5));
  });

  selectedIntents.forEach((intent) => {
    intent.tags.forEach((tag) => addTag(tag, 2.25));
  });

  if (selectedSkills.length === 0) {
    addTag("core", 2);
    addTag("resource", 1.5);
    addTag("defense", 1.5);
  }

  const selectedSkillNames = new Set(selectedSkills.map((skill) => skill.name));
  const recommendations = allItems
    .filter((item) => item.classId === "all" || item.classId === profile.id)
    .map((item): Recommendation => {
      let score = item.classId === profile.id ? 2 : 1;
      const reasons: string[] = [];
      const matchedTags: Tag[] = [];

      item.supportsSkills.forEach((skillId) => {
        const selected = selectedSkills.find((skill) => skill.id === skillId);
        if (selected) {
          score += 8;
          reasons.push(`Directly supports ${selected.name}`);
        }
      });

      item.tags.forEach((tag) => {
        const weight = tagScores.get(tag) ?? 0;
        if (weight > 0) {
          score += weight;
          matchedTags.push(tag);
        }
      });

      if (matchedTags.length > 0) {
        reasons.push(
          `Matches ${matchedTags
            .slice(0, 4)
            .map((tag) => tagLabels[tag])
            .join(", ")}`,
        );
      }

      item.guaranteedAffixes.forEach((affix) => {
        selectedSkills.forEach((skill) => {
          if (affix.toLowerCase().includes(skill.name.toLowerCase())) {
            score += 3;
          }
        });
      });

      if (item.sourceTier === "announced") {
        reasons.push("Uses newest announced 3.1.0 item direction");
      }

      if (selectedSkillNames.size === 0 && item.tags.includes("core")) {
        reasons.push("Good early pick before a full skill package is selected");
      }

      return {
        item,
        score: Number((score * sourceWeight[item.sourceTier]).toFixed(1)),
        reasons: reasons.length > 0 ? reasons : [item.why],
        matchedTags: Array.from(new Set(matchedTags)),
      };
    })
    .filter((rec) => rec.score > 2.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const focusTags = Array.from(tagScores.entries())
    .filter(([, score]) => score > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, score]) => ({ tag, score: Number(score.toFixed(1)) }));

  return {
    selectedSkills,
    recommendations,
    focusTags,
    strengths: getStrengths(tagScores, selectedSkills),
    weaknesses: getWeaknesses(tagScores, selectedSkills),
  };
}

function hasAny(tagScores: Map<Tag, number>, tags: Tag[], threshold = 1.5) {
  return tags.some((tag) => (tagScores.get(tag) ?? 0) >= threshold);
}

function total(tagScores: Map<Tag, number>, tags: Tag[]) {
  return tags.reduce((sum, tag) => sum + (tagScores.get(tag) ?? 0), 0);
}

function getStrengths(tagScores: Map<Tag, number>, skills: Skill[]) {
  const strengths: string[] = [];

  if (total(tagScores, ["aoe", "speed", "mobility"]) >= 6) {
    strengths.push("Fast dungeon clear profile with movement and screen coverage.");
  }
  if (total(tagScores, ["bossing", "singleTarget", "critical", "overpower"]) >= 6) {
    strengths.push("Strong elite and boss focus with direct-hit scaling.");
  }
  if (total(tagScores, ["defense", "barrier", "fortify", "block"]) >= 5) {
    strengths.push("Has a real defensive layer instead of relying only on damage.");
  }
  if (total(tagScores, ["resource", "basic", "cooldown"]) >= 5) {
    strengths.push("Good resource or uptime support, which makes the rotation easier to sustain.");
  }
  if (total(tagScores, ["dot", "poison", "shadow", "burning", "bleed", "darkness"]) >= 5) {
    strengths.push("Damage over time pressure should continue while repositioning.");
  }
  if (hasAny(tagScores, ["minion", "summon"], 3)) {
    strengths.push("Summon support can keep pressure active across movement and downtime.");
  }

  if (strengths.length === 0 && skills.length > 0) {
    strengths.push("The selected skills have a readable identity; add intents or defenses to sharpen recommendations.");
  }

  if (skills.length === 0) {
    strengths.push("Select up to six skills to turn this from generic class advice into build advice.");
  }

  return strengths;
}

function getWeaknesses(tagScores: Map<Tag, number>, skills: Skill[]) {
  if (skills.length === 0) {
    return ["No active skill package selected yet.", "The recommender is using class-level defaults until you pick skills."];
  }

  const weaknesses: string[] = [];

  if (!hasAny(tagScores, ["defense", "barrier", "fortify", "block"], 2.5)) {
    weaknesses.push("Thin defensive coverage; add a defensive skill or defensive unique before pushing hard content.");
  }
  if (!hasAny(tagScores, ["mobility", "speed"], 2.5)) {
    weaknesses.push("Limited mobility; farming and repositioning may feel slow.");
  }
  if (!hasAny(tagScores, ["resource", "basic"], 2.5)) {
    weaknesses.push("Resource economy is not obvious; look for generation, cost reduction, or Basic-skill support.");
  }
  if (!hasAny(tagScores, ["aoe"], 2.5)) {
    weaknesses.push("AoE coverage is light; dense dungeon packs may depend on gear procs.");
  }
  if (!hasAny(tagScores, ["bossing", "singleTarget", "critical", "overpower"], 2.5)) {
    weaknesses.push("Single-target pressure is unclear; bosses may take longer without a focused payoff item.");
  }
  if (weaknesses.length === 0) {
    weaknesses.push("No major structural gap detected from selected tags; next check is exact patch math and paragon.");
  }

  return weaknesses;
}
