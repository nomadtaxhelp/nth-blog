// Checks src/lib/uk-residence-test.mjs against HMRC's own worked examples and every boundary day.
// Run: node scripts/check-uk-residence-test.mjs (exits 1 on any mismatch).
//
// RDR3 (updated 11 June 2026) no longer prints worked examples about days and ties: it sends readers to the
// Residence and FIG Regime Manual, so the examples below are quoted by manual page (RFIG) and example number.
// All were read on GOV.UK on 23 December 2026.
//
// HMRC examples not run here, because they answer a question the reader settles before using the calculator:
//   average weekly hours: RFIG20160 (1, 2), RFIG20180, RFIG20380; what counts as UK work: RFIG20750, RFIG20770, RFIG20780;
//   transit days: RFIG20730 (1 to 3b); what is a home: RFIG22140 (1 to 7); a child at school: RFIG20540, RFIG22330 (3);
//   which days are exceptional: RFIG22240 (2a, 2b, 4). Split years and temporary non-residence are other rules.
import assert from 'node:assert/strict';
import { assess, conflicts, residence } from '../src/lib/uk-residence-test.mjs';

const none = {
  recentResident: 'yes', midnights: 0, otherDays: 0, exceptional: 0, ukWorkDays: 0,
  fullTimeAbroad: 'no', ukHome: 'no', overseasHome: 'yes', fullTimeUk: 'no',
  family: 'no', accommodation: 'no', lastYearDays: 0, yearBeforeDays: 0, country: 'no', earlierDayVisits: 'no',
};
const run = (changes) => assess({ ...none, ...changes });
let checks = 0;
const check = (label, got, want) => { checks += 1; assert.deepEqual(got, want, label); };
const pick = (result, ...keys) => Object.fromEntries(keys.map((key) => [key, result[key]]));
const newcomer = { recentResident: 'no' };

// ---- HMRC's worked examples ----
// Where HMRC gives no day total, the example must hold for every total the automatic overseas tests leave open.
const everyOpenTotal = (label, from, changes, resident, rule) => {
  for (let midnights = from; midnights < 183; midnights += 1) {
    check(`${label}, ${midnights} days`, pick(run({ ...changes, midnights }), 'resident', 'rule'), { resident, rule });
  }
};

// Third automatic overseas test: 36 days without overseas work is a significant break, so the test is not met.
check('RFIG20140 Alex', run({ midnights: 36, fullTimeAbroad: 'no' }).rule !== 'overseas3', true);

// Second automatic UK test. Stan is in the UK from 25 January to 5 April 2014: 71 midnights.
check('RFIG20340 example 1, Stan', pick(run({ ...newcomer, midnights: 71, ukHome: 'yes', overseasHome: 'no' }), 'resident', 'rule'), { resident: true, rule: 'uk2' });
everyOpenTotal('RFIG20340 example 2, Jane', 46, { ukHome: 'yes', overseasHome: 'no' }, true, 'uk2');
check('RFIG20340 example 3, Edith', pick(run({ midnights: 41, ukHome: 'yes', overseasHome: 'no' }), 'resident', 'rule'), { resident: true, rule: 'uk2' });
everyOpenTotal('RFIG20340 example 4, Berni', 46, { ukHome: 'yes', overseasHome: 'no' }, true, 'uk2');
check('RFIG20340 example 5, Rosa', pick(run({ ...newcomer, midnights: 100, ukHome: 'yes', overseasHome: 'no' }), 'resident', 'rule'), { resident: true, rule: 'uk2' });
check('RFIG20340 example 5, Rosa, house not let', run({ ...newcomer, midnights: 100, ukHome: 'yes', overseasHome: 'yes' }).rule, 'ties');
check('RFIG20360 Fatima, no home visited on 30 days', run({ midnights: 92, ukHome: 'no', overseasHome: 'no' }).rule, 'ties');

// Third automatic UK test.
everyOpenTotal('RFIG20370 example 1, Henri', 46, { ...newcomer, fullTimeUk: 'yes' }, true, 'uk3');
everyOpenTotal('RFIG20370 example 2, Frank', 46, { ...newcomer, fullTimeUk: 'yes' }, true, 'uk3');

// 90-day tie: each year is looked at on its own.
check('RFIG20570 example 1, Mo', run({ lastYearDays: 50, yearBeforeDays: 50 }).ties, []);
check('RFIG20570 example 2, Finn', run({ lastYearDays: 51, yearBeforeDays: 98 }).ties, ['ninetyDay']);

