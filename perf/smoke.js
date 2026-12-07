// Savutesti: yksi kävijä kerrallaan puolen minuutin ajan.
// Toimiiko kaikki edes yhdelle, ja mikä on vasteaika ilman ruuhkaa?
//
//   k6 run perf/smoke.js
//   BASE_URL=https://qe-at-cgi-fi.github.io/xmas-qe-lendar/ k6 run perf/smoke.js

import { sleep } from 'k6';
import { visit } from './lib/visit.js';
import { guard } from './lib/target.js';

guard(1);

export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    checks: ['rate==1'],
    'http_req_duration{name:page}': ['p(95)<1000'],
  },
};

export default function () {
  visit();
  sleep(1);
}
