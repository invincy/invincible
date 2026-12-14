// Fractional cues within the measured recordings, shared by playback and export.
const lines=[
 ['Hot sand|Air warms and expands|Lower density|Warm air rises',
 'What is air pressure?|Weight of the air above|Air spreads out|Lower pressure over land',
 'Same sunlight|Heat stays near the surface|Water needs more energy|Waves mix the water|The sea warms slowly',
 'Compare surface pressure|Higher over the sea|Wind moves inland|Sea breeze',
 'Why does air return?|The warm column expands|Compare at the same height|Higher over land|Offshore flow',
 'Over the sea|Air leaves at the surface|Air sinks to replace it|The full loop|Back to the beach'],
 ['What bends the wind?|Moving air|Rotation off','Earth rotates|Northern Hemisphere|Right of travel|North → east','Heading south|West is now on your right','Southern Hemisphere|Left of travel','At the equator|No horizontal deflection','Compare the paths|Speed and latitude'],
 ['Equatorial heating|Rising air|Equatorial low','Poleward aloft|Sinking near 30°|Trade winds|Hadley cell','Three cells per hemisphere|30° high · 60° low · polar high|Ferrel cell','Trade winds|Westerlies|Polar easterlies|Named by origin'],
 ['Earth’s tilt|Seasonal heating','Trade winds meet|ITCZ|A shifting zone','Summer in South Asia|Moisture moves inland'],
 ['Summer heating|Monsoon trough|Mascarene high','Southeast trades|Across the equator|Southwest winds','Two moisture routes|Bay of Bengal|Lift and convergence'],
 ['Somali jet|1–1.5 km above sea level|Moisture transport','Westerly jet|Winter · south of the Himalayas|Summer · farther north','Tropical easterly jet|East to west|Tibetan high|Upper and lower winds'],
 ['Rising air cools|Condensation|Windward rain|Rain shadow','Active monsoon|Bay depressions|Trough shifts north|Break over central India','Withdrawal|Northeast winds|Rain on the southeast coast'],
 ['Across the Pacific|El Niño|La Niña|Changing odds','Indian Ocean Dipole|Positive phase|Monsoon influence','Uneven heating|Earth’s rotation|Seasonal winds|Ocean moisture|Terrain and jets|Indian Monsoon']
];
// Cue starts within each coastal passage, as a fraction of its duration.
const coastCues=[
 [0,.24,.51,.80], [0,.22,.38,.68], [0,.22,.42,.57,.88],
 [0,.25,.54,.83], [0,.18,.46,.62,.82], [0,.11,.36,.59,.89]
];
export function direct(s,i,timeline,time){
 const k=s.stage??s.phase,b=timeline.beats[k],u=Math.max(0,Math.min(.99999,(time-b.startSeconds)/b.durationSeconds));
 const words=lines[i][k].split('|'),n=i===0?coastCues[k].findLastIndex(start=>u>=start):Math.floor(u*words.length);
 s.focus=words[n];s.fade=Math.min(1,(u-(i===0?coastCues[k][n]:n/words.length))*b.durationSeconds*2.8);
 s.part=n;s.fraction=u;
 if(i===2&&k===0)s.latitude=0;
 if(i===2&&k===2){s.toggle=n===1;s.latitude=60;}
 if(i===4&&k===0)s.toggle=true;
 if(i===5&&k===1)s.month=n<2?1:7;
 if(i===6)s.toggle=k===2||(k===1&&n>=2);
 if(i===7&&k===0)s.factor=n===2?-1:1;
 return s;
}
