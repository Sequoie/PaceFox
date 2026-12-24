export const dateKey = (date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
export function daysAgo(n) {
  const day = new Date();
  day.setDate(day.getDate() - n);
  return dateKey(day);
}
export const places = [
  "West Lake Park · Gulou",
  "Minjiang Park · Taijiang",
  "Fudao Trail · Gulou",
  "Qishan Campus · Minhou",
];
export const sports = ["Walk", "Run", "Ride", "Strength", "Custom"];
export const samples = [
  [0, "Walk", 6178, 7.13, 0, 116],
  [2, "Run", 1900, 4.4, 1, 144],
  [3, "Strength", 1440, 0, 3, 109],
  [5, "Walk", 2340, 3.1, 2, 112],
  [6, "Ride", 2880, 13.5, 1, 132],
  [9, "Run", 1810, 4.1, 3, 140],
  [14, "Walk", 2430, 3.3, 0, 114],
  [20, "Ride", 3210, 15, 1, 135],
  [26, "Walk", 2100, 2.8, 2, 110],
].map(([age, type, seconds, km, place, bpm], i) => ({
  id: "sample-" + i,
  type,
  seconds,
  km,
  place: places[place],
  bpm,
  day: daysAgo(age),
  sample: true,
}));
export const videos = [
  {
    id: "BV1nJ4m1a73u",
    aid: "1251736644",
    title: "Before the run",
    tag: "Follow along",
    by: "冲击乌龟",
    symbol: "figure.run",
    note: "A guided warm-up to follow before heading outdoors.",
  },
  {
    id: "BV1qgc4zsEUm",
    aid: "116051744530207",
    title: "Stretching, explained",
    tag: "Technique",
    by: "Bilibili",
    symbol: "figure.flexibility",
    note: "A walkthrough of a stretching sequence for runners.",
  },
  {
    id: "BV1hE411V77S",
    aid: "96193201",
    title: "The standing stretch",
    tag: "Mobility",
    by: "子章老师",
    symbol: "figure.cooldown",
    note: "A standing routine you can revisit after your session.",
  },
];
export function duration(sec) {
  const h = Math.floor(sec / 3600),
    m = Math.floor(sec / 60) % 60,
    s = sec % 60;
  return (
    (h ? h + ":" : "") +
    String(m).padStart(2, "0") +
    ":" +
    String(s).padStart(2, "0")
  );
}
export function buckets(records, span) {
  return Array.from({ length: span === 7 ? 7 : 6 }, (_, i) => {
    const size = span === 7 ? 1 : 5,
      age = span - 1 - i * size,
      start = daysAgo(age),
      end = daysAgo(age - size + 1);
    return {
      start,
      end,
      label:
        span === 7
          ? new Date(start + "T12:00:00").toLocaleDateString("en-US", {
              weekday: "narrow",
            })
          : start.slice(8),
      seconds: records
        .filter((r) => r.day >= start && r.day <= end)
        .reduce((n, r) => n + r.seconds, 0),
    };
  });
}
