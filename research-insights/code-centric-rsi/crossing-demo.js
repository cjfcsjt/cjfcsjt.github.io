// The last two demos replay the same predicted occupancy intervals. The
// fourth case changes only how long the first pedestrian stays in the lane.
const crossingTests = (() => {
  const original = [
    {car:[6,10], walker:[1,4], shouldWait:false},
    {car:[6,10], walker:[6,9], shouldWait:true},
    {car:[1,4],  walker:[6,9], shouldWait:false}
  ];
  function varyPause(duration, arrival) {
    const {car,walker} = original[0];
    return {car:[arrival, arrival + car[1] - car[0]], walker:[walker[0],walker[1]+duration]};
  }
  // The walker normally clears the lane at 4 s. The default car arrives at 6 s.
  // The simulated intervals exclude their endpoints on exit.
  const generate = (seconds = 5, arrival = original[0].car[0]) => {
    const trial = varyPause(seconds, arrival);
    // In the pedestrian-first scenario the simulator supplies the clearance
    // time. The candidate under test does not supply the expected action.
    return [...original,{...trial,shouldWait:trial.walker[1] > arrival}];
  };
  const sameArrival = ({car,walker}) => car[0] === walker[0];
  const overlap = ({car,walker}) => car[0] < walker[1] && walker[0] < car[1];
  // Turn the Solver's timing condition into a sampling procedure. Choose
  // pauses on either side of the point where the predicted intervals touch.
  // The scenario labels above stay independent of the policy being tested.
  function boundaryCases(arrival = original[0].car[0]) {
    const criticalPause = arrival - original[0].walker[1];
    return [criticalPause - 1, criticalPause + 1].map(pause => ({
      pause, test: generate(pause, arrival)[3]
    }));
  }
  return {generate, sameArrival, overlap, boundaryCases};
})();

