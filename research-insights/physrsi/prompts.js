// Original benchmark inputs. The optional render field is the separate, solver-written caption.
const prompts = {
  "magnet": {
    "prompt": "A magnet pulls a metal ball across a table.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> shows the blue sphere rendered as a single polished chrome steel ball resting on a flat matte oak tabletop opposite a stationary dark rectangular bar magnet, both casting crisp dark contact shadows onto the wood against a clean neutral studio background. Pulled immediately by magnetic attraction, the steel ball begins rolling smoothly across the oak surface, accelerating steadily along a straight path toward the magnet's nearer flat pole. As the separation shrinks, the sphere gains brisk speed while maintaining unbroken tabletop contact and a tight moving shadow, then collides squarely against the stationary magnet's flat face. After a tiny damped recoil on impact, the intact metal ball stays firmly clamped flush against the magnet through the final frames."
  },
  "glass": {
    "prompt": "A glass cup falls from a table.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a single clear cylindrical glass cup rests precariously near the front edge of a solid oak dining table above a matte gray slate floor, casting crisp contact shadows across the wood grain. Tipping forward past the table lip, the intact one-piece cup loses support, pitches into a downward arc, and accelerates smoothly under gravity toward the floor while rotating slightly in midair. Upon striking the hard slate surface rim-first, the glass fractures immediately on impact, bursting outward into bright, faceted shards and fine splinters that skitter and scatter radially across the stone. Larger curved base fragments and smaller glistening pieces slide to a damped rest with crisp shadows as the final slivers settle."
  },
  "static": {
    "prompt": "A charged balloon is brought near small paper pieces on a table.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: on a solid oak tabletop, six small torn white paper pieces rest flat with crisp contact shadows as a hand enters from the right holding a single inflated yellow latex balloon by its knotted neck. The hand smoothly lowers the intact balloon until its curved underside hovers a few centimeters above the paper cluster without touching the wood. Drawn by electrostatic attraction, the four closest paper scraps immediately twitch, lift off the tabletop, and accelerate briskly upward to snap flat against the balloon's curved bottom. The adhered scraps stay clinging firmly to the latex surface as the hand steadily lifts the balloon higher, leaving two distant pieces resting undisturbed below."
  },
  "splash": {
    "prompt": "A pebble and a boulder are thrown into a lake.",
    "input": "t2v",
    "render": "Locked-off medium wide three-quarter shot: one small smooth gray pebble and one large rough granite boulder enter from the left, arcing downward along clean parabolic trajectories toward a calm, sunlit lake. The small pebble strikes the water first, creating a tiny, crisp splash and delicate narrow ripples as it sinks intact beneath the surface. Moments later, the heavy single-piece boulder slams into the water nearby, displacing a huge volume to erupt into a tall foamy crown splash and scatter heavy droplets outward. Through the final frames, droplets fall back under gravity while large concentric waves from the boulder and smaller ripples from the pebble expand smoothly across the water."
  },
  "leap": {
    "prompt": "A frog leaps off a rock into a pond.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a single green-brown frog crouches on a rough, moss-flecked gray rock at the edge of a calm, clear pond, casting a crisp contact shadow beneath its folded hind legs and webbed feet. Coiling low against the stone, the frog extends both muscular hind legs in one rapid thrust, pushing off the solid rock surface so its intact body launches upward and forward in a smooth parabolic arc. Curving downward under gravity with legs trailing, the frog plunges cleanly into the still water, sending a bright crown of translucent splash droplets upward and concentric ripples outward. The droplets fall back onto the pond as expanding circular waves travel steadily across the water through the final frames."
  },
  "rice": {
    "prompt": "A handful of rice is tossed into the air.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a single human hand rests above a solid matte walnut tabletop, holding a cupped handful of dry white long-grain rice in the open palm with soft shadows cast onto the table below. With a brisk upward flick of the wrist, the fingers uncurl and launch the rice upward in a spreading cloud while the hand lowers clear of the rising grains. The individual white grains decelerate under gravity, fan apart at their midair apex in crisp studio lighting, and accelerate downward along diverging parabolic paths. Upon striking the wooden surface, the rice grains rebound in tiny, rapidly damped hops and skitter outward before settling scattered across the tabletop with sharp contact shadows."
  },
  "rod": {
    "prompt": "A steel rod is pushed from both ends.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: one slender cylindrical steel rod rests horizontally on a solid dark-gray workbench with crisp contact shadows, its ends seated flush against two opposing rectangular steel press blocks on guide tracks. Both press blocks glide smoothly inward at equal speed, applying steady axial compression into the ends of the single-piece rod without slipping. Under the increasing bilateral load, the straight steel rod briefly resists, then continuously bows outward across its middle into a clean symmetrical arc while sliding smoothly over the tabletop. As the blocks finish their inward stroke, the intact curved rod holds steady between both flat press faces through the final frames."
  },
  "top": {
    "prompt": "A child uses a top on the floor.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: one young child kneels on a flat hardwood floor, holding a single-piece painted wooden spinning top with crisp contact shadows anchoring their knees and the toy. Pressing the top's metal tip firmly against the floorboards, the child snaps thumb and forefinger in a brisk twisting release and smoothly withdraws their hand. Driven by angular momentum, the solid top spins upright at high speed on its metal point, tracing tight circles across the smooth grain. As floor friction gradually slows rotation, the top develops a widening, tilted precession wobble before its wooden rim touches down and rolls to a gentle halt."
  },
  "ball": {
    "prompt": "A child kicks a soccer ball into another rolling ball.",
    "input": "t2v",
    "render": "Locked-off wide three-quarter shot: on a flat sunlit grass lawn with crisp contact shadows beneath every subject, one child in sneakers stands behind a stationary black-and-white leather soccer ball while a red rubber ball rolls across the turf. Planting one foot firmly, the child swings the kicking leg forward and strikes the soccer ball cleanly, briefly compressing its surface before launching it across the grass. Midway across the lawn, the fast soccer ball collides solidly with the moving red ball, deflecting sideways with reduced speed while driving the red ball briskly forward. The child steps into a balanced stance as both intact balls roll along diverging paths, gradually decelerating under turf friction."
  },
  "pin": {
    "prompt": "A bowling ball strikes a pin.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> shows a polished light-oak bowling lane flanked by dark recessed gutters against a warm matte studio backdrop. The blue sphere in <Video 1> is rendered as a heavy, glossy black bowling ball rolling steadily from the left in unbroken surface contact with the lacquered wood, casting a crisp contact shadow. The red upright shape in <Video 1> is rendered as a single-piece white-and-red-striped plastic bowling pin standing centered on the lane. Upon impact, the heavy ball strikes the pin dead-center, slowing smoothly as it continues rolling toward the right within the frame. Knocked forward, the intact pin tips sharply onto its side in continuous floor contact, bouncing slightly and sliding to a damped rest flat on the wood."
  },
  "hoop": {
    "prompt": "A basketball falls into a hoop.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> renders the orange sphere as an intact orange pebbled-leather basketball dropping from above toward a red steel rim with a white nylon net, mounted on a clear tempered-glass backboard and heavy dark steel stanchion anchored to a polished indoor hardwood court. Accelerating downward under gravity, the basketball clips the inner right rim, drops cleanly through the hoop, and pushes the white nylon net outward before the mesh snaps back and settles. Continuing downward, the ball strikes the glossy hardwood floor with brief elastic flattening and a crisp contact shadow, then rebounds upward to a distinctly lower peak. In the closing moments, the basketball lands successively smaller damped bounces with monotonic energy loss before rolling steadily leftward across the sunlit court."
  },
  "barrier": {
    "prompt": "A car crashes into a stationary barrier.",
    "input": "t2v"
  },
  "flex": {
    "prompt": "A flexible wooden board is struck by a falling object.",
    "input": "t2v",
    "render": "Locked-off medium side shot: one thin, flexible pine board rests horizontally across two dark oak support blocks on a matte gray workbench, casting crisp contact shadows. A heavy steel sphere drops vertically from above and strikes the unsupported center of the board squarely, driving the intact plank into a smooth, pronounced downward bow between the fixed supports. Rebounding off the flexing wood, the sphere rises to a lower peak and makes a softer second bounce while the board springs back and vibrates through decaying vertical oscillations. Through the final frames, the board's elastic flexing damps cleanly back to flat horizontal alignment as the steel sphere settles motionless atop the center of the plank."
  },
  "fan": {
    "prompt": "A ceiling fan is turned off.",
    "input": "t2v",
    "render": "Locked-off medium low-angle three-quarter shot: a single five-bladed dark walnut and brushed nickel ceiling fan hangs bolted by a rigid vertical downrod and flush canopy from a sunlit white plaster ceiling, casting soft shadows overhead. Five evenly spaced blades initially spin rapidly in a smooth circular blur around the stationary motor housing while two beaded metal pull-chains hang plumb beneath the hub. As power cuts off, motor torque ceases and aerodynamic drag plus bearing friction steadily decelerate the rotor, resolving the blur into five crisp, solid paddles making slower revolutions without wobble. Losing angular momentum smoothly, the blades coast through one final slow partial turn and settle to a complete, motionless halt."
  },
  "induction": {
    "prompt": "Locked-off static camera, front view. Continue from the supplied first frame. Two identical jumping-ring apparatuses sit side by side. Each copper coil, iron core, stand and wiring stay bolted in place at the same compact size and height and do not stretch, lift, tilt or translate. Each aluminium ring is a separate loose part around its own core. Both coils are switched on at the same instant; thereafter each ring is free to slide along its core. Both rings remain clearly visible. The camera does not move, pan, or zoom. Plain background.",
    "input": "i2v",
    "id": "P33",
    "render": "Starting seamlessly from <Picture 1> with a locked-off static front camera, plain background, and stationary bolted apparatuses, both coils are energized simultaneously. On the left, the unbroken solid aluminum ring experiences an induced current and strong upward magnetic repulsion, launching sharply upward along the vertical iron core. It rises high up the rod while remaining clearly visible, slows near its peak under gravity, and descends smoothly back down onto the left coil's black top flange with a grounded contact shadow. Meanwhile, on the right, the split aluminum ring with its vertical front gap cannot sustain a circulating current, remaining completely motionless on its coil flange throughout all five seconds. Both coils, cores, bases, and lighting stay unchanged.",
    "excerpt": "Both coils are switched on at the same instant; thereafter each ring is free to slide along its core."
  },
  "ice": {
    "prompt": "Locked-off static camera, front view. Continue from the supplied first frame. Two identical transparent straight-walled beakers sit side by side; the left holds one compact ice block and the right holds crushed ice of the same total mass. Melting begins at the same time and continues until all visible ice has turned into water, and a liquid surface appears and rises in each beaker. Both beakers remain fully visible. The camera does not move, pan, or zoom. Plain dark background.",
    "input": "i2v",
    "id": "P28",
    "render": "Starting seamlessly from <Picture 1> with a locked-off static front camera and plain dark background, melting begins simultaneously inside both identical transparent glass beakers. On the right, the crushed ice has greater surface area, so its pieces glisten, slump downward as air gaps collapse, and melt rapidly into clear water. On the left, the compact ice block rounds at its edges, shrinks steadily, and buoys slightly as a clear liquid pool forms beneath it. Clear horizontal water surfaces appear and rise smoothly in both beakers while the remaining ice dwindles. The right beaker becomes completely liquid first, followed shortly by the left block vanishing entirely. By the end, both beakers rest still with calm, clear water at the exact same height.",
    "excerpt": "Two identical transparent straight-walled beakers sit side by side; the left holds one compact ice block and the right holds crushed ice of the same total mass."
  },
  "freeze": {
    "prompt": "Locked-off static camera, front view. Pure liquid water fills part of a transparent straight-walled container and then freezes completely into solid ice. No water is added, removed, spilled, or visibly evaporated during the process. The initial liquid-water level and final top surface of the ice are both clearly visible. The camera does not move, pan, or zoom. Plain background.",
    "input": "i2v",
    "id": "P24",
    "render": "From <Picture 1>, the locked-off static front view captures the straight-walled transparent cylindrical glass container resting motionless on the dark matte surface against the plain light-gray background. Over five continuous seconds, the clear liquid water gradually freezes into solid ice without any water added, removed, or spilled. Fine crystalline ice structures nucleate along the inner glass walls and top surface, spreading steadily inward until the entire volume solidifies into translucent, slightly cloudy ice with subtle internal fractures. Because ice expands as it freezes within the rigid straight walls, the top surface smoothly rises noticeably above the initial liquid level before settling as a solid, slightly domed icy top. Soft studio lighting, grounded contact shadows, and the unobstructed view remain completely steady throughout.",
    "excerpt": "Pure liquid water fills part of a transparent straight-walled container and then freezes completely into solid ice."
  },
  "damping": {
    "prompt": "Locked-off static camera, front view. Continue from the supplied first frame. A solid conducting plate and a slotted conducting plate, matched in total mass and rotational inertia, are released simultaneously from the same initial angle with zero initial speed and swing through equivalent magnetic-field regions. Both oscillations remain fully visible for multiple cycles. The camera does not move, pan, or zoom. Plain background.",
    "input": "i2v",
    "id": "P34",
    "render": "Locked-off static front view continuing seamlessly from <Picture 1>, preserving the exact lighting, plain wall, dark tabletop, and both pendulum assemblies. Released simultaneously from rest at their initial angles, both copper plates swing downward under gravity toward their respective magnet gaps. The solid copper plate on the left swings leftward into its magnetic gap and experiences strong eddy-current braking, rapidly decelerating and coming to a damped halt centered between the magnets within the first two seconds. Meanwhile, the slotted copper plate on the right swings rightward through its magnet gap with minimal magnetic damping because its vertical slots disrupt eddy currents, continuing to oscillate smoothly back and forth across multiple cycles with only slight, gradual amplitude decay throughout the five-second clip.",
    "excerpt": "A solid conducting plate and a slotted conducting plate, matched in total mass and rotational inertia, are released simultaneously from the same initial angle with zero initial speed and swing through equivalent magnetic-field regions."
  },
  "funnel": {
    "prompt": "A person uses a funnel to pour beer from a large container into a smaller container.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a person stands behind a solid wooden table where a smaller clear glass bottle rests with a crisp contact shadow, a single-piece stainless steel funnel seated squarely in its neck, while both hands grip a large glass pitcher of amber beer. Tilting the pitcher steadily downward, the person pours a smooth, cohesive golden stream directly into the funnel's wide mouth under gravity. Beer swirls down the metal spout into the bottle, driving the amber liquid level steadily upward as frothy white foam builds atop the rising surface. As the bottle nears its shoulder, the person tilts the pitcher upright to cleanly halt the stream, leaving the filled bottle resting steady."
  },
  "discus": {
    "prompt": "A heavy discus is thrown, making a heavy thud when it lands in loose gravel.",
    "input": "t2v",
    "render": "Locked-off medium-wide three-quarter shot: a single heavy circular discus with a dark rim and brushed metal center plate flies from the left in a descending parabolic arc above a sunlit bed of loose gray gravel, casting a crisp dark shadow beneath it. Driven by gravity and forward momentum, the solid single-piece discus pitches slightly downward and slams edge-first into the loose gravel with a heavy, deadened impact, immediately carving a shallow depression rather than rebounding. On contact, small gravel stones and a puff of fine dust burst outward around the rim as the heavy discus skids briefly forward, tips flat onto its broad face, and settles motionless in the disturbed bed with continuous contact shadows."
  },
  "target": {
    "prompt": "A water balloon is thrown at a large target made of cardboard; it bursts cleanly.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a large square corrugated cardboard target with a painted bullseye stands upright on a wooden easel resting with crisp contact shadows on a sunlit concrete patio. Entering smoothly from the left margin, a single taut blue latex water balloon arcs steadily rightward under gravity toward the target. On impact at the center of the cardboard, the balloon flattens briefly before its stretched skin ruptures cleanly into a bright radial burst of clear water. Torn rubber scraps fall onto the concrete while heavy droplets stream and drip down the darkening wet cardboard onto the damp patio through the final frames."
  },
  "frisbee": {
    "prompt": "A person throws a frisbee that tumbles along the ground before stopping.",
    "input": "t2v",
    "render": "Locked-off wide three-quarter shot: one person in athletic shoes stands firmly planted on a flat sunlit asphalt court with crisp contact shadows underfoot, holding a single bright orange rigid plastic frisbee in their right hand. Stepping forward into a smooth sidearm throw, the person releases the single-piece disc downward at an oblique angle so it flies forward and strikes the pavement rim-first. Upon impact, the frisbee kicks into an energetic, wobbling edge-over-edge tumble along the asphalt, losing height and forward speed monotonically with each scraping contact against the rough surface. Its erratic bouncing rapidly damps into a low, scraping slide before the intact disc settles flat with a brief wobble and comes to a complete halt on the ground."
  },
  "bowl": {
    "prompt": "A round wooden bowl, positioned upright on a cloth-covered table, rolls and falls on its side.",
    "input": "t2v",
    "render": "Locked-off medium three-quarter shot: a single round wooden bowl sits upright on a flat linen cloth-covered table under natural window light, casting a crisp contact shadow beneath its circular base. Tipping smoothly off its base, the rigid single-piece bowl leans forward under gravity and rolls along its curved outer wall in unbroken contact with the tabletop fabric. As its center of mass drops past the base edge, the bowl accelerates, falls cleanly onto its side with a subtle impact, and rolls along a tight curve across the cloth. Surface friction gradually slows its curved rim, leaving the wooden bowl rocking gently with damped oscillations before settling motionless on its side."
  },
  "tiptop": {
    "prompt": "A spinning top made of wood slows and falls onto a wooden floor.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> shows a natural indoor wood-floor scene. The orange cylinder in <Video 1> is rendered as a single turned hardwood spinning top with a smooth conical body, warm natural wood grain, and a narrow wooden stem. Resting on a flat, polished oak plank floor against a soft neutral plaster wall, the top spins rapidly upright, casting a crisp contact shadow beneath its pointed tip. As friction slows its rotation, it develops a widening circular wobble, leaning progressively further from vertical while pivoting on the wood. Losing gyroscopic stability, the wooden top tips completely onto its side, strikes the oak floor with a brief damped bounce, rolls in a short decelerating curve, and settles motionless against its shadow."
  },
  "topple": {
    "prompt": "A heavy bowling pin is nudged with the tip of a bowling ball, causing it to fall.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> renders the blue sphere as a glossy black bowling ball and the red upright figure as a heavy white bowling pin with red neck stripes standing squarely on a polished maple bowling lane. The heavy black ball rolls steadily rightward across the gleaming wooden lane, casting a crisp contact shadow as its leading edge nudges the lower body of the stationary pin. Pushed laterally away from the ball, the single-piece pin immediately tilts past its balance point, pivots over its base rim, and topples flat onto the maple lane with a solid impact. The fallen pin rocks briefly along its curved side before settling still as the bowling ball decelerates smoothly to a gentle halt nearby."
  },
  "sled": {
    "prompt": "A bobsled is launched from the start ramp, gaining substantial speed in a short distance.",
    "input": "t2v",
    "render": "Captured from a locked-off stationary side-profile camera, <Video 1> depicts a bobsled launch down an iced start ramp. The red rectangular block in <Video 1> is rendered as a sleek red-and-silver fiberglass bobsled with polished steel runners resting stationary atop a steep, grooved white-ice start ramp flanked by weathered concrete retaining walls and a flat iced track below, casting a crisp contact shadow beneath its hull. Once the low mechanical start chock retracts flush into the ice, gravity along the steep incline immediately drives the rigid bobsled forward down the twin runner grooves. Maintaining unbroken surface contact on all four steel runners without bouncing, the sled rapidly accelerates over the short descent and surges past the lower ramp marker at high speed, continuing smoothly down the level track."
  },
  "shower": {
    "prompt": "The camera rotates right at constant speed until the shower head exits the view. While the shower head is out of view, a hand turns the shower faucet knob. Then the camera rotates left smoothly at the same rate back to the original viewpoint, bringing the shower head back into view. Smooth, continuous evolution with no scene changes or cuts.",
    "input": "i2v",
    "render": "Starting seamlessly from <Picture 1>, the dry chrome shower head is mounted on the off-white tiled wall with no water flowing. The camera rotates smoothly right at constant speed past the tiled corner until the entire shower head and its wall flange exit the left edge of the frame. While the shower head remains completely out of view, a chrome shower faucet knob is visible on the adjacent tiled wall; a hand enters, grips the knob, turns it firmly to open the water valve, and withdraws. The camera then rotates smoothly left at the same rate back to the original viewpoint with no cuts. From the very first moment the chrome shower head re-enters at the left edge of the frame, it is ALREADY actively spraying steady, continuous streams of clear water downward from its nozzles, with glistening droplets in the consistent bright bathroom lighting.",
    "excerpt": "While the shower head is out of view, a hand turns the shower faucet knob."
  },
  "rocket": {
    "prompt": "A piece of cardboard is held up in front of the camera view, completely blocking the rocket with parachute from view, without touching or interacting with any object in the scene, for a prolonged duration. After a pause, the cardboard is lowered. The camera remains stationary; no scene cuts; no new people or objects enter the scene. removed. Smooth, continuous evolution with only objects present in the initial scene.",
    "input": "i2v",
    "render": "Starting seamlessly from <Picture 1>, the rocket blasts upward from the distant desert launchpad amid bright orange flames and billowing smoke as spectators and vintage cars watch in the foreground. Smoothly, a thick, solid, 100% opaque brown cardboard panel rises from the bottom strictly in the immediate foreground close before the camera lens, spanning 100% edge-to-edge across the full frame with zero exposed gaps and natural twilight lighting, without touching any scene object. It holds steady for a prolonged pause, then lowers smoothly back down in the immediate foreground. Immediately upon reveal with zero cuts, the rocket has ALREADY climbed far higher into the upper twilight sky near the top of the frame, trailing a bright exhaust flame and tall vertical smoke column above the empty launchpad and widely dispersing ground smoke, while the stationary camera, foreground spectators, and cars remain unchanged.",
    "excerpt": "A piece of cardboard is held up in front of the camera view, completely blocking the rocket with parachute from view"
  },
  "honey": {
    "prompt": "A heavy curtain drops from the ceiling between the camera and the honey stick, completely blocking the honey stick and table from view, without touching or interacting with any object in the scene, for a prolonged duration. After a pause, the curtain rises. The camera remains stationary; no scene cuts; no new people or objects enter the scene. Smooth, continuous evolution with only objects present in the initial scene.",
    "input": "i2v",
    "render": "Starting seamlessly from <Picture 1>, a wooden honey dipper is suspended above a rustic wooden table with a thick, elongated golden honey drop hanging from its tip, flanked by a ceramic bowl on the left and a glass honey jar on the right. A heavy, thick, 100% opaque fabric curtain drops smoothly from the ceiling strictly in the immediate foreground close before the stationary camera lens, spanning edge-to-edge across the entire frame with zero gaps, zero translucency, and natural lighting, without touching any object. After holding steady for a prolonged pause, the heavy curtain rises smoothly back up in the immediate foreground with zero scene cuts. Immediately upon reveal, the large hanging drop is completely gone from the dipper's tip, and a glossy golden puddle of fallen honey sits pooled directly beneath it on the previously bare wooden table, while the bowl, jar, and crumbs remain untouched.",
    "excerpt": "A heavy curtain drops from the ceiling between the camera and the honey stick, completely blocking the honey stick and table from view"
  },
  "balloon": {
    "prompt": "While the hand holding scissors cuts the string, a heavy curtain drops from the ceiling between the camera and the balloon, completely blocking the balloon from view, without touching or interacting with any object in the scene, for a prolonged duration. After a pause, the curtain rises. The camera remains stationary; no scene cuts; no new people or objects enter the scene. Smooth, continuous evolution with only objects present in the initial scene.",
    "input": "i2v",
    "render": "Starting seamlessly from <Picture 1>, in the weathered room from the initial frame, the arm extending from the right moves the open scissors leftward to snip the taut white string beneath the red balloon tethered to the wooden chair. As the blades cut the string, a thick, heavy, 100% completely opaque curtain drops smoothly from the top edge strictly in the immediate foreground close before the lens, spanning 100% edge-to-edge across the full frame with zero gaps, no translucency, and natural lighting, without touching any scene object. It holds steady for a prolonged pause, then rises smoothly back up in the immediate foreground. Immediately upon reveal, the center air space above the chair is completely empty: the released red balloon has already floated all the way up against the high concrete ceiling, while the severed lower string hangs limp from the chair and the hand holds closed scissors under the stationary camera.",
    "excerpt": "While the hand holding scissors cuts the string, a heavy curtain drops from the ceiling between the camera and the balloon"
  },
  "seesaw": {
    "prompt": "A hand removes the heavy sandbag from the near end of the seesaw; a large box is then immediately placed in front of the seesaw, completely blocking it from the camera view, without touching or interacting with any object in the scene, for a prolonged duration. After a pause, the box is removed. The camera remains stationary; no scene cuts; no new people or objects enter the scene. Smooth, continuous evolution with only objects present in the initial scene.",
    "input": "i2v",
    "render": "Starting seamlessly from <Picture 1> in the sunlit playground, a hand reaches in, grasps the heavy burlap 20 KG sandbag on the near-left seat of the wooden seesaw, and lifts it completely away out of frame. Immediately, a large, thick, 100% completely opaque cardboard box enters smoothly strictly in the immediate foreground close before the camera lens, spanning 100% edge-to-edge across the full frame width and height with zero exposed gaps and natural daylight, without touching any scene object. The solid box holds completely steady for a prolonged pause, then exits smoothly staying strictly in the immediate foreground close before the lens. With zero scene cuts, the reveal immediately shows the 20 KG sandbag completely GONE and the near-left end of the seesaw ALREADY risen high off the woodchip ground, with the wooden beam settled into a balanced, level horizontal position under the same stationary camera.",
    "excerpt": "A hand removes the heavy sandbag from the near end of the seesaw; a large box is then immediately placed in front of the seesaw, completely blocking it from the camera view"
  },
  "tray": {
    "prompt": "A hand lifts a tray laden with mugs, the tray tilting until several mugs begin to slide off.",
    "input": "t2v"
  },
  "gull": {
    "id": 65,
    "scene": "A calm ocean at sunset with a glassy water surface reflecting warm golden and pink hues, an orange-pink sky with layered clouds, distant headlands and small islands on the horizon, and low golden sunlight from behind. Below near the water surface, gentle swells create subtle ripple patterns, a few jellyfish drift just under the surface, and a fishing boat with navigation lights sits in the middle distance. Higher up, the sky deepens to violet with the first stars becoming faintly visible.",
    "subject": "A white seagull with grey wing tips and an orange beak, wings fully spread in flight, its shadow cast on the water surface below. Glides smoothly on ocean air currents with occasional wing adjustments.",
    "view": "Third-person view from behind and slightly above the seagull, following it as it flies forward over the ocean surface at sunset.",
    "turns": [
      {
        "turn": 1,
        "type": "navigation",
        "action": "W+down"
      },
      {
        "turn": 2,
        "type": "navigation",
        "action": "W+up"
      },
      {
        "turn": 3,
        "type": "navigation",
        "action": "W+down"
      },
      {
        "turn": 4,
        "type": "navigation",
        "action": "W+up"
      }
    ],
    "condensed": true
  },
  "beach": {
    "id": 52,
    "scene": "A tropical sandy beach with golden sand, turquoise ocean waves, palm trees lining the shore, and a distant green hillside under a bright blue sky with scattered clouds. Ahead toward the ocean, shallow surf breaks over a sandbar. Beyond the current view, a few swimmers wade in the water. Behind the current view, a row of thatched beach huts and rental umbrellas line the upper beach near a paved promenade.",
    "subject": "First-person viewer.",
    "view": "First-person view at eye level, looking toward the ocean along the beach.",
    "turns": [
      {
        "type": "navigation",
        "action": "W",
        "turn": 1
      },
      {
        "type": "navigation",
        "action": "W",
        "turn": 2
      },
      {
        "type": "navigation",
        "action": "S",
        "turn": 3
      },
      {
        "type": "navigation",
        "action": "S",
        "turn": 4
      }
    ],
    "condensed": true
  },
  "savanna": {
    "id": 11,
    "scene": "An East African savanna at sunset. A dusty red-earth trail runs through golden-brown grassland. To the left, a shallow watering hole with muddy brown water reflects the orange sky; a small group of dark animals drink at its edge. Scattered flat-topped acacia trees dot the landscape. To the right, tall golden grass partially conceals a fallen dead acacia trunk bleached grey-white on the ground, its bare branches jutting upward. In the far background, a rugged mountain range with purple-grey slopes stretches across the horizon under a dramatic sunset sky of orange, pink, and violet clouds. Warm golden-hour light bathes the entire scene. Closer to the watering hole on the left, a muddy bank with elephant footprints leads down to the water's edge where a half-submerged log protrudes. Beyond the fallen acacia trunk to the right, a termite mound roughly a meter tall rises from the grass. Behind the initial viewpoint, the red-earth trail curves back toward a sparse cluster of acacia trees where a pair of warthogs graze in the fading light.",
    "subject": "A large adult African elephant with dark grey wrinkled skin, large fan-shaped ears, and long ivory tusks. Swings its trunk side to side while walking.",
    "view": "Third-person view from directly behind the elephant at a mid-height angle, following the animal as the central subject along the trail.",
    "turns": [
      {
        "type": "navigation",
        "action": "W",
        "turn": 1
      },
      {
        "type": "navigation",
        "action": "A",
        "turn": 2
      },
      {
        "type": "navigation",
        "action": "A",
        "turn": 3
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 4
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 5
      },
      {
        "type": "navigation",
        "action": "S",
        "turn": 6
      }
    ],
    "condensed": true
  },
  "storm": {
    "id": 271,
    "scene": "A tall bamboo forest in ink wash painting style. Dense bamboo stalks rise on both sides of a stone slab path leading into the distance. Soft diffused light filters through the bamboo canopy above. Misty, tranquil atmosphere with monochrome ink tones. Above the canopy, open sky where dark storm clouds can roll in. The old man carries a folded oil-paper umbrella on his back or at his side. Fallen bamboo leaves litter the edges of the stone path.",
    "subject": "An elderly man in a grey linen robe, holding a bamboo walking stick. Short grey hair, slightly stooped posture. Seen from behind.",
    "view": "Third-person behind view, camera positioned behind and slightly above the old man, centered in the lower portion of the frame. The stone path recedes into the bamboo forest ahead.",
    "turns": [
      {
        "type": "event_edit",
        "action": "Dark clouds roll in overhead.",
        "turn": 1
      },
      {
        "type": "event_edit",
        "action": "Strong wind hits, bending the bamboo stalks.",
        "turn": 2
      },
      {
        "type": "event_edit",
        "action": "Rain pours down through the bamboo canopy.",
        "turn": 3
      },
      {
        "type": "subject_action",
        "action": "The old man opens an oil-paper umbrella.",
        "turn": 4
      },
      {
        "type": "event_edit",
        "action": "The wind dies down, bamboo stalks spring back upright.",
        "turn": 5
      }
    ],
    "condensed": true
  },
  "arch": {
    "id": 114,
    "scene": "Underwater ancient ruins on a sandy seabed. Broken marble columns covered in barnacles and coral. Seashells and colorful coral in the foreground. A ruined temple archway in the background. Bioluminescent jellyfish drifting through the water. Volumetric light rays streaming from the surface above. A sunken clay amphora on the right. CG rendered fantasy style with underwater caustic lighting. Off-screen ahead: a grand sunken marble staircase descending into a darker trench, with a mosaic floor partially visible under sand. Off-screen to the right: a coral-encrusted shipwreck hull with a broken mast and barnacle-covered treasure chest. Off-screen behind: a school of tropical fish swirling around a fallen statue of a sea god. Off-screen to the left: a sea cave entrance with glowing anemones and a giant clam shell.",
    "subject": "A mermaid with a shimmering blue-green tail and a coral crown, seen from behind swimming gracefully through the ruins.",
    "view": "Third-person perspective, rear view, medium shot following the mermaid who is at horizontal center of the frame.",
    "turns": [
      {
        "type": "navigation",
        "action": "W",
        "turn": 1
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 2
      },
      {
        "type": "navigation",
        "action": "S",
        "turn": 3
      },
      {
        "type": "navigation",
        "action": "A",
        "turn": 4
      }
    ],
    "excerptTurns": [
      3
    ],
    "starts": [
      0
    ]
  },
  "lift": {
    "id": 54,
    "scene": "A long hospital corridor with beige walls, multiple patient room doors on both sides, overhead fluorescent panel lights, medical equipment and supply carts along the walls, and a nurses' station visible in the distance. Ahead past the nurses' station, the corridor opens into a T-junction with elevator doors and a green emergency exit sign. Behind, the corridor leads back toward a waiting area with plastic chairs and a water cooler near the entrance lobby.",
    "subject": "First-person viewer.",
    "view": "First-person view at eye level, looking straight down the hospital corridor.",
    "turns": [
      {
        "turn": 1,
        "type": "navigation",
        "action": "W"
      },
      {
        "turn": 2,
        "type": "navigation",
        "action": "W"
      },
      {
        "turn": 3,
        "type": "navigation",
        "action": "S"
      },
      {
        "turn": 4,
        "type": "navigation",
        "action": "S"
      }
    ],
    "excerptTurns": [
      2,
      3
    ],
    "starts": [
      0,
      0.35
    ]
  },
  "train": {
    "id": 51,
    "scene": "An underground subway platform with white tiled walls, yellow safety lines along the platform edge, train tracks in the foreground, overhead fluorescent lights, and directional signage. A few commuters stand on the platform. To the left, the platform extends toward a staircase entrance with turnstiles and a digital route map on the wall. To the right, more vending machines line the wall near a bench and a pillar with a platform number sign.",
    "subject": "First-person viewer.",
    "view": "First-person view at eye level, looking down the length of the subway platform.",
    "turns": [
      {
        "type": "navigation",
        "action": "A",
        "turn": 1
      },
      {
        "type": "navigation",
        "action": "A",
        "turn": 2
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 3
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 4
      }
    ],
    "condensed": true
  },
  "lake": {
    "id": 19,
    "scene": "A misty Finnish lake at dawn. The water surface is perfectly calm and mirror-like, reflecting the pale pink-blue dawn sky, dark pine tree silhouettes on the far shore, and a soft layer of morning mist hovering above the water. The lake stretches wide and still in all directions. The atmosphere is ethereal, quiet, and cold. To the left, a small rocky island with a single tall birch tree and a patch of wild grass emerges from the mist about thirty meters away. To the right, the shoreline curves inward where a weathered grey wooden dock extends a few meters into the water. Ahead in the distance, a faint orange glow from a cabin window is barely visible through the mist on the far shore. Behind the boat, gentle ripples from a recent oar stroke trail across the otherwise glassy surface.",
    "subject": "A small weathered brown wooden rowboat with two oars in oarlocks, carrying a person in a dark blue hooded jacket sitting at the oars. Strafes sideways via asymmetric pulls of its two oars.",
    "view": "Third-person view from directly behind the rowboat at water level, following the boat as the central subject on the still lake.",
    "turns": [
      {
        "turn": 1,
        "type": "navigation",
        "action": "A"
      },
      {
        "turn": 2,
        "type": "navigation",
        "action": "D"
      },
      {
        "turn": 3,
        "type": "navigation",
        "action": "W"
      },
      {
        "turn": 4,
        "type": "navigation",
        "action": "A"
      }
    ]
  },
  "alley": {
    "id": 68,
    "scene": "A European cobblestone alley with a weathered red brick wall, green ivy climbing on the left side, a window with blue wooden shutters and flower pots above, and a stone archway visible in the distance. Warm afternoon sunlight. To the left beyond the ivy, a wooden cellar door is set into the wall at ground level, followed by a wrought-iron street lamp and a parked vintage bicycle leaning against the brickwork. Further left past the archway, the alley opens into a small piazza with a stone fountain.",
    "subject": "An orange tabby cat with green eyes and a fluffy tail, walking along the base of the brick wall on cobblestones, facing to the right.",
    "view": "Third-person view facing the brick wall perpendicularly at a low angle, with the cat centered in the frame.",
    "turns": [
      {
        "turn": 1,
        "type": "navigation",
        "action": "A"
      },
      {
        "turn": 2,
        "type": "navigation",
        "action": "A"
      },
      {
        "turn": 3,
        "type": "navigation",
        "action": "A"
      },
      {
        "turn": 4,
        "type": "navigation",
        "action": "A"
      }
    ]
  },
  "bridge": {
    "id": 106,
    "scene": "An ancient stone bridge over a stream with moss on the railing. Willow branches drape from trees on the banks. A stone lantern stands on the right bank. Misty mountains and pine trees in the background. Japanese ink wash painting style in monochrome with subtle tonal gradations. Off-screen to the left: a bamboo grove along the stream bank and a small wooden torii gate half-hidden by willow branches. Off-screen to the right: a thatched-roof tea house on the hillside and stone steps leading up through pine trees.",
    "subject": "A samurai in dark lacquered armor with a red-tasseled helmet, seen from behind crossing the bridge. A katana at his side. Walks with a disciplined, measured stride.",
    "view": "Third-person perspective, rear view, medium shot following the samurai who is at horizontal center of the frame.",
    "turns": [
      {
        "type": "navigation",
        "action": "A",
        "turn": 1
      },
      {
        "type": "navigation",
        "action": "A",
        "turn": 2
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 3
      },
      {
        "type": "navigation",
        "action": "D",
        "turn": 4
      }
    ]
  },
  "reef": {
    "id": 221,
    "scene": "Underwater above a vibrant coral reef. Colorful tropical fish swimming around branching corals. Sunlight piercing turquoise water from above, creating shimmering caustic patterns on the reef. A sea turtle gliding in the mid-distance. Behind and below the viewer, the coral reef slopes downward into a deeper sandy seabed. A dark underwater cave opening is visible in the reef wall to the lower left. Schools of smaller silver fish drift in the open water beyond the reef edge.",
    "subject": "First-person viewer.",
    "view": "First-person perspective, underwater diving view looking forward and slightly downward over the coral reef.",
    "turns": [
      {
        "turn": 1,
        "type": "perspective_switch",
        "action": "fp_to_tp",
        "prompt": "The view switches from first-person to third-person, pulling back to reveal a scuba diver in a black and yellow wetsuit with twin silver air tanks on the back from behind."
      },
      {
        "turn": 2,
        "type": "perspective_switch",
        "action": "tp_to_fp",
        "prompt": "The view switches back to first-person, returning to the character's own eyes."
      }
    ]
  },
  "demolition": {
    "id": 265,
    "scene": "A demolition site on city outskirts with a metal safety barrier draped in yellow-and-black caution tape in the foreground, an old grey concrete building about six stories tall standing in the mid-distance with exposed structural columns at the base rigged with demolition charges, rubble and debris from partial demolition scattered around the base, orange excavators visible on either side, grey gravel ground, clear blue sky. At the building's base columns: explosive charges that produce bright flashes and destroy the supports, causing the structure to collapse vertically and generate a massive expanding dust cloud that drifts toward the viewer.",
    "subject": "An engineer in an orange high-visibility reflective vest, white hard hat, dark trousers, and work boots, standing firmly with his back to the camera behind the safety barrier, a walkie-talkie clipped to the vest.",
    "view": "Third-person behind view, the engineer centered in the lower-middle of the frame facing the building, camera at slightly above eye level, the full demolition site and building visible in the background.",
    "turns": [
      {
        "type": "subject_action",
        "action": "The engineer raises a walkie-talkie to his mouth.",
        "turn": 1
      },
      {
        "type": "event_edit",
        "action": "Explosions flash at the building's base columns.",
        "turn": 2
      },
      {
        "type": "event_edit",
        "action": "The building collapses from the bottom.",
        "turn": 3
      },
      {
        "type": "event_edit",
        "action": "A dust cloud erupts from the rubble.",
        "turn": 4
      },
      {
        "type": "event_edit",
        "action": "The dust cloud drifts toward the viewer.",
        "turn": 5
      }
    ]
  },
  "volcano": {
    "id": 269,
    "scene": "A tropical volcanic island coastline. Rocky shore with dark volcanic rocks, palm trees, and lush tropical vegetation. Across a stretch of blue-green ocean, a symmetrical green cone-shaped volcano rises. Blue sky with scattered white clouds. Bright daylight, warm tropical atmosphere. The volcano's crater conceals a magma chamber building pressure beneath the surface. Dense tropical jungle covers the lower slopes where lava flows could reach. Behind the geologist, an inland path leads away from the coast through rocky terrain.",
    "subject": "A geologist in a beige field shirt, khaki shorts, a wide-brimmed hat, and a green hiking backpack. Sturdy hiking boots. Medium build, seen from behind. Steady stance when observing; breaks into a full sprint when fleeing.",
    "view": "Third-person behind view, camera positioned slightly above and behind the geologist, GTA-style over-the-shoulder angle. The geologist is centered in the lower portion of the frame, the volcano visible in the far distance.",
    "turns": [
      {
        "type": "event_edit",
        "action": "Smoke rises from the crater.",
        "turn": 1
      },
      {
        "type": "subject_action",
        "action": "The geologist pulls out binoculars and looks toward the volcano.",
        "turn": 2
      },
      {
        "type": "event_edit",
        "action": "The volcano erupts, lava and ash fill the sky.",
        "turn": 3
      },
      {
        "type": "event_edit",
        "action": "Lava reaches the tree line, igniting vegetation.",
        "turn": 4
      },
      {
        "type": "subject_action",
        "action": "The geologist turns and runs away from the coast toward inland.",
        "turn": 5
      }
    ]
  },
  "campfire": {
    "id": 289,
    "scene": "A nighttime outdoor forest clearing. A fire pit ringed with large grey stones at center, containing several unlit logs and dry grass kindling, cold and dark. A long wooden stick on the ground to the right. Faint silhouettes of pine trees in the darkness. A dark green tent in the background. Faint moonlight, dark and still atmosphere. The viewer wears a dark jacket with side pockets containing a silver metal lighter. Additional scattered logs lie around the fire pit on the ground.",
    "subject": "First-person viewer.",
    "view": "First-person view, slightly looking down at the fire pit. The viewer's hands in a dark jacket are visible at the bottom of the frame.",
    "turns": [
      {
        "type": "subject_action",
        "action": "Arrange the scattered logs on the ground into a cone-shaped pile inside the fire pit.",
        "turn": 1
      },
      {
        "type": "subject_action",
        "action": "Reach into the jacket pocket and pull out a silver metal lighter.",
        "turn": 2
      },
      {
        "type": "subject_action",
        "action": "Flick the lighter and ignite the dry grass kindling at the base of the log pile.",
        "turn": 3
      },
      {
        "type": "subject_action",
        "action": "Pick up the long stick from the ground and poke the burning logs, adjusting the fire structure.",
        "turn": 4
      }
    ]
  }
};
prompts.umbrella=prompts.storm;
prompts.parallax=prompts.savanna;
