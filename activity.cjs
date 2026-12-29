function progress(records, dates, minutes) {
  const days = dates.map(day => ({day, seconds:0, count:0}));
  const index = new Map(days.map(d => [d.day,d]));
  for (const record of records) {
    const d = index.get(record.day);
    if (!d || !(record.seconds > 0)) continue;
    d.seconds += record.seconds;
    d.count++;
  }
  const today = days[days.length-1];
  return {days, today, active:days.filter(d=>d.count).length,
    remaining: Math.max(0,minutes*60-today.seconds),
    percent: Math.min(100,Math.floor(today.seconds*100/(minutes*60)))};
}
module.exports = {progress};
