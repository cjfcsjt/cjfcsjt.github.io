// Keep the crossing fixed. Vary what the Improver receives from the Solver.
(() => {
  const figure = document.getElementById('example');
  const {generate, sameArrival, overlap, boundaryCases} = crossingTests;
  const pauseCase = generate()[3];
  const arrivalInput = figure.querySelector('#arrival-time');
  const arrivalControl = figure.querySelector('#test-arrival');
  const arrivalValue = figure.querySelector('#arrival-value');
  const pairDescription = figure.querySelector('#pair-description');
  let pair;
  const steps = [
    {
      en: ['Transferring a policy', 'Merging the Solver’s weight changes into a compatible model may transfer its tendency to yield. Designing tests for that behavior takes another step.'],
      zh: ['迁移让行策略', '把求解器的权重增量合并到兼容的模型中，可能迁移它的让行行为。要学会为这种行为设计测试，改进者还得再走一步。']
    },
    {
      en: ['Probing the policy', 'The Improver tries different pauses and looks for a change in the car’s response. It has to choose these probes itself.'],
      zh: ['探查策略', '改进者尝试不同的停留时长，观察车辆何时从通行转为等待。试哪些时长、比较哪些结果，仍需改进者自己决定。']
    },
    {
      en: ['One prompt, two interpretations', 'A pedestrian arrives first and pauses. The same instruction could lead the Improver to check either arrival times or time spent in the lane.'],
      zh: ['一句指令，两种理解', '行人先到，随后停在车道上。按同一句指令，改进者可能只比较到达时刻，也可能检查人车占用车道的时间是否重叠。']
    },
    {
      en: ['Stating the condition', 'A precise prompt tells the Improver when to expect a stop. It still needs a way to generate crossings that put this condition to the test.'],
      zh: ['写清条件', '更具体的指令说明了车辆何时应当等待。改进者还要想办法构造过街场景，检验求解器能否在这些情况下作出正确判断。']
    },
    {
      en: ['Checking arrivals', 'The Improver restores the old function. The pedestrian arrived first, so the car keeps moving even though the pedestrian is still in the lane.'],
      zh: ['比较到达时刻', '改进者换回旧函数。行人先到，人车到达时刻不同，车辆继续前行，此时行人还在车道上。']
    },
    {
      en: ['Isolating the change', 'Switching only the function makes the car wait. The key is whether the pedestrian clears the lane before the car would arrive.'],
      zh: ['只替换判定函数', '同一次过街，只换回新函数，车辆就停下等待。关键在于车辆预计抵达前，行人能否离开车道。']
    },
    {
      en: ['Generating a pair of tests', 'Vary the car’s arrival time. The Improver generates two cases to check that the next Solver waits only when the pedestrian is still in the lane.'],
      zh: ['生成一对测试', '调节车辆预计到达的时间，改进者会生成一对新场景，检验下一版求解器能否在行人已离开时通过、仍在车道上时等待。']
    }
  ];
  const methods = [...figure.querySelectorAll('.methods button')];
  const variants = [...figure.querySelectorAll('.variants button')];
  const group = i => Math.min(2,Math.floor(i / 2));

  // Schematic task arithmetic on aligned parameters, not driving-model measurements.
  // Trimming is optional. A change's magnitude is not its causal importance.
  const base  = [.12,-.43,.5,-.1, .2,.6,-.5,.4, .5,-.34,.2,.7, -.2,.7,.3,-.4];
  const delta = [.12,.74,.15,-.2, -.09,.1,-.26,-.85, -.18,.15,.64,-.22, .88,.22,-.1,.28];
  const trimmed = delta.map(n => Math.abs(n) < .5 ? 0 : n);
  const matrix = (key,x,label) => `
    <g transform="translate(${x} 61)">
      <text class="math" x="22.5" y="-10" text-anchor="middle" fill="var(--ink)">${label}</text>
      <g data-key="${key}">${base.map((_,n)=>`
        <g transform="translate(${(n%4)*11.5} ${Math.floor(n/4)*11.5})">
          <rect width="10" height="10" rx="1.6" fill="var(--line)"/>
          <rect width="10" height="10" rx="1.6"/>
        </g>`).join('')}
      </g>
    </g>`;
  function paint(grid,values) {
    values.forEach((v,n)=>{
      const cell = grid.children[n].lastElementChild;
      set(cell,'fill', v < 0 ? 'var(--ochre)' : 'var(--solver)');
      opacity(cell,v ? Math.min(1,.2+Math.abs(v)).toFixed(2) : 0);
    });
  }
  const interpretation = (k,y) => `
    <g data-key="reading${k}" transform="translate(263 ${y})">
      <rect width="179" height="29" rx="4" fill="var(--faint)"/>
      <text x="6" y="19" class="reading" data-key="criterion${k}"></text>
      <text x="171" y="19" class="outcome" text-anchor="end" data-key="decision${k}"></text>
    </g>`;
  const testRow = (i,y) => `
    <g data-key="case${i}" transform="translate(264 ${y})">
      <rect width="177" height="34" rx="4" fill="var(--faint)"/>
      <text class="case-row" x="8" y="22" data-key="test${i}"></text>
      <text text-anchor="end" x="168" y="22" class="outcome" data-key="answer${i}"></text>
    </g>`;
  const {el, select, ease, set, opacity, replay, transfer, send} = crossingScene(
    figure.querySelector('#scene'), 'insight', `
      <g data-key="weights">
        <rect x="263" y="29" width="179" height="119" rx="6" fill="var(--faint)"/>
        ${matrix('original',269,'θᵢ')}
        ${matrix('change',330,'Δθ')}
        ${matrix('sum',391,'θᵢ′')}
        <g class="math" text-anchor="middle" fill="var(--muted)">
          <text x="321.5" y="90">+</text><text x="382.5" y="90">=</text>
        </g>
        <text data-key="kept" class="meta" x="352" y="133" fill="var(--improver)" text-anchor="middle"></text>
      </g>
      <g data-key="prompt">
        <path d="M269 29H436Q442 29 442 35V66Q442 72 436 72H357L349 80L349 72H269Q263 72 263 66V35Q263 29 269 29Z" fill="var(--wash)" stroke="var(--line)"/>
        <g class="utterance" text-anchor="middle">
          <text data-key="line1" x="352" y="47"></text>
          <text data-key="line2" x="352" y="64"></text>
        </g>
        ${interpretation(0,84)}${interpretation(1,119)}
        <path data-key="strike" class="route" stroke="var(--muted)" stroke-width="1.6" d="M268 99H436" pathLength="1"/>
      </g>
      <g data-key="code">
        <rect x="263" y="29" width="179" height="29" rx="4" fill="var(--wash)"/>
        <text data-key="rule" class="code" fill="var(--improver)" x="352" y="48" text-anchor="middle"></text>
        <g data-key="intervals">
          <rect x="263" y="62" width="179" height="86" fill="var(--faint)" rx="4"/>
          <g class="timing">
            <text x="271" y="85" data-key="carLabel" fill="var(--solver)"></text>
            <text x="271" y="119" data-key="pedLabel" fill="var(--ochre)"></text>
          </g>
          <path d="M327 80H431M327 114H431" stroke-width="2.2" stroke="var(--line)"/>
          <g data-key="overlap">
            <rect x="386" y="68" width="30" height="58" fill="var(--warning)" opacity=".14" rx="3"/>
            <path d="M386 68V126M416 68V126" stroke-width="1.4" stroke="var(--warning)" stroke-dasharray="3 3"/>
          </g>
          <g stroke-width="8" class="route">
            <path data-key="carBar" d="M386 80H426" pathLength="1" stroke="var(--solver)"/>
            <path data-key="pedBar" d="M336 114H416" pathLength="1" stroke="var(--ochre)"/>
          </g>
          <circle data-key="carStart" cx="386" cy="80" r="5.2" fill="var(--solver)"/>
          <circle data-key="pedStart" cx="336" cy="114" r="5.2" fill="var(--ochre)"/>
          <path d="M327 137H431L426 133M431 137 426 141" class="route" stroke="var(--muted)" stroke-width="1.3"/>
          <text class="timing" x="271" y="142" data-key="time" fill="var(--muted)"></text>
        </g>
      </g>
      <g data-key="results">
        <rect x="263" y="29" width="179" height="29" rx="4" fill="var(--wash)"/>
        <text data-key="casesTitle" class="meta" fill="var(--improver)" x="352" y="48" text-anchor="middle"></text>
        ${testRow(0,65)}${testRow(1,107)}
      </g>
      <g data-key="pause" transform="translate(143 78)">
        <path d="M-7 5-15 11-11 1" fill="var(--ochre)"/>
        <circle r="10" fill="var(--ochre)" stroke="var(--page)" stroke-width="1.2"/>
        <path d="M-2.4-4V4M2.4-4V4" stroke-width="2.6" stroke="var(--page)"/>
      </g>`);
  const show = (node,visible) => set(node, 'display', visible ? 'inline' : 'none');
  const say = (node,str) => { if (node.textContent !== str) node.textContent = str; };
  paint(el.original,base);
  function update(i) {
    const mode = group(i), last = i === 6;
    figure.setAttribute('aria-label',select('From a yielding decision to test design','从让行判断到测试设计'));
    figure.querySelector('.methods').setAttribute('aria-label',select('Representations','策略的表示方式'));
    figure.querySelector('.variants').setAttribute('aria-label',select('Compare variants','切换对照条件'));
    methods.forEach((m,k) => m.setAttribute('aria-pressed',k === mode));
    variants.forEach((b,k) => {
      b.hidden = group(k) !== mode;
      b.setAttribute('aria-pressed',i === k);
    });
    show(el.weights,i === 0);
    show(el.prompt,mode === 1);
    show(el.code,i === 4 || i === 5);
    show(el.intervals,!last);
    show(el.results,last || i === 1);
    say(el.solver,last ? select('Next Solver','下一版求解器') : select('Solver','求解器'));
    say(el.improver,select('Improver','改进者'));
    say(el.sv,last ? '' : i === 4 ? 'v3' : 'v4');
    say(el.iv,last ? 'v3' : 'v2');
    say(el.line1,i === 3 ? select('“Wait if times in the','“人车占用车道的时间') : select('“Yield to pedestrians.”','“礼让行人。”'));
    say(el.line2,i === 3 ? select('lane overlap.”','重叠时，停车等待。”') : '');
    set(el.line1,'y',i === 3 ? 47 : 56);
    say(el.criterion0,select('Arrivals differ','到达时刻不同'));
    say(el.criterion1,select('Times overlap','占用时间重叠'));
    [sameArrival,overlap].forEach((check,k)=>{
      const wait = check(pauseCase);
      say(el['decision'+k], wait ? select('WAIT','等待') : select('GO','通过'));
      set(el['decision'+k],'fill',wait ? 'var(--improver)' : 'var(--warning)');
    });
    say(el.carLabel,select('Car','车辆'));
    say(el.pedLabel,select('Walker','行人'));
    say(el.time,select('Time','时间'));
    arrivalControl.hidden = !last;
    const arrival = Number(arrivalInput.value);
    pair = last ? boundaryCases(arrival) : boundaryCases();
    if (last) {
      arrivalValue.value = arrival + select(' s',' 秒');
      set(arrivalInput,'aria-valuetext',arrivalValue.value);
      const [before,after] = pair.map(({test})=>test.walker[1]);
      say(pairDescription,select('Lane clear at '+before+' seconds, expect go. Lane clear at '+after+' seconds, expect wait.',
        '第 '+before+' 秒离开，预期通行。第 '+after+' 秒离开，预期等待。'));
    }
    say(el.casesTitle,last ? 'vary_pause()' : select('Policy responses','策略给出的动作'));
    pair.forEach(({pause,test},k)=>{
      const exit = test.walker[1];
      say(el['test'+k],last ? select('Clear at '+exit+' s','第 '+exit+' 秒离开') : select('Pause '+pause+' s','停留 '+pause+' 秒'));
      // Probes show simulated behavior. The test generator gets reference
      // labels from the scenario, independently of the candidate's output.
      const wait = last ? test.shouldWait : overlap(test);
      say(el['answer'+k],wait ? select('WAIT','等待') : select('GO','通过'));
      set(el['answer'+k],'fill',wait ? 'var(--improver)' : 'var(--solver)');
    });
    const via = [ 'Δθ',select('probe','探查'),select('text','指令'),select('text','指令'),
      select('replay','回放'),select('check','判定'),select('tests','测试')][i];
    transfer(i === 1 || i === 4 || last,via);
    opacity(el.gap,0);
    opacity(el.arrow,1);
  }

  function render(i,t) {
    const last = i === 6, old = i === 4;
    const check = old ? sameArrival : overlap;
    const comparing = i === 1 || last;
    const k = t < .48 ? 0 : 1;
    const trial = comparing ? pair[k].test : pauseCase;
    const u = comparing ? (k ? (t-.48)/.52 : t/.48) : i === 3 ? 1 : Math.min(1,t*1.55);
    replay(u,trial,check);
    send(i === 3 ? 1 : comparing ? u : (t-.18)*1.3);
    say(el.left,u < .34 ? select('Pedestrian first','行人先到')
      : u < .54 ? select('Pedestrian pauses','行人中途停下')
      : check(trial) ? select('Car waits','车辆等待') : select('Car proceeds','车辆继续前行'));
    let result;
    if (i === 0) {
      const trim = ease(t,.52,.75);
      const update = delta.map((v,j)=>trimmed[j] || v*(1-trim));
      const add = ease(t,.38,.53);
      paint(el.change,update);
      paint(el.sum,base.map((v,j)=>v+add*update[j]));
      opacity(el.change,.32+.68*ease(t,.19,.42));
      opacity(el.sum,.3+.7*add);
      say(el.kept,trim < 1 ? select('Full update','完整增量') : select('Sparse update','稀疏增量'));
      result = select('Test design unchanged','测试方法尚未改变');
    } else if (comparing) {
      for (let j=0;j<pair.length;j++) {
        const row = el['case'+j];
        row.firstElementChild.classList.toggle('selected-case',j === k);
        opacity(el['answer'+j], j < k || last ? 1 : j > k ? 0 : ease(u,.45,.65));
      }
      result = last ? select('Expected actions','测试预期') : select('Observed actions','观察到的行为');
    } else if (i < 4) {
      const specific = i === 3 ? ease(t,.22,.46) : 0;
      opacity(el.reading0,(1-specific*.67)*(i===3 ? 1 : .35+.65*ease(t,.24,.4)));
      opacity(el.reading1,i===3 ? 1 : .35+.65*ease(t,.43,.6));
      set(el.strike,'stroke-dasharray',specific+' 1');
      opacity(el.strike,specific);
      result = i === 3 ? select('Condition specified','让行条件已明确') : select('Two possible readings','两种可能的理解');
    } else {
      const change = old ? 0 : ease(t,.31,.6);
      say(el.rule,old ? 'same_arrival()' : 'overlap()');
      opacity(el.carStart,ease(t,.32,.43));
      opacity(el.pedStart,ease(t,.14,.26));
      set(el.carBar,'stroke-dasharray',change+' 1');
      set(el.pedBar,'stroke-dasharray',change+' 1');
      opacity(el.carBar,change > 0 ? 1 : 0);
      opacity(el.pedBar,change > 0 ? 1 : 0);
      opacity(el.overlap,ease(change,.68,.98));
      result = change > .95 ? select('Overlap detected','检测到时间重叠')
        : change > 0 ? select('Time in the lane','占用车道的时间段')
        : t < .55 ? select('Arrival times','到达时刻') : select('Conflict missed','未发现冲突');
    }
    say(el.right,result);
  }
  const player = overviewDemos.add({figure, steps, durations:[6100,6800,5700,5500,5300,5700,8000], render, update});
  arrivalInput.addEventListener('input',()=>player.jump(6));
})();
