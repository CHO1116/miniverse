import { startPlace } from '../js/place-runtime.js';
import place from './place.js';
import { buildSchool } from './world.js';
import { schoolAmbient } from './ambient.js';

startPlace({ place, buildWorld: buildSchool, ambient: schoolAmbient });
