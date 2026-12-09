const schema = {
  report: { year: 'number', metrics: 'array', series: 'array' },
};
const safeHttps = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};
export function validateEntries(posts) {
  const slugs = new Set(posts.map((p) => p.slug));
  if (slugs.size !== posts.length) throw new Error('Duplicate entry slug.');
  for (const post of posts) {
    const m = post.metadata,
      fields = schema[m.kind];
    if (!fields) throw new Error('Unknown content kind.');
    for (const [key, type] of Object.entries(fields)) {
      const value = m[key];
      const ok =
        type === 'number'
          ? Number.isFinite(value)
          : type === 'strings'
            ? Array.isArray(value) &&
              value.every((v) => typeof v === 'string' && v.trim())
            : type === 'array'
              ? Array.isArray(value)
              : type === 'object'
                ? value && typeof value === 'object' && !Array.isArray(value)
                : typeof value === 'string' && value.trim();
      if (!ok) throw new Error('Invalid ' + key + ' for ' + post.slug);
    }
    if (m.related?.some((s) => !slugs.has(s) || s === post.slug))
      throw new Error('Invalid related entry.');
    if (
      !Number.isInteger(m.year) ||
      m.series.length !== 12 ||
      m.series.some((n) => !Number.isFinite(n) || n < 0) ||
      m.metrics.some(
        (v) =>
          typeof v.label !== 'string' ||
          typeof v.unit !== 'string' ||
          !Number.isFinite(v.value) ||
          v.value < 0,
      )
    )
      throw new Error('Invalid report data.');
  }
  for (const post of posts) {
    const total = post.metadata.metrics.find(
      (m) => m.label === 'Objects repaired',
    );
    if (
      total &&
      total.value !== post.metadata.series.reduce((a, b) => a + b, 0)
    )
      throw new Error('Report series does not match its total.');
  }
  if (new Set(posts.map((p) => p.metadata.year)).size !== posts.length)
    throw new Error('Duplicate report year.');
  return posts;
}
