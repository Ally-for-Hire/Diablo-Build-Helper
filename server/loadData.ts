import { pool } from "./db";
import type {
  ClassProfile,
  DataSource,
  Intent,
  Skill,
  SkillGroup,
  SourceTier,
  Tag,
  UniqueItem,
} from "../src/data";

export interface BuildDataPayload {
  classes: ClassProfile[];
  intents: Intent[];
  uniqueItems: UniqueItem[];
  sourceSummaries: DataSource[];
  tagLabels: Record<string, string>;
  fromDatabase: true;
}

interface ClassRow {
  id: ClassProfile["id"];
  name: string;
  accent: string;
  resource: string;
  fantasy: string;
  data_note: string;
}

interface GroupRow {
  id: number;
  class_id: ClassProfile["id"];
  name: string;
}

interface SkillRow {
  id: string;
  class_id: ClassProfile["id"];
  group_id: number;
  name: string;
  group_name: string;
  source_tier: SourceTier;
  tags: Tag[];
}

interface IntentRow {
  id: string;
  label: string;
  tags: Tag[];
}

interface UniqueItemRow {
  id: string;
  name: string;
  class_id: UniqueItem["classId"];
  slot: string;
  why: string;
  unique_effect: string | null;
  source_tier: SourceTier;
  tags: Tag[];
  supports_skills: string[];
  guaranteed_affixes: string[];
}

export async function loadBuildData(): Promise<BuildDataPayload> {
  const client = await pool.connect();
  try {
    const [sourceResult, tagResult, classResult, groupResult, skillResult, intentResult, itemResult] =
      await Promise.all([
        client.query<DataSource>(`
          select source_tier as tier, label, detail, url
          from data_sources
          order by case source_tier
            when 'announced' then 1
            when 'legacy' then 2
            else 3
          end
        `),
        client.query<{ id: string; label: string }>("select id, label from tags order by id"),
        client.query<ClassRow>(`
          select id, name, accent, resource, fantasy, data_note
          from classes
          order by sort_order
        `),
        client.query<GroupRow>(`
          select id, class_id, name
          from skill_groups
          order by class_id, sort_order
        `),
        client.query<SkillRow>(`
          select
            s.id,
            s.class_id,
            s.group_id,
            s.name,
            sg.name as group_name,
            s.source_tier,
            coalesce(
              array_agg(st.tag_id order by st.sort_order) filter (where st.tag_id is not null),
              '{}'
            ) as tags
          from skills s
          join skill_groups sg on sg.id = s.group_id
          left join skill_tags st on st.skill_id = s.id
          group by s.id, sg.id
          order by s.class_id, sg.sort_order, s.sort_order
        `),
        client.query<IntentRow>(`
          select
            i.id,
            i.label,
            coalesce(
              array_agg(it.tag_id order by it.sort_order) filter (where it.tag_id is not null),
              '{}'
            ) as tags
          from intents i
          left join intent_tags it on it.intent_id = i.id
          group by i.id
          order by i.sort_order
        `),
        client.query<UniqueItemRow>(`
          select
            ui.id,
            ui.name,
            ui.class_id,
            ui.slot,
            ui.why,
            ui.unique_effect,
            ui.source_tier,
            coalesce((
              select array_agg(uit.tag_id order by uit.sort_order)
              from unique_item_tags uit
              where uit.item_id = ui.id
            ), '{}') as tags,
            coalesce((
              select array_agg(uiss.skill_id order by uiss.sort_order)
              from unique_item_supported_skills uiss
              where uiss.item_id = ui.id
            ), '{}') as supports_skills,
            coalesce((
              select array_agg(uia.affix order by uia.sort_order)
              from unique_item_affixes uia
              where uia.item_id = ui.id
            ), '{}') as guaranteed_affixes
          from unique_items ui
          order by ui.sort_order
        `),
      ]);

    const skillsByGroup = new Map<number, Skill[]>();
    for (const row of skillResult.rows) {
      const skills = skillsByGroup.get(row.group_id) ?? [];
      skills.push({
        id: row.id,
        name: row.name,
        group: row.group_name,
        tags: row.tags,
        sourceTier: row.source_tier,
      });
      skillsByGroup.set(row.group_id, skills);
    }

    const groupsByClass = new Map<ClassProfile["id"], SkillGroup[]>();
    for (const row of groupResult.rows) {
      const groups = groupsByClass.get(row.class_id) ?? [];
      groups.push({
        name: row.name,
        skills: skillsByGroup.get(row.id) ?? [],
      });
      groupsByClass.set(row.class_id, groups);
    }

    const classes = classResult.rows.map((row): ClassProfile => ({
      id: row.id,
      name: row.name,
      accent: row.accent,
      resource: row.resource,
      fantasy: row.fantasy,
      dataNote: row.data_note,
      skillGroups: groupsByClass.get(row.id) ?? [],
    }));

    const tagLabels = Object.fromEntries(tagResult.rows.map((row) => [row.id, row.label]));

    return {
      classes,
      intents: intentResult.rows.map((row) => ({
        id: row.id,
        label: row.label,
        tags: row.tags,
      })),
      uniqueItems: itemResult.rows.map((row) => ({
        id: row.id,
        name: row.name,
        classId: row.class_id,
        slot: row.slot,
        tags: row.tags,
        supportsSkills: row.supports_skills,
        guaranteedAffixes: row.guaranteed_affixes,
        why: row.why,
        uniqueEffect: row.unique_effect ?? undefined,
        sourceTier: row.source_tier,
      })),
      sourceSummaries: sourceResult.rows,
      tagLabels,
      fromDatabase: true,
    };
  } finally {
    client.release();
  }
}