// The deeming rule. Angharad's three ties are not named by HMRC.
check('RFIG20720 example 1, Angharad', pick(run({ midnights: 35, otherDays: 57, family: 'yes', accommodation: 'yes', ukWorkDays: 40 }), 'days', 'resident'), { days: 62, resident: true });
check('RFIG20720 example 1, without the rule', run({ midnights: 35, family: 'yes', accommodation: 'yes', ukWorkDays: 40 }).resident, false);
check('RFIG20720 example 2, Benedict', pick(run({ midnights: 85, otherDays: 50, family: 'yes', accommodation: 'yes', lastYearDays: 80, yearBeforeDays: 70 }), 'days', 'resident'), { days: 85, resident: false });
check('RFIG20720 example 3, Desmond', pick(run({ midnights: 44, otherDays: 50, country: 'yes', family: 'yes', accommodation: 'yes' }), 'days', 'resident'), { days: 64, resident: true });

// Exceptional circumstances: no more than 60 days can be left out.
check('RFIG22240 example 1, Anna', run({ ...newcomer, midnights: 202, exceptional: 151 }).days, 142);
check('RFIG22240 example 2(a), Henrik', run({ midnights: 71, exceptional: 3 }).days, 68);
check('RFIG22240 example 3, Claude', run({ ...newcomer, midnights: 220, exceptional: 68 }).days, 160);

// Ties.
check('RFIG22320 George and Mary, one tie', run({ ...newcomer, midnights: 140, accommodation: 'yes' }).resident, false);
check('RFIG22320 George and Mary, if both ties counted', run({ ...newcomer, midnights: 140, accommodation: 'yes', family: 'yes' }).resident, true);
check('RFIG22330 example 1, Jurgen', pick(run({ ...newcomer, midnights: 125, ukWorkDays: 104 }), 'ties', 'resident'), { ties: ['work'], resident: false });
check('RFIG22330 example 1, Jurgen with a second tie', run({ ...newcomer, midnights: 125, ukWorkDays: 104, family: 'yes' }).resident, true);
check('RFIG22330 example 2, Pierre', pick(run({ midnights: 75, ukWorkDays: 41, accommodation: 'yes' }), 'ties', 'resident'), { ties: ['accommodation', 'work'], resident: false });
check('RFIG22330 example 2, Pierre with a third tie', run({ midnights: 75, ukWorkDays: 41, accommodation: 'yes', family: 'yes' }).resident, true);

// ---- Boundary days, RDR3 sections 2 to 4 ----
const tieSets = {
  recent: [{}, { family: 'yes' }, { family: 'yes', accommodation: 'yes' }, { family: 'yes', accommodation: 'yes', country: 'yes' },
    { family: 'yes', accommodation: 'yes', country: 'yes', lastYearDays: 91 }, { family: 'yes', accommodation: 'yes', country: 'yes', lastYearDays: 91, ukWorkDays: 40 }],
  notRecent: [{}, { family: 'yes' }, { family: 'yes', accommodation: 'yes' }, { family: 'yes', accommodation: 'yes', lastYearDays: 91 },
    { family: 'yes', accommodation: 'yes', lastYearDays: 91, ukWorkDays: 40 }],
};
// The tables again, typed out row by row from RDR3 so they are not read from the code under test.
const needed = (recent, days) => {
  if (days >= 183) return 0;
  if (recent) return days <= 15 ? Infinity : days <= 45 ? 4 : days <= 90 ? 3 : days <= 120 ? 2 : 1;
  return days <= 45 ? Infinity : days <= 90 ? 4 : days <= 120 ? 3 : 2;
};
for (const [group, sets] of Object.entries(tieSets)) {
  sets.forEach((set, count) => {
    for (let midnights = 0; midnights <= 366; midnights += 1) {
      const result = run({ ...set, recentResident: group === 'recent' ? 'yes' : 'no', midnights });
      check(`${group}, ${count} ties, ${midnights} days`, pick(result, 'resident'), { resident: count >= needed(group === 'recent', midnights) });
      check('number of ties', result.ties.length, count);
    }
  });
}
check('country tie ignored without recent residence', run({ ...newcomer, midnights: 100, country: 'yes' }).ties, []);

