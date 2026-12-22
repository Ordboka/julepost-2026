// Every stop has its own file: what its landmark says, what is hidden there, and the hiding.
import * as oslo from './oslo.js'
import * as trondheim from './trondheim.js'
import * as bergen from './bergen.js'
import * as portland from './portland.js'
import * as seattle from './seattle.js'
import * as gavle from './gavle.js'
import * as madrid from './madrid.js'
import * as lalibela from './lalibela.js'
import * as sanfernando from './sanfernando.js'
import * as sydney from './sydney.js'
import * as santiago from './santiago.js'
import * as oaxaca from './oaxaca.js'
// A landmark also has: dur, how long its show lasts, so the letter waits for it; and still, the
// second shown as a picture when motion is reduced.
export const stations=[oslo,trondheim,bergen,portland,seattle,gavle]
export const landings=[madrid,lalibela,sanfernando,sydney,santiago,oaxaca]
// All secrets of a world, for quest.js: the ones out on the map, then two at every stop.
export const clues=(map,places)=>[...Object.entries(map).map(([id,[said,clue]])=>({at:-1,id,said,clue})),...places.map((p,at)=>({at,...p.secret})),...places.map((p,at)=>({at,...p.landmark}))]
