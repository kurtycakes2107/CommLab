// Module 10: the Specialty lab page
// Recovered from CommsLab v34 (main script lines 36450-36454).
import * as React from 'react';
import { SPEC_PACK } from './ui.js';
import { Lab } from '../labs/lab-hub.js';

export function SpecLab() {
  return React.createElement(Lab, {
    pack: SPEC_PACK
  });
}
