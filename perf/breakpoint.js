// Murtumispiste: kävijöitä tulee koko ajan enemmän, kunnes jokin pettää.
// Vain paikallisesti: emme etsi kenenkään toisen palvelimen rajoja.
//
//   k6 run perf/breakpoint.js

import { visit } from './lib/visit.js';
import { guard } from './lib/target.js';

const MAX = Number(__ENV.MAX || 3000);
guard(MAX, { localOnly: true });

export const options = {
  scenarios: {
    breakpoint: {
      executor: 'ramping-arrival-rate',
      startRate: 10,
      timeUnit: '1s',
      preAllocatedVUs: 100,
      maxVUs: 3000,
      stages: [{ target: MAX, duration: '3m' }],
    },
  },
  thresholds: {
    // Kun sivun lataus hidastuu yli sekunnin, murtumispiste on löytynyt.
    'http_req_duration{name:page}': [{ threshold: 'p(95)<1000', abortOnFail: true, delayAbortEval: '10s' }],
    http_req_failed: [{ threshold: 'rate<0.01', abortOnFail: true, delayAbortEval: '10s' }],
  },
};

export default function () {
  visit();
}