// All three demonstrations share the street, actors and transfer arrows.
const crossingScene = (scene, id, illustration) => {
  const select = (en, zh) => document.documentElement.lang === 'zh' ? zh : en;
  const tree = (x,y) => `<g transform="translate(${x} ${y})" fill="var(--improver)">
      <path d="M0-11 10-3 8 8-4 10-11 2-8-7Z" opacity=".20"/>
      <path d="M0-11-1 2 10-3 8 8-4 10-11 2-8-7Z" opacity=".18"/>
      <path d="M0-11-1 2-8-7Z" opacity=".28"/>
    </g>`;
  scene.innerHTML = `
    <svg viewBox="0 0 448 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="${id}-boundary"><rect x="5" y="29" width="178" height="119" rx="7"/></clipPath>
        <pattern id="${id}-zebra" x="0" y="0" width="32" height="8" patternUnits="userSpaceOnUse">
          <rect width="32" height="5" rx=".7" fill="var(--page)"/>
        </pattern>
      </defs>
      <g text-anchor="middle" class="role">
        <text x="94" y="18" fill="var(--solver)"><tspan data-key="solver"></tspan><tspan class="version" dx="6" data-key="sv"></tspan></text>
        <text x="352" y="18" fill="var(--improver)"><tspan data-key="improver"></tspan><tspan class="version" dx="6" data-key="iv"></tspan></text>
      </g>

      <!-- A blue car approaches a pedestrian crossing. The dotted paths are forecasts. -->
      <g clip-path="url(#${id}-boundary)">
        <rect class="ground" x="5" y="29" width="178" height="119"/>
        <path d="M4 39 45 29H78L37 63H4ZM182 134 149 148H181Z" fill="var(--improver)" opacity=".065"/>
        <path d="M6 66H183M6 111H183" stroke="var(--line)" stroke-width="19"/>
        <path d="M6 66H183M6 111H183" stroke="var(--page)" stroke-width="16"/>
        <rect x="98" y="29" class="walk" width="32" height="119"/>
        <rect x="5" y="66" width="178" height="45" class="road"/>
        <path d="M7 88H92M134 88H185" stroke="var(--page)" stroke-width="2" stroke-dasharray="11 7"/>
        <path d="M88 90V111" stroke="var(--page)" stroke-width="3"/>
        <rect x="99" y="66" width="30" height="45" fill="url(#${id}-zebra)"/>
        ${tree(21,43)}${tree(48,48)}${tree(161,43)}${tree(40,133)}${tree(147,137)}${tree(169,130)}
        <g class="route" stroke-width="2.1" stroke-dasharray="3 5" data-key="forecast">
          <path d="M18 99H178" stroke="var(--solver)"/>
          <path d="M114 38V143" stroke="var(--ochre)"/>
        </g>
        <g data-key="conflict">
          <circle cx="114" cy="99" r="16" fill="var(--warning)" opacity=".12"/>
          <circle cx="114" cy="99" r="12" stroke="var(--warning)" stroke-width="1.9" fill="none"/>
        </g>
        <g data-key="car">
          <path d="M-14-8H8Q16-8 16 0T8 8H-14Q-17 8-17 4V-4Q-17-8-14-8Z" fill="var(--solver)" stroke="var(--page)" stroke-width="1.2"/>
          <path d="M3-5 8-6V6L3 5ZM-9-5-12-6V6L-9 5Z" fill="var(--page)" opacity=".86"/>
          <path d="M14-5V-3M14 3V5" stroke="var(--page)" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M1-5H-7M1 5H-7" stroke="var(--page)" opacity=".65"/>
        </g>
        <g data-key="walker">
          <circle r="10.3" fill="var(--ochre)" stroke="var(--page)" stroke-width="1.4"/>
          <circle cy="-5.1" cx="1.6" r="1.9" fill="var(--page)"/>
          <path data-key="stride" stroke="var(--page)" stroke-width="1.7" class="route"/>
        </g>
        <g data-key="alert" transform="translate(75 73)">
          <circle r="10" fill="var(--warning)" stroke="var(--page)" stroke-width="1.2"/>
          <path d="M0-5V1M0 5v.2" class="route" stroke="var(--page)" stroke-width="2.3"/>
        </g>
        <g data-key="yield" transform="translate(64 73)">
          <circle r="10" fill="var(--improver)" stroke="var(--page)" stroke-width="1.2"/>
          <path d="M-4 0-1 3 5-4" class="route" stroke="var(--page)" stroke-width="2.3"/>
        </g>
      </g>

      <g data-key="gap" stroke="var(--warning)" class="route" stroke-width="1.75">
        <path d="M194 91H212M234 91H252" stroke-dasharray="3 4"/>
        <path d="m218 86 10 10m0-10-10 10"/>
      </g>
      <g data-key="arrow" class="route" stroke="currentColor" stroke-width="1.8">
        <path d="M191 91H254M247 85 254 91 247 97"/>
        <g data-key="file" stroke-width="1.45">
          <path d="M-11-10H4L11-3V10H-11Z" fill="var(--page)"/>
          <path d="M4-10V-3H11M-6-3H0M-6 2H6M-6 6H4"/>
        </g>
      </g>
      <text class="code" x="223" y="72" data-key="via" text-anchor="middle"></text>

      ${illustration}
      <g text-anchor="middle" class="small" fill="var(--muted)">
        <text x="94" y="168" data-key="left"></text>
        <text x="352" y="168" data-key="right"></text>
      </g>
    </svg>`;

  const el = Object.fromEntries([...scene.querySelectorAll('[data-key]')].map(n => [n.dataset.key,n]));
  const set = (node,name,value) => {
    if (node.getAttribute(name) !== String(value)) node.setAttribute(name,value);
  };
  const opacity = (node,value) => set(node,'opacity',value);
  const shift = (node,x,y) => set(node,'transform','translate(' + x + ' ' + y + ')');
  const limit = x => Math.max(0, Math.min(x, 1));
  function ease(t, start, end) {
    const x = limit((t - start) / (end - start));
    return x*x*(3 - 2*x);
  }

  function position(carX,y) {
    shift(el.car,carX,99);
    shift(el.walker,114,y);
    const stride = 2.7*Math.sin((y-42)*.27);
    set(el.stride,'d',`M-1 1 0-2M0-2 -3-1 ${-3-stride*.5} 2M0-2 2 0 ${3+stride*.5} 1M-1 1 ${-2-stride} 6M-1 1 ${1+stride} 6`);
  }

  // Identical approach and pedestrian motion until the car decides to yield.
  // Freeze the comparison at that decision, then play out the successful run.
  function replay(u, test, rule, finish = false) {
    const waiting = rule(test);
    const clearBeforeCar = !test.shouldWait;
    const walk = ease(u,.04,.34);
    const cleared = clearBeforeCar ? ease(u,.35,.49) : finish ? ease(u,.59,.81) : 0;
    const approach = 25 + 40*ease(u,.09,.52);
    const x = approach + (clearBeforeCar ? 97*ease(u,.5,.9)
      : waiting ? 97*ease(u,.78,.98)*cleared : 21*ease(u,.42,.64));
    position(x,42+57*walk+37*cleared);
    opacity(el.pause,walk*(1-ease(cleared,0,.25)));
    opacity(el.forecast,.74*(1-cleared));
    set(el.forecast,'stroke-dashoffset',-Math.min(u,.65)*34);
    opacity(el.alert,waiting || clearBeforeCar ? 0 : ease(u,.54,.65));
    opacity(el.conflict,waiting || clearBeforeCar ? 0 : ease(u,.47,.65));
    opacity(el.yield,waiting ? ease(u,.48,.6)*(1-cleared) : 0);
  }

  function transfer(back, caption) {
    el.via.textContent = caption;
    set(el.arrow,'transform',back ? 'translate(445 0) scale(-1 1)' : 'translate(0 0)');
    el.arrow.style.color = back ? 'var(--improver)' : 'var(--solver)';
  }
  function send(t) {
    const flight = ease(t,.04,.38);
    shift(el.file,193 + 59*flight,91);
    opacity(el.file,ease(t,.02,.1)*(1-ease(t,.31,.4)));
  }
  el.solver.textContent = select('Solver','求解器');
  el.improver.textContent = select('Improver','改进者');
  return {el, set, opacity, select, ease, position, replay, transfer, send};
};

