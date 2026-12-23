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

/** Every answer known. Returns the result and how it was reached. */
export function assess(a) {
  const recent = a.recentResident === 'yes';
  const midnights = a.midnights - Math.min(a.exceptional, 60, a.midnights);

  const ties = TIES.filter((tie) => {
    if (tie === 'work') return a.ukWorkDays >= 40;
    if (tie === 'ninetyDay') return a.lastYearDays > 90 || a.yearBeforeDays > 90;
    if (tie === 'country') return recent && a.country === 'yes';
    return a[tie] === 'yes';
  });

  // The deeming rule: after the first 30, days in the UK without a midnight count too (RFIG20720).
  const deemed = recent && ties.length >= 3 ? Math.max(0, a.otherDays - 30) : 0;
  const days = midnights + deemed;
  const base = { days, deemed, ignored: a.midnights - midnights, ties, recent, residentFrom: RESIDENT_FROM[recent ? 'recent' : 'notRecent'][ties.length] };

  if (days >= 183) return { ...base, resident: true, rule: 'uk1' };
  if (recent && days < 16) return { ...base, resident: false, rule: 'overseas1' };
  if (!recent && days < 46) return { ...base, resident: false, rule: 'overseas2' };
  // The deeming rule does not apply to the 91-day limit in this test (RFIG20140, RFIG20720).
  if (a.fullTimeAbroad === 'yes' && midnights < 91 && a.ukWorkDays < 31) return { ...base, resident: false, rule: 'overseas3' };
  if (a.ukHome === 'yes' && a.overseasHome === 'no') return { ...base, resident: true, rule: 'uk2' };
  if (a.fullTimeUk === 'yes') return { ...base, resident: true, rule: 'uk3' };
  return { ...base, resident: days >= base.residentFrom, rule: 'ties' };
}

/** Works out every combination of the 'unsure' answers. `unsure` lists only those that can change the result. */
export function residence(answers) {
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
