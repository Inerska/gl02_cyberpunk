export function buildAsciiHistogram(stats) {
    const entries = Object.entries(stats);
    if (entries.length === 0) {
        return "Aucune question dans cet examen.";
    }

    const total = entries.reduce((acc, [, v]) => acc + v.count, 0);
    const maxLabelLength = Math.max(...entries.map(([t]) => t.length));
    const maxCount = Math.max(...entries.map(([, v]) => v.count));

    const maxBarWidth = 40;
    const scale = maxCount > 0 ? maxBarWidth / maxCount : 0;

    let result = `Total questions : ${total}\n\n`;

    for (const [type, { count, percentage }] of entries) {
        const bar = "#".repeat(Math.round(count * scale));
        const label = type.padEnd(maxLabelLength, " ");
        const pct = percentage.toFixed(1).padStart(5, " ");

        result += `${label} | ${bar} ${count} (${pct} %)\n`;
    }

    return result;
}