const abroad = { fullTimeAbroad: 'yes', family: 'yes', accommodation: 'yes', lastYearDays: 300 };
check('full-time abroad, 90 days and 30 workdays', run({ ...abroad, midnights: 90, ukWorkDays: 30 }).rule, 'overseas3');
check('full-time abroad, 91 days', run({ ...abroad, midnights: 91, ukWorkDays: 30 }).rule, 'ties');
check('full-time abroad, 31 workdays', run({ ...abroad, midnights: 90, ukWorkDays: 31 }).rule, 'ties');
check('full-time abroad, deemed days left out of the 91', pick(run({ ...abroad, midnights: 80, otherDays: 60 }), 'days', 'resident', 'rule'), { days: 110, resident: false, rule: 'overseas3' });
check('full-time abroad comes before the UK home test', run({ ...abroad, midnights: 60, ukHome: 'yes', overseasHome: 'no' }).resident, false);
check('fewer than 16 days comes before the UK home test', run({ midnights: 15, ukHome: 'yes', overseasHome: 'no' }).resident, false);
check('work tie, 39 days', run({ ukWorkDays: 39 }).ties, []);
check('work tie, 40 days', run({ ukWorkDays: 40 }).ties, ['work']);
check('90-day tie, 90 days', run({ lastYearDays: 90, yearBeforeDays: 90 }).ties, []);
const threeTies = { family: 'yes', accommodation: 'yes', country: 'yes' };
check('deeming, 30 other days', run({ ...threeTies, midnights: 45, otherDays: 30 }).resident, false);
check('deeming, 31 other days', run({ ...threeTies, midnights: 45, otherDays: 31 }).resident, true);
check('no deeming without recent residence', run({ ...newcomer, family: 'yes', accommodation: 'yes', ukWorkDays: 40, midnights: 90, otherDays: 60 }).days, 90);
check('exceptional days, 60 of 61 left out', run({ midnights: 100, exceptional: 61 }).days, 40);

// Meeting an automatic overseas test defeats every automatic UK test (Schedule 45, paragraph 5(b)), and deemed days do
// not count towards its 91-day limit (paragraph 14(2)(b)). 80 nights and 133 other days are 183 counted days.
check('full-time abroad beats 183 days reached only by deeming', pick(run({ ...abroad, midnights: 80, otherDays: 133 }), 'days', 'resident', 'rule'), { days: 183, resident: false, rule: 'overseas3' });
check('the same days without full-time work abroad', pick(run({ ...abroad, fullTimeAbroad: 'no', midnights: 80, otherDays: 133 }), 'days', 'resident', 'rule'), { days: 183, resident: true, rule: 'uk1' });

// The 90-day tie in an earlier year can be reached by deemed days (paragraphs 23 and 37), which the form cannot count.
const near = { ...none, midnights: 100, family: 'yes', lastYearDays: 80 };
check('no day visits in earlier years', residence(near).status, 'not-resident');
check('many day visits in earlier years leave it open', pick(residence({ ...near, earlierDayVisits: 'yes' }), 'status', 'unsure'), { status: 'depends', unsure: ['earlierDayVisits'] });
check('day visits do not matter once nights pass 90', residence({ ...near, lastYearDays: 91, earlierDayVisits: 'yes' }).status, 'resident');
// Paragraph 23(5): a 90-day tie reached that way is not one of the 3 ties that switch on the deeming rule.
check('no deeming from a deemed 90-day tie', run({ midnights: 40, otherDays: 60, family: 'yes', accommodation: 'yes', earlierDayVisits: 'yes' }).days, 40);

// ---- Answers that cannot all be true get no result ----
const conflict = (changes) => conflicts({ ...none, ...changes }).map(({ name }) => name);
check('no conflict', conflict({ midnights: 100, otherDays: 20, ukWorkDays: 40, ukHome: 'yes', accommodation: 'yes', fullTimeUk: 'yes' }), []);
check('more than a year', conflict({ midnights: 300, otherDays: 67 }), ['otherDays']);
check('30 days in a UK home needs 30 days in the UK', [conflict({ midnights: 20, otherDays: 9, ukHome: 'yes' }), conflict({ midnights: 20, otherDays: 10, ukHome: 'yes' })], [['ukHome'], []]);
check('full-time UK work needs a UK workday', [conflict({ midnights: 100, fullTimeUk: 'yes' }), conflict({ midnights: 100, ukWorkDays: 1, fullTimeUk: 'yes' })], [['fullTimeUk'], []]);
check('a night in UK accommodation needs a UK night', conflict({ otherDays: 100, accommodation: 'yes' }), ['accommodation']);
check('183 nights in an earlier year means recent residence', [conflict({ ...newcomer, lastYearDays: 183 }), conflict({ recentResident: 'unsure', yearBeforeDays: 183 }), conflict({ ...newcomer, lastYearDays: 182 })], [['recentResident'], ['recentResident'], []]);

// ---- 'Not sure' answers ----
check('an unsure answer that cannot matter', residence({ ...none, midnights: 10, family: 'unsure' }), { status: 'not-resident', rule: 'overseas1', detail: null, unsure: [] });
check('an unsure answer that decides it', residence({ ...none, midnights: 100, family: 'yes', accommodation: 'unsure' }), { status: 'depends', rule: null, detail: null, unsure: ['accommodation'] });
check('only the unsure answers that matter are listed', residence({ ...none, midnights: 130, fullTimeUk: 'unsure', fullTimeAbroad: 'unsure' }).unsure, ['fullTimeUk']);

console.log(`PASS: ${checks} checks, including every HMRC worked example with a day or tie result`);
