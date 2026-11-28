// Loads the saved weak-spots state once every content table has been built
// Recovered from CommsLab v34 (main script lines 40783-40783).
import { rvLoad } from './review-store.js';
import '../bench/bench-data.js'; // load order: bench/bench-data.js must be evaluated first
import '../practice/practice-ui.js'; // load order: practice/practice-ui.js must be evaluated first
import '../reference/formula-data.js'; // load order: reference/formula-data.js must be evaluated first
import '../core/helpers.js'; // load order: core/helpers.js must be evaluated first

rvLoad();
