/** "The brief: text" -> ["The brief", "text"]. Paragraphs without a short leading label return [null, text]. */
export function splitLabel(t: string): [string | null, string] {
  const m = /^([A-Z][^:.]{2,24}):\s+([\s\S]+)$/.exec(t); return m ? [m[1], m[2]] : [null, t];
}
