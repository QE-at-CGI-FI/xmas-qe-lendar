// Keskiyön piikki: luukku aukeaa kaikille klo 00:00 Suomen aikaa.
//
// Kävijöitä tulee tasaisesti vähän, sitten kello lyö ja tulijoita on
// kerralla PEAK sekunnissa, ja ruuhka hiipuu. Avoin malli (arrival rate):
// kävijät tulevat, vaikka palvelin hidastuisi, kuten oikeassakin elämässä.
//
//   PEAK=300 k6 run perf/midnight.js
//   BASE_URL=https://qe-at-cgi-fi.github.io/xmas-qe-lendar/ PEAK=20 k6 run perf/midnight.js

import { visit } from './lib/visit.js';
import { guard } from './lib/target.js';

const PEAK = Number(__ENV.PEAK || 100);
const QUIET = Math.max(1, Math.round(PEAK / 20));
guard(PEAK);

export const options = {
  scenarios: {
    midnight: {
      executor: 'ramping-arrival-rate',
      startRate: QUIET,
      timeUnit: '1s',
      preAllocatedVUs: Math.max(10, PEAK),
      maxVUs: Math.max(50, PEAK * 10),
      stages: [
        { target: QUIET, duration: '20s' }, // 23:59:40, hiljaista
        { target: PEAK, duration: '2s' },   // kello lyö
        { target: PEAK, duration: '15s' },  // kaikki avaavat luukun
        { target: QUIET, duration: '20s' }, // ruuhka hiipuu
        { target: QUIET, duration: '10s' },
      ],
    },
  },
  thresholds: {
    checks: ['rate>0.99'],
    'http_req_duration{name:page}': ['p(95)<1000'],
    dropped_iterations: ['count==0'],
  },
};

export default function () {
  visit();
}