// A simulated crossing. Versions denote changes in procedure, not scores.
(() => {
  const figure = document.getElementById('changes');
  const scene = figure.querySelector('#crossing');
  const steps = [
    {
      en: ['The gap', 'The Solver can predict a pedestrian’s path. In the Improver’s tests, no one ever steps off the curb.'],
      zh: ['测试跟不上了', '求解器已经能预测行人的轨迹，可在改进者的测试中，行人始终站在路边。']
    },
    {
      en: ['Borrowing a capability', 'The Improver uses the Solver’s predictor to find cases where the car and pedestrian would reach the crossing together.'],
      zh: ['借用预测能力', '改进者借用求解器的轨迹预测程序，找出车辆和行人可能同时到达斑马线的情形。']
    },
    {
      en: ['Varying arrival times', 'The Improver rewrites its test generator to try three timings. The car fails to yield when both arrive together.'],
      zh: ['改变到达时刻', '改进者改写测试生成程序，分别模拟行人先到、人车同时到达和车辆先到。人车同时到达时，车辆没有让行。']
    },
    {
      en: ['Co-evolution', 'The Improver adds a timing check to the Solver. The car now yields on simultaneous arrivals and passes all three tests.'],
      zh: ['共同演化', '改进者给求解器加了一道检查。预计人车会同时到达时，车辆就提前让行。复测时，三项测试全部通过。']
    }
  ];
  const row = (y, i) => `
    <g transform="translate(263 ${y})">
      <rect width="179" height="26" rx="4" fill="var(--faint)"/>
      <text x="10" y="18" data-key="test${i}"></text>
      <g transform="translate(160 13)">
        <circle data-key="disc${i}" r="9"/>
        <path data-key="mark${i}" class="route" stroke="var(--page)" stroke-width="2.1"/>
      </g>
    </g>`;
  const {el, set, opacity, select, ease, position, transfer, send} = crossingScene(scene, 'changes', `
      <!-- The Improver first reuses a predictor, then modifies its own tests. -->
      <rect x="263" y="29" width="179" height="29" fill="var(--wash)" rx="4"/>
      <text x="352.5" y="48" text-anchor="middle" class="code" fill="var(--improver)" data-key="rule"></text>
      <g data-key="suite">${row(62,0)}${row(92,1)}${row(122,2)}</g>
      <g data-key="arrival">
        <rect x="263" y="62" width="179" height="86" fill="var(--faint)" rx="4"/>
        <g class="small">
          <text x="272" y="85" data-key="vehicle" fill="var(--solver)"></text>
          <text x="272" y="127" data-key="person" fill="var(--ochre)"></text>
        </g>
        <path d="M331 80H432M331 122H432" stroke-width="2" stroke="var(--line)"/>
        <rect x="386" y="68" width="18" height="67" fill="var(--warning)" opacity=".12" rx="5"/>
        <path d="M395 80V122" stroke-dasharray="3 3" stroke="var(--warning)" stroke-width="1.5"/>
        <circle data-key="vehicleDot" cy="80" r="6" fill="var(--solver)"/>
        <circle data-key="personDot" cy="122" r="6" fill="var(--ochre)"/>
      </g>
  `);

  let result;
  function update(step) {
    const gap = step === 0, borrow = step === 1, back = step === 3;
    figure.setAttribute('aria-label',select('How the Solver and Improver co-evolve at a crossing','求解器与改进者如何在过街场景中共同演化'));
    el.solver.textContent = select('Solver','求解器');
    el.improver.textContent = select('Improver','改进者');
    el.iv.textContent = step < 2 ? 'v1' : 'v2';
    el.rule.textContent = gap ? 'static_tests()' : borrow ? 'predict()' : back ? 'same_arrival()' : 'vary_arrival()';
    transfer(back, ['', select('predict','预测'), select('replay','回放'), select('check','检查')][step]);
    el.left.textContent = select(
      ['Predicts motion','Predicted paths','Fails to yield','Yields first'],
      ['能预测运动轨迹','预测轨迹','未让行','先让行，再通过'])[step];
    result = select(
      ['Crossing untested','Same arrival time','Conflict detected','All three tests pass'],
      ['未测试过街情形','同时到达','检测到冲突','三项测试都通过'])[step];
    el.vehicle.textContent = select('Car','车辆');
    el.person.textContent = select('Walker','行人');
    opacity(el.gap,gap ? 1 : 0);
    opacity(el.arrow,gap ? 0 : 1);
    opacity(el.arrival,borrow ? 1 : 0);
    opacity(el.suite,borrow ? 0 : 1);
    const labels = gap
      ? select(['Empty road','At the curb','Crossing'],['空路','行人静止','行人过街'])
      : select(['Pedestrian first','Simultaneous','Car first'],['行人先到','同时到达','车辆先到']);
    labels.forEach((name,i) => {
      const skipped = gap && i === 2;
      const failed = step === 2 && i === 1;
      el['test'+i].textContent = name;
      set(el['disc'+i],'fill',skipped ? 'var(--muted)' : failed ? 'var(--warning)' : 'var(--improver)');
      set(el['mark'+i],'d',skipped ? 'M-4 0H4' : failed ? 'M-3.5-3.5 3.5 3.5M-3.5 3.5 3.5-3.5' : 'M-4 0-1 3 5-4');
    });
  }

  function render(step,t) {
    const back = step === 3, borrow = step === 1;
    const progress = select(
      ['Static tests', 'Forecasting arrivals', 'Simulating cases', 'Rerunning tests'],
      ['静态测试', '预测到达时刻', '仿真回放', '重新测试']);
    const label = t >= [.54,.77,.54,.94][step] ? result : progress[step];
    if (el.right.textContent !== label) el.right.textContent = label;
    // The revised car stops behind the line, waits for the crossing to clear, then continues.
    const version = step === 0 && t < .20 ? 'v1' : back && t > .30 ? 'v3' : 'v2';
    if (el.sv.textContent !== version) el.sv.textContent = version;
    if (step === 0) {
      const state = t < .20 ? select('Static scene','静态场景') : select('Predicts motion','能预测运动轨迹');
      if (el.left.textContent !== state) el.left.textContent = state;
    }
    const carX = back ? 25 + 40*ease(t,.12,.4) + 97*ease(t,.69,.94)
      : 25 + (step < 2 ? 31 : 62)*ease(t,.04,.57);
    const walk = ease(t,.12,back ? .73 : .6);
    const y = 42 + walk*(back ? 94 : borrow ? 24 : step === 0 ? 14 : 57);
    position(carX,y);
    set(el.forecast,'stroke-dashoffset',-Math.min(t,.62)*36);
    opacity(el.forecast,back ? 1-ease(t,.46,.66) : step === 0 ? ease(t,.20,.32) : 1);
    opacity(el.alert,step === 2 ? ease(t,.4,.55) : 0);
    opacity(el.yield,back ? ease(t,.28,.38)*(1-ease(t,.7,.82)) : 0);
    opacity(el.conflict,back ? 0 : ease(t,.24,.43));
    send(t);
    if (borrow) {
      set(el.vehicleDot,'cx',334+61*ease(t,.28,.77));
      set(el.personDot,'cx',354+41*ease(t,.28,.77));
    } else {
      for (let i=0;i<3;i++) {
        const start = (back ? .55 : .15) + i*.12;
        const amount = ease(t,start,start+.15);
        opacity(el['disc'+i],amount);
        opacity(el['mark'+i],amount);
      }
    }
  }
  overviewDemos.add({figure, steps, durations:[5100,5500,6100,6700], render, update, prefix:'change-'});
})();
