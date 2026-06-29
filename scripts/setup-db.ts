import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import {
  classes,
  intents,
  sourceSummaries,
  tagLabels,
  uniqueItems,
  type Skill,
  type SkillGroup,
} from "../src/data";

const { Client } = pg;

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const schemaPath = resolve(rootDir, "db", "schema.sql");

const databaseUrl =
  process.env.DATABASE_URL ?? "postgres://diablo:diablo@127.0.0.1:5432/diablo_build_helper";

async function main() {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  try {
    const schema = await readFile(schemaPath, "utf8");
    await client.query(schema);

    await client.query("begin");
    await client.query(`
      truncate table
        unique_item_affixes,
        unique_item_supported_skills,
        unique_item_tags,
        unique_items,
        intent_tags,
        intents,
        skill_tags,
        skills,
        skill_groups,
        classes,
        tags,
        data_sources
      restart identity cascade
    `);

    for (const source of sourceSummaries) {
      await client.query(
        `
          insert into data_sources (source_tier, label, detail, url)
          values ($1, $2, $3, $4)
        `,
        [source.tier, source.label, source.detail, source.url ?? null],
      );
    }

    for (const [tagId, label] of Object.entries(tagLabels)) {
      await client.query("insert into tags (id, label) values ($1, $2)", [tagId, label]);
    }

    const groupIds = new Map<string, number>();

    for (const [classIndex, profile] of classes.entries()) {
      await client.query(
        `
          insert into classes (id, name, accent, resource, fantasy, data_note, sort_order)
          values ($1, $2, $3, $4, $5, $6, $7)
        `,
        [
          profile.id,
          profile.name,
          profile.accent,
          profile.resource,
          profile.fantasy,
          profile.dataNote,
          classIndex,
        ],
      );

      for (const [groupIndex, group] of profile.skillGroups.entries()) {
        const groupResult = await client.query<{ id: number }>(
          `
            insert into skill_groups (class_id, name, sort_order)
            values ($1, $2, $3)
            returning id
          `,
          [profile.id, group.name, groupIndex],
        );
        const groupId = groupResult.rows[0].id;
        groupIds.set(groupKey(profile.id, group), groupId);
        await insertSkills(client, profile.id, groupId, group);
      }
    }

    for (const [intentIndex, intent] of intents.entries()) {
      await client.query("insert into intents (id, label, sort_order) values ($1, $2, $3)", [
        intent.id,
        intent.label,
        intentIndex,
      ]);

      for (const [tagIndex, tag] of intent.tags.entries()) {
        await client.query(
          "insert into intent_tags (intent_id, tag_id, sort_order) values ($1, $2, $3)",
          [intent.id, tag, tagIndex],
        );
      }
    }

    for (const [itemIndex, item] of uniqueItems.entries()) {
      await client.query(
        `
          insert into unique_items
            (id, name, class_id, slot, why, unique_effect, source_tier, sort_order)
          values ($1, $2, $3, $4, $5, $6, $7, $8)
        `,
        [
          item.id,
          item.name,
          item.classId,
          item.slot,
          item.why,
          item.uniqueEffect ?? null,
          item.sourceTier,
          itemIndex,
        ],
      );

      for (const [tagIndex, tag] of item.tags.entries()) {
        await client.query(
          "insert into unique_item_tags (item_id, tag_id, sort_order) values ($1, $2, $3)",
          [item.id, tag, tagIndex],
        );
      }

      for (const [skillIndex, skillId] of item.supportsSkills.entries()) {
        await client.query(
          `
            insert into unique_item_supported_skills (item_id, skill_id, sort_order)
            values ($1, $2, $3)
          `,
          [item.id, skillId, skillIndex],
        );
      }

      for (const [affixIndex, affix] of item.guaranteedAffixes.entries()) {
        await client.query(
          "insert into unique_item_affixes (item_id, affix, sort_order) values ($1, $2, $3)",
          [item.id, affix, affixIndex],
        );
      }
    }

    await client.query("commit");
    console.log(`Seeded ${classes.length} classes, ${uniqueItems.length} uniques, ${intents.length} intents.`);
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

async function insertSkills(
  client: pg.Client,
  classId: string,
  groupId: number,
  group: SkillGroup,
) {
  for (const [skillIndex, skill] of group.skills.entries()) {
    await client.query(
      `
        insert into skills (id, class_id, group_id, name, source_tier, sort_order)
        values ($1, $2, $3, $4, $5, $6)
      `,
      [skill.id, classId, groupId, skill.name, skill.sourceTier, skillIndex],
    );
    await insertSkillTags(client, skill);
  }
}

async function insertSkillTags(client: pg.Client, skill: Skill) {
  for (const [tagIndex, tag] of skill.tags.entries()) {
    await client.query("insert into skill_tags (skill_id, tag_id, sort_order) values ($1, $2, $3)", [
      skill.id,
      tag,
      tagIndex,
    ]);
  }
}

function groupKey(classId: string, group: SkillGroup) {
  return `${classId}:${group.name}`;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
