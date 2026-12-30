const phys='PhysRSI',fe='FantasyEvo',vs='VERSE-style',ad='Coda-DaVinci (adaptive)';
const groups={
 single:['Single-turn',['funnel','magnet','top','glass','honey','leap','freeze','discus','rod','rocket','splash','static','target','ice','balloon','rice','induction','shower','frisbee','damping']],
 multi:['Multi-turn',['gull','volcano','lake','storm','bridge','campfire','beach','reef','savanna','demolition','alley']],
 checks:['Preview checks',['pin','tiptop','hoop','bowl','sled','topple']],
 diagnosis:['Diagnostics',['arch','tray','flex','umbrella','barrier','lift','parallax','fan','train']],
 failures:['Failure cases',['seesaw','ball']]
};
const labels={ad,fe,vs,v0:'Initial harness',ph:'PhyT2V',mh:'Meta-Harness',wan:'Wan2.2-TI2V-5B',mini:'MiniMax-H3'};
function compare(key,name,title,set,methods){
 const clips=methods.map(m=>[key+'-'+m,labels[m]]);
 clips.push([key,phys]);
 return {name,title,set,source:key,clips,align:set==='WBench'};
}
const physical=(key,name,title)=>compare(key,name,title,'PhyWorldBench',['ad','fe','vs']);
const exam=(key,name,title)=>compare(key,name,title,'Last Exam',['ad','fe','vs']);
const hidden=(key,name,title)=>compare(key,name,title,'StEvo-Bench',['wan','mini','ad']);
const action=(key,name,title)=>compare(key,name,title,'VideoPhy-2',['wan','mini','ad']);
const world=(key,name,title)=>compare(key,name,title,'WBench',['ph','fe','vs']);
const worldWithInitial=(key,name,title)=>compare(key,name,title,'WBench',['v0','fe','vs']);
const check=(key,name,title,set='VideoPhy-2')=>({
  name,title,set,source:key,clips:[[key+'0','Initial preview'],[key+'1','Revised preview'],[key,'Final video · 3D guidance']]
});
const routing=(key,name,title)=>({
  name,title,set:'PhyWorldBench',source:key+'-direct',
  clips:[[key+'-preview','Coda-DaVinci · 3D preview'],[key+'-coda','Coda-DaVinci · 3D guidance'],[key+'-direct','PhysRSI · Direct generation']]
});
const examples={
 funnel:action('funnel','Pouring','Filling a bottle through a funnel'),
 magnet:physical('magnet','Magnetism','A steel ball accelerates toward a magnet'),
 top:physical('top','Spinning top','A spinning top tilts as it slows'),
 glass:physical('glass','Shattering','A glass falls from the edge of a table'),
 honey:hidden('honey','Honey','Honey dripping behind a curtain'),
 leap:physical('leap','Frog jump','A frog leaps from a rock into a pond'),
 freeze:exam('freeze','Freezing','Water expands as it freezes'),
 discus:action('discus','Impact','A discus lands in loose gravel'),
 rocket:hidden('rocket','Liftoff','A rocket keeps climbing while out of view'),
 splash:physical('splash','Splash size','A pebble and a boulder hit the water'),
 static:physical('static','Static charge','A charged balloon picks up scraps of paper'),
 target:action('target','Rupture','A water balloon bursts against a target'),
 ice:exam('ice','Melting','Crushed ice and a solid block'),
 balloon:compare('balloon','Occlusion','A balloon behind a curtain','StEvo-Bench',['ph','mh','ad']),
 rice:physical('rice','Scattering','A handful of rice falls onto a table'),
 induction:exam('induction','Induction','Closed ring (left) and split ring (right)'),
 shower:hidden('shower','Shower','Turning the knob starts the shower'),
 frisbee:action('frisbee','Wobble','A flying disc wobbles to a stop'),
 damping:exam('damping','Damping','Solid and slotted plates swing past magnets'),
 savanna:world('savanna','Savanna','Following an elephant around a waterhole'),
 storm:world('storm','Umbrella','Opening an umbrella in the rain'),
 volcano:worldWithInitial('volcano','Eruption','A geologist watches a volcano erupt'),
 lake:worldWithInitial('lake','Rowing','Rowing past an island at sunrise'),
 alley:worldWithInitial('alley','Alley cat','Following a cat along a brick wall'),
 bridge:worldWithInitial('bridge','Ink bridge','Retracing a samurai’s path across a bridge'),
 campfire:worldWithInitial('campfire','Campfire','Building a fire from logs and kindling'),
 reef:worldWithInitial('reef','Diving','Switching viewpoints on a coral reef'),
 demolition:worldWithInitial('demolition','Demolition','A building collapses in a cloud of dust'),
 tiptop:{name:'Contact',title:'Keeping a wobbling top on the floor',set:'VideoPhy-2',source:'tiptop',
    clips:[['tiptop0','Initial preview'],['tiptop1','First revision'],['tiptop2','Second revision'],['tiptop','Final video · 3D guidance']]},
 hoop:check('hoop','Framing','Keeping the ball and hoop in frame','PhyWorldBench'),
 sled:check('sled','Bobsled','Keeping a bobsled in view as it accelerates'),
 topple:check('topple','Toppling','A pin tips over on impact'),
 tray:{name:'Support',title:'A hand lifts a tray of mugs',set:'VideoPhy-2',source:'tray-direct',
    clips:[['tray-preview','3D preview'],['tray-forced','Forced 3D guidance'],['tray-direct','PhysRSI · Direct generation']]},
 barrier:{name:'Impact',title:'Guiding a car into a barrier',set:'PhyWorldBench',source:'barrier-decay',
    clips:[['barrier-plan','Text plan only'],['barrier-static','Static 3D guidance'],['barrier-decay','Decaying 3D guidance']]},
 flex:routing('flex','Bending','A wooden board bends under impact'),
 fan:routing('fan','Rotation','A ceiling fan slows to a stop'),
 parallax:{name:'Parallax',title:'Tracking the shoreline behind the elephant',set:'WBench',source:'savanna',
    clips:[['parallax-v11','3D throughout · v11s'],['parallax-v13','Viewpoint split · v13'],['savanna','Persistent parallax · v16']]},
 gull:{name:'Reflection',title:'A gull and its reflection',set:'WBench',source:'gull-physrsi',align:true,
    clips:[['gull-phyt2v','PhyT2V'],['gull-fantasyevo',fe],['gull-verse',vs],['gull-physrsi',phys]]},
 rod:{name:'Compression',title:'A steel rod under compression',set:'PhyWorldBench',source:'rod-physrsi',
    clips:[['rod-coda',ad],['rod-fantasyevo',fe],['rod-verse',vs],['rod-physrsi',phys]]},
 beach:{name:'Return view',title:'Back to the yellow surfboard',set:'WBench',source:'beach',align:true,
    clips:[['beach-mh','Meta-Harness'],['beach-fe',fe],['beach-vs',vs],['beach',phys]]},
 umbrella:{name:'Timing',title:'Umbrella timing across solver versions',set:'WBench',source:'storm',
    clips:[['storm-early','Earlier solver · v15'],['storm','Later solver · v16']]},
 pin:{name:'Repair',title:'Repairing a missed collision',set:'PhyWorldBench',source:'pin',
    clips:[['pin0','Initial preview'],['pin1','Revised preview'],['pin','Final video · 3D guidance']]},
 bowl:{name:'Bypass',title:'A wooden bowl tips over',set:'VideoPhy-2',source:'bowl',
    clips:[['bowl0','Initial preview'],['bowl1','First revision'],['bowl2','Second revision'],['bowl','Final video · direct']]},
 arch:{name:'Reversal',title:'Reversing through an underwater arch',set:'WBench',source:'replay5',
    clips:[['replay39','39 frames of history'],['replay5','5 frames of history']]},
 lift:{name:'Camera jump',title:'Moving away from an elevator',set:'WBench',source:'lift-v83',
    clips:[['lift-v60','Earlier solver · v60'],['lift-v83','Later solver · v83']]},
 train:{name:'Guidance',title:'Moving sideways on a subway platform',set:'WBench',source:'train-ffn',
    clips:[['train-full','Full guidance'],['train-both','Decay both layers'],['train-ffn','Decay feed-forward only']]},
 seesaw:compare('seesaw','Balance','The seesaw stays tilted','StEvo-Bench',['ph','mh','ad']),
 ball:physical('ball','Ball motion','A ball moves against the impact')
};
