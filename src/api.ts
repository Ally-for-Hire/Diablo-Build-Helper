import {
  classes,
  intents,
  sourceSummaries,
  tagLabels,
  uniqueItems,
  type ClassProfile,
  type DataSource,
  type Intent,
  type UniqueItem,
} from "./data";

export interface BuildDataPayload {
  classes: ClassProfile[];
  intents: Intent[];
  uniqueItems: UniqueItem[];
  sourceSummaries: DataSource[];
  tagLabels: Record<string, string>;
  fromDatabase: boolean;
}

export const fallbackBuildData: BuildDataPayload = {
  classes,
  intents,
  uniqueItems,
  sourceSummaries,
  tagLabels,
  fromDatabase: false,
};

export async function fetchBuildData(): Promise<BuildDataPayload> {
  const response = await fetch("/api/data");
  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  return (await response.json()) as BuildDataPayload;
}
