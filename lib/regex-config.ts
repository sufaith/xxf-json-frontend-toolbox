export const regexSample = { pattern: "(?<item>item)-(\\d+)", flags: "g", text: "item-12\nskip\nitem-7" };
export type RegexResult = {
  pattern: string; flags: string; textLength: number; positionUnit: string; truncated: boolean;
  matches: Array<{ text: string; start: number; end: number; groups: Array<string | null>; namedGroups: Record<string, string | null> }>;
};
