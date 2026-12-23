// The UK statutory residence test as a day-and-ties calculation, used by components/tools/UkResidenceTest.astro.
// Rules: HMRC RDR3 (updated 11 June 2026) and the Residence and FIG Regime Manual, RFIG20000 onwards.
// Checked against HMRC's worked examples by scripts/check-uk-residence-test.mjs. Run that after any change here.
//
// Answers that are yes/no may also be 'unsure'. The result is then worked out both ways.

// UK days at which each number of ties makes someone resident (RDR3 tables A and B).
// Below the first figure an automatic overseas test already applies; 183 is the automatic UK test.
const RESIDENT_FROM = {
  recent: [183, 121, 91, 46, 16, 16], // UK resident in 1 or more of the 3 previous tax years
  notRecent: [183, 183, 121, 91, 46], // UK resident in none of them
};
const TIES = ['family', 'accommodation', 'work', 'ninetyDay', 'country'];
const over90Nights = (a) => a.lastYearDays > 90 || a.yearBeforeDays > 90;

/** Answers that cannot all be true, so no result should be shown. */
export function conflicts(a) {
  const found = [];
  const add = (name, text) => found.push({ name, text });
  const present = a.midnights + a.otherDays;
  if (present > 366) add('otherDays', 'Your nights and other days add up to more than a year. A day belongs in one box only.');
  if (a.exceptional > a.midnights) add('exceptional', 'The nights outside your control cannot be more than your nights in the UK.');
  if (a.ukWorkDays > present) add('ukWorkDays', 'You have more UK working days than days in the UK. Check the number of days you left before midnight.');
  if (a.recentResident !== 'yes' && Math.max(a.lastYearDays, a.yearBeforeDays) >= 183) add('recentResident', 'You entered 183 or more UK nights in an earlier year. That made you UK resident in that year, so the first answer should be Yes.');
  if (a.ukHome === 'yes' && present < 30) add('ukHome', 'You cannot have been in a UK home on 30 days if you were in the UK on fewer than 30. Check your days or your answer about the UK home.');
  if (a.fullTimeUk === 'yes' && a.ukWorkDays < 1) add('fullTimeUk', 'Working full-time in the UK needs at least one day with more than 3 hours of UK work in this tax year. Check that answer or your working days.');
  if (a.accommodation === 'yes' && a.midnights < 1) add('accommodation', 'You said you spent a night at a place in the UK, but entered no UK nights.');
  return found;
}

/** Every answer known. Returns the result and how it was reached. */
export function assess(a) {
  const recent = a.recentResident === 'yes';
  const midnights = a.midnights - Math.min(a.exceptional, 60, a.midnights);

  const ties = TIES.filter((tie) => {
    if (tie === 'work') return a.ukWorkDays >= 40;
    if (tie === 'ninetyDay') return over90Nights(a) || a.earlierDayVisits === 'yes';
    if (tie === 'country') return recent && a.country === 'yes';
    return a[tie] === 'yes';
  });

  // The deeming rule: after the first 30, days in the UK without a midnight count too (RFIG20720).
  // A 90-day tie that itself rests on deemed days does not count towards the 3 ties it needs (Schedule 45, paragraph 23(5)).
  const tiesForDeeming = ties.length - (ties.includes('ninetyDay') && !over90Nights(a) ? 1 : 0);
  const deemed = recent && tiesForDeeming >= 3 ? Math.max(0, a.otherDays - 30) : 0;
  const days = midnights + deemed;
  const base = { days, deemed, ignored: a.midnights - midnights, ties, recent, residentFrom: RESIDENT_FROM[recent ? 'recent' : 'notRecent'][ties.length] };

  // The overseas tests come first: meeting one defeats every automatic UK test (Schedule 45, paragraph 5(b)).
  if (recent && days < 16) return { ...base, resident: false, rule: 'overseas1' };
  if (!recent && days < 46) return { ...base, resident: false, rule: 'overseas2' };
  // The deeming rule does not apply to the 91-day limit in this test (RFIG20140, RFIG20720).
  if (a.fullTimeAbroad === 'yes' && midnights < 91 && a.ukWorkDays < 31) return { ...base, resident: false, rule: 'overseas3' };
  if (days >= 183) return { ...base, resident: true, rule: 'uk1' };
  if (a.ukHome === 'yes' && a.overseasHome === 'no') return { ...base, resident: true, rule: 'uk2' };
  if (a.fullTimeUk === 'yes') return { ...base, resident: true, rule: 'uk3' };
  return { ...base, resident: days >= base.residentFrom, rule: 'ties' };
}

/** Works out every combination of the 'unsure' answers. `unsure` lists only those that can change the result. */
export function residence(given) {
  // Many day visits in an earlier year can take it past 90 counted days, but only if the deeming rule applied that year.
  // The form does not ask enough to settle that, so a Yes leaves the 90-day tie open.
  const earlierDayVisits = given.earlierDayVisits === 'no' || over90Nights(given) ? 'no' : 'unsure';
  const answers = { ...given, earlierDayVisits };
  const open = Object.keys(answers).filter((key) => answers[key] === 'unsure');
  const runs = Array.from({ length: 2 ** open.length }, (_, n) => {
    const known = { ...answers };
    open.forEach((key, i) => { known[key] = (n >> i) & 1 ? 'yes' : 'no'; });
    return assess(known);
  });
  if (runs.every((run) => run.resident === runs[0].resident)) {
    const rule = runs.every((run) => run.rule === runs[0].rule) ? runs[0].rule : null;
    return { status: runs[0].resident ? 'resident' : 'not-resident', rule, detail: runs.length === 1 ? runs[0] : null, unsure: [] };
  }
  const matters = open.filter((_, i) => runs.some((run, n) => run.resident !== runs[n ^ (1 << i)].resident));
  return { status: 'depends', rule: null, detail: null, unsure: matters };
}
