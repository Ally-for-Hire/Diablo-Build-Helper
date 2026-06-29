import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gauge,
  Info,
  RotateCcw,
  Search,
  Share2,
  Shield,
  Sparkles,
  Swords,
} from "lucide-react";
import {
  tagLabels,
  type BuildClassId,
  type ClassProfile,
  type Skill,
  type SourceTier,
  type Tag,
} from "./data";
import { fallbackBuildData, fetchBuildData, type BuildDataPayload } from "./api";
import { analyzeBuild, flattenSkills } from "./recommender";

const STORAGE_KEY = "diablo-build-helper-state";
const MAX_SKILLS = 6;

type StoredState = {
  classId: BuildClassId;
  skills: string[];
  intents: string[];
};

function getInitialState(): StoredState {
  const fromHash = readStateFromHash();
  if (fromHash) {
    return fromHash;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredState;
      if (fallbackBuildData.classes.some((profile) => profile.id === parsed.classId)) {
        return {
          classId: parsed.classId,
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          intents: Array.isArray(parsed.intents) && parsed.intents.length > 0 ? parsed.intents : ["balanced"],
        };
      }
    }
  } catch {
    // Ignore stale local storage.
  }

  return { classId: "barbarian", skills: [], intents: ["balanced"] };
}

function readStateFromHash(): StoredState | null {
  const rawHash = window.location.hash.replace(/^#/, "");
  if (!rawHash) {
    return null;
  }

  const params = new URLSearchParams(rawHash);
  const classId = params.get("class") as BuildClassId | null;
  if (!classId || !fallbackBuildData.classes.some((profile) => profile.id === classId)) {
    return null;
  }

  const skills = params.get("skills")?.split(",").filter(Boolean) ?? [];
  const selectedIntents = params.get("intents")?.split(",").filter(Boolean) ?? ["balanced"];
  return { classId, skills, intents: selectedIntents };
}

function SourceBadge({ tier }: { tier: SourceTier }) {
  const label = tier === "announced" ? "3.1 newest" : tier === "legacy" ? "legacy" : "community";
  return <span className={`source-badge source-${tier}`}>{label}</span>;
}

function TagPill({ tag }: { tag: Tag }) {
  return <span className="tag-pill">{tagLabels[tag] ?? tag}</span>;
}

function getClassSkillIds(profile: ClassProfile) {
  return new Set(flattenSkills(profile).map((skill) => skill.id));
}

function App() {
  const initialState = useMemo(getInitialState, []);
  const [buildData, setBuildData] = useState<BuildDataPayload>(fallbackBuildData);
  const [databaseStatus, setDatabaseStatus] = useState<"loading" | "database" | "fallback">("loading");
  const [selectedClassId, setSelectedClassId] = useState<BuildClassId>(initialState.classId);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(initialState.skills);
  const [selectedIntentIds, setSelectedIntentIds] = useState<string[]>(initialState.intents);
  const [skillSearch, setSkillSearch] = useState("");
  const [shareStatus, setShareStatus] = useState("");

  const selectedClass =
    buildData.classes.find((profile) => profile.id === selectedClassId) ??
    buildData.classes[0] ??
    fallbackBuildData.classes[0];
  const classSkillIds = useMemo(() => getClassSkillIds(selectedClass), [selectedClass]);
  const selectedIntents = buildData.intents.filter((intent) => selectedIntentIds.includes(intent.id));
  const analysis = useMemo(
    () => analyzeBuild(selectedClass, buildData.uniqueItems, selectedSkillIds, selectedIntents),
    [selectedClass, buildData.uniqueItems, selectedSkillIds, selectedIntents],
  );

  const visibleGroups = useMemo(() => {
    const query = skillSearch.trim().toLowerCase();
    if (!query) {
      return selectedClass.skillGroups;
    }

    return selectedClass.skillGroups
      .map((group) => ({
        ...group,
        skills: group.skills.filter((skill) => {
          const haystack = `${skill.name} ${skill.group} ${skill.tags.map((tag) => tagLabels[tag]).join(" ")}`;
          return haystack.toLowerCase().includes(query);
        }),
      }))
      .filter((group) => group.skills.length > 0);
  }, [selectedClass, skillSearch]);

  useEffect(() => {
    let ignore = false;

    fetchBuildData()
      .then((data) => {
        if (!ignore) {
          setBuildData(data);
          setDatabaseStatus(data.fromDatabase ? "database" : "fallback");
        }
      })
      .catch(() => {
        if (!ignore) {
          setBuildData(fallbackBuildData);
          setDatabaseStatus("fallback");
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    setSelectedSkillIds((skills) => skills.filter((id) => classSkillIds.has(id)).slice(0, MAX_SKILLS));
  }, [classSkillIds]);

  useEffect(() => {
    const state: StoredState = {
      classId: selectedClassId,
      skills: selectedSkillIds,
      intents: selectedIntentIds.length > 0 ? selectedIntentIds : ["balanced"],
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [selectedClassId, selectedSkillIds, selectedIntentIds]);

  function handleClassChange(classId: BuildClassId) {
    setSelectedClassId(classId);
    setSkillSearch("");
    setShareStatus("");
  }

  function toggleSkill(skill: Skill) {
    setShareStatus("");
    setSelectedSkillIds((current) => {
      if (current.includes(skill.id)) {
        return current.filter((id) => id !== skill.id);
      }
      if (current.length >= MAX_SKILLS) {
        return current;
      }
      return [...current, skill.id];
    });
  }

  function toggleIntent(intentId: string) {
    setShareStatus("");
    setSelectedIntentIds((current) => {
      if (intentId === "balanced") {
        return current.includes("balanced") ? [] : ["balanced"];
      }

      const withoutBalanced = current.filter((id) => id !== "balanced");
      if (withoutBalanced.includes(intentId)) {
        return withoutBalanced.filter((id) => id !== intentId);
      }
      return [...withoutBalanced, intentId].slice(0, 3);
    });
  }

  function resetBuild() {
    setSelectedSkillIds([]);
    setSelectedIntentIds(["balanced"]);
    setSkillSearch("");
    setShareStatus("");
  }

  async function shareBuild() {
    const params = new URLSearchParams();
    params.set("class", selectedClass.id);
    if (selectedSkillIds.length > 0) {
      params.set("skills", selectedSkillIds.join(","));
    }
    if (selectedIntentIds.length > 0) {
      params.set("intents", selectedIntentIds.join(","));
    }

    const url = `${window.location.origin}${window.location.pathname}#${params.toString()}`;

    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Link copied");
    } catch {
      window.location.hash = params.toString();
      setShareStatus("URL updated");
    }
  }

  const accentStyle = { "--accent": selectedClass.accent } as React.CSSProperties;
  const dataOriginLabel =
    databaseStatus === "database" ? "Postgres data" : databaseStatus === "loading" ? "Loading DB" : "Static fallback";

  return (
    <main className="app-shell" style={accentStyle}>
      <section className="builder-band">
        <header className="top-bar">
          <div>
            <p className="eyebrow">Diablo IV builder</p>
            <h1>Build Helper</h1>
          </div>
          <div className="source-chip">
            <Sparkles size={16} aria-hidden="true" />
            <span>{dataOriginLabel}</span>
          </div>
        </header>

        <div className="class-strip" aria-label="Class selector">
          {buildData.classes.map((profile) => (
            <button
              className={`class-button ${profile.id === selectedClass.id ? "is-active" : ""}`}
              key={profile.id}
              onClick={() => handleClassChange(profile.id)}
              type="button"
              aria-pressed={profile.id === selectedClass.id}
            >
              <span className="class-mark" style={{ "--class-accent": profile.accent } as React.CSSProperties}>
                {profile.name.slice(0, 1)}
              </span>
              <span>{profile.name}</span>
            </button>
          ))}
        </div>

        <div className="class-summary">
          <div>
            <p className="label">Selected class</p>
            <h2>{selectedClass.name}</h2>
            <p>{selectedClass.fantasy}</p>
          </div>
          <div className="resource-meter" aria-label={`${selectedClass.resource} resource`}>
            <Gauge size={18} aria-hidden="true" />
            <span>{selectedClass.resource}</span>
          </div>
        </div>

        <div className="status-note">
          <Info size={16} aria-hidden="true" />
          <span>{selectedClass.dataNote}</span>
        </div>
      </section>

      <section className="workbench">
        <div className="controls-panel">
          <div className="section-heading">
            <div>
              <p className="label">Action bar</p>
              <h2>{analysis.selectedSkills.length}/{MAX_SKILLS} skills selected</h2>
            </div>
            <div className="action-row">
              <button className="icon-button" onClick={shareBuild} type="button" aria-label="Copy share link">
                <Share2 size={18} aria-hidden="true" />
              </button>
              <button className="icon-button" onClick={resetBuild} type="button" aria-label="Reset build">
                <RotateCcw size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {shareStatus ? <p className="share-status">{shareStatus}</p> : null}

          <div className="selected-skills" aria-label="Selected skills">
            {analysis.selectedSkills.length > 0 ? (
              analysis.selectedSkills.map((skill) => (
                <button className="selected-skill" key={skill.id} onClick={() => toggleSkill(skill)} type="button">
                  <span>{skill.name}</span>
                  <SourceBadge tier={skill.sourceTier} />
                </button>
              ))
            ) : (
              <p className="empty-state">Pick skills below to shape recommendations.</p>
            )}
          </div>

          <div className="intent-grid" aria-label="Build intent">
            {buildData.intents.map((intent) => {
              const active = selectedIntentIds.includes(intent.id);
              return (
                <button
                  className={`intent-button ${active ? "is-active" : ""}`}
                  key={intent.id}
                  onClick={() => toggleIntent(intent.id)}
                  type="button"
                  aria-pressed={active}
                >
                  {intent.label}
                </button>
              );
            })}
          </div>

          <label className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              value={skillSearch}
              onChange={(event) => setSkillSearch(event.target.value)}
              placeholder="Search skills or tags"
            />
          </label>

          <div className="skill-groups">
            {visibleGroups.map((group) => (
              <section className="skill-group" key={group.name}>
                <h3>{group.name}</h3>
                <div className="skill-grid">
                  {group.skills.map((skill) => {
                    const active = selectedSkillIds.includes(skill.id);
                    const disabled = !active && selectedSkillIds.length >= MAX_SKILLS;
                    return (
                      <button
                        className={`skill-button ${active ? "is-active" : ""}`}
                        disabled={disabled}
                        key={skill.id}
                        onClick={() => toggleSkill(skill)}
                        type="button"
                        aria-pressed={active}
                      >
                        <span>{skill.name}</span>
                        <SourceBadge tier={skill.sourceTier} />
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        <aside className="results-panel">
          <section className="result-section">
            <div className="section-heading">
              <div>
                <p className="label">Recommended uniques</p>
                <h2>Best matches</h2>
              </div>
              <Swords size={22} aria-hidden="true" />
            </div>
            <div className="recommendation-list">
              {analysis.recommendations.map((rec, index) => (
                <article className="recommendation-card" key={rec.item.id}>
                  <div className="rec-topline">
                    <span className="rank">{index + 1}</span>
                    <div>
                      <h3>{rec.item.name}</h3>
                      <p>{rec.item.slot}</p>
                    </div>
                    <div className="score">{rec.score}</div>
                  </div>
                  <div className="rec-meta">
                    <SourceBadge tier={rec.item.sourceTier} />
                    {rec.matchedTags.slice(0, 4).map((tag) => (
                      <TagPill key={tag} tag={tag} />
                    ))}
                  </div>
                  <p className="rec-why">{rec.item.why}</p>
                  {rec.item.uniqueEffect ? (
                    <p className="unique-effect">
                      <span>Unique effect</span>
                      {rec.item.uniqueEffect}
                    </p>
                  ) : null}
                  <ul className="reason-list">
                    {rec.reasons.slice(0, 3).map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="result-section">
            <div className="section-heading">
              <div>
                <p className="label">Build focus</p>
                <h2>What this build wants</h2>
              </div>
              <Sparkles size={22} aria-hidden="true" />
            </div>
            <div className="focus-list">
              {analysis.focusTags.length > 0 ? (
                analysis.focusTags.map(({ tag, score }) => (
                  <div className="focus-row" key={tag}>
                    <span>{tagLabels[tag]}</span>
                    <div className="focus-bar">
                      <span style={{ width: `${Math.min(100, score * 11)}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-state">Add skills or an intent to reveal focus tags.</p>
              )}
            </div>
          </section>

          <section className="result-section split-section">
            <div>
              <div className="mini-heading">
                <CheckCircle2 size={18} aria-hidden="true" />
                <h2>Strengths</h2>
              </div>
              <ul className="insight-list">
                {analysis.strengths.map((strength) => (
                  <li key={strength}>{strength}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mini-heading warning">
                <AlertTriangle size={18} aria-hidden="true" />
                <h2>Weaknesses</h2>
              </div>
              <ul className="insight-list">
                {analysis.weaknesses.map((weakness) => (
                  <li key={weakness}>{weakness}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="result-section data-section">
            <div className="section-heading">
              <div>
                <p className="label">Data markings</p>
                <h2>Freshness</h2>
              </div>
              <Shield size={22} aria-hidden="true" />
            </div>
            <div className="source-list">
              {buildData.sourceSummaries.map((source) => (
                <div className="source-row" key={source.label}>
                  <SourceBadge tier={source.tier} />
                  <div>
                    <strong>{source.label}</strong>
                    <p>{source.detail}</p>
                    {source.url ? (
                      <a href={source.url} target="_blank" rel="noreferrer">
                        Blizzard notes <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

export default App;
