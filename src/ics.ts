const padZero = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const getDateOnly = (date: Date): string => {
  return [
    date.getFullYear(),
    padZero(date.getMonth() + 1),
    padZero(date.getDate()),
  ].join("");
};

// RFC 5545 requires DTSTAMP and CREATED to be UTC (trailing "Z").
const getUtcDateTime = (date: Date): string =>
  date
    .toISOString()
    .replace(/\.\d{3}Z$/, "Z")
    .replace(/[-:]/g, "");

const escapeText = (str: string): string =>
  str.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, "\\n");

const encoder = new TextEncoder();

// Lines are limited to 75 octets; never split inside a multibyte character.
const foldLine = (line: string): string => {
  const limit = 75;
  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;
  // Continuation lines start with a space that counts toward the limit.
  let max = limit;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (currentBytes + bytes > max) {
      chunks.push(current);
      current = "";
      currentBytes = 0;
      max = limit - 1;
    }
    current += char;
    currentBytes += bytes;
  }
  chunks.push(current);
  return chunks.join("\r\n ");
};

export const generateIcs = (
  { title, from, to, url }: Record<"title" | "from" | "to" | "url", string>,
  now: Date = new Date(),
  uid: string = `${crypto.randomUUID()}@everything-ics`,
) => {
  const eventDateFrom = new Date(from);
  const eventDateTo = new Date(to);
  // all day event ends at the beginning of the next day
  eventDateTo.setDate(eventDateTo.getDate() + 1);
  const stamp = getUtcDateTime(now);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//everything-ics//everything-ics//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `SUMMARY:${escapeText(title)}`,
      `DTSTART;VALUE=DATE:${getDateOnly(eventDateFrom)}`,
      `DTEND;VALUE=DATE:${getDateOnly(eventDateTo)}`,
      `DTSTAMP:${stamp}`,
      `CREATED:${stamp}`,
      `URL:${url}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(foldLine)
      .join("\r\n") + "\r\n"
  );
};
