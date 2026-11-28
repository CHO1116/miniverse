import { startPlace } from '../js/place-runtime.js';
import place from './place.js';
import { buildSchool } from './world.js';
import { buildTown } from './town.js';
import { schoolAmbient } from './ambient.js';

/** 학교와 교문 밖 동네는 한 장면으로 이어져 있다 */
function buildWorld(ctx) {
  const school = buildSchool(ctx);
  const town = buildTown(ctx);
  return {
    ball: school.ball,
    update(dt, t, c) { school.update(dt, t, c); town.update(dt, t, c); },
  };
}

startPlace({ place, buildWorld, ambient: schoolAmbient });
