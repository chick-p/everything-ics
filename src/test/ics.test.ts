import { describe, expect, it } from "vitest";
import { generateIcs } from "../ics";

const now = new Date("2026-12-06T07:32:09Z");
const uid = "test-uid@everything-ics";
const base = {
  title: "テスト, タイトル; 試し",
  from: "2026-09-01",
  to: "2026-09-01",
  url: "https://example.com/a",
};

describe("generateIcs", () => {
  const ics = generateIcs(base, now, uid);
  const lines = ics.split("\r\n");

  it("uses CRLF and ends with a CRLF", () => {
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  });

  it("declares all-day dates with VALUE=DATE", () => {
    expect(lines).toContain("DTSTART;VALUE=DATE:20260901");
    expect(lines).toContain("DTEND;VALUE=DATE:20260902");
  });

  it("includes UID and UTC DTSTAMP/CREATED", () => {
    expect(lines).toContain(`UID:${uid}`);
    expect(lines).toContain("DTSTAMP:20261206T073209Z");
    expect(lines).toContain("CREATED:20261206T073209Z");
  });

  it("escapes special characters in SUMMARY", () => {
    expect(lines).toContain("SUMMARY:テスト\\, タイトル\\; 試し");
    const escaped = generateIcs({ ...base, title: "a\\b" }, now, uid);
    expect(escaped).toContain("SUMMARY:a\\\\b\r\n");
  });

  it("omits empty CATEGORIES and DESCRIPTION", () => {
    expect(ics).not.toMatch(/^CATEGORIES:/m);
    expect(ics).not.toMatch(/^DESCRIPTION:/m);
  });

  it("folds long lines within 75 octets without splitting characters", () => {
    const long = generateIcs({ ...base, title: "あ".repeat(100) }, now, uid);
    const encoder = new TextEncoder();
    for (const line of long.split("\r\n")) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    const unfolded = long.replace(/\r\n /g, "");
    expect(unfolded).toContain(`SUMMARY:${"あ".repeat(100)}`);
  });
});
