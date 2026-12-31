// Keep the crossing fixed. Vary what the Improver receives from the Solver.
(() => {
  const figure = document.getElementById('example');
  const {generate, sameArrival, overlap} = crossingTests;
  const tests = generate(), pauseCase = tests[3];
  const steps = [
    {
      en: ['Adding a task vector', 'With a shared base model, the Improver can add the Solver’s weight changes (Δθ) to its own. Here, blue marks increases and gold marks decreases.'],
      zh: ['迁移权重', '二者共用基座模型时，改进者可以把求解器微调前后的权重差（Δθ）加到自身权重上。蓝色表示增加，金色表示减少。']
    },
    {
      en: ['Optional trimming', 'Keeping just the four largest changes in this example makes the update sparse. Their size alone cannot tell us which ones caused the car to wait.'],
      zh: ['只保留较大的变化', '示意图中，去掉较小的增量后只剩四项。数值大小反映了参数变化的幅度，仍很难据此判断哪一项与让行有关。']
    },
    {
      en: ['One prompt, two tests', 'The pedestrian arrives first but stays in the lane. Checking arrival times alone misses the conflict. Checking time in the lane catches it.'],
      zh: ['一句指令，两种测试', '行人先到，却还在车道上。只比较到达时刻，测试会漏掉冲突。检查人车占用车道的时间段，就能发现冲突。']
    },
    {
      en: ['Making the condition explicit', 'A more precise prompt resolves the ambiguity. The Improver still has to implement the check and verify that it matches the Solver’s.'],
      zh: ['写清让行条件', '补上时间重叠这个条件，指令就清楚了。改进者还得把它实现为测试，再验证测试和求解器用的判定条件是否一致。']
    },
    {
      en: ['Restoring the old check', 'The Improver replays the crossing with the old function. The pedestrian enters before the car, so the arrival times differ and the car keeps moving.'],
      zh: ['换回旧函数', '改进者换回旧函数，回放同一次过街。行人先到，人车到达时刻不同，车辆继续前行。']
    },
    {
      en: ['Changing just the check', 'With the same paths and timing, the Solver’s new function detects an overlap. Restoring that function makes the car wait.'],
      zh: ['只换判定函数', '人车轨迹和时序不变。改进者换回求解器的新函数，检测到人车占用车道的时间重叠，车辆停下等待。']
    },
    {
      en: ['Changing the Improver', 'The Improver reuses the overlap check in its own test generator. It varies the pause and runs the new case alongside the original three on each future Solver.'],
      zh: ['改进者也随之改变', '改进者把时间重叠的判定函数用在自己的测试生成程序里。此后每一轮都改变行人的停留时长，用新情形和原有的三种情形一起测试求解器。']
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
    <g transform="translate(263 ${y})">
      <rect width="179" height="36" rx="5" fill="var(--faint)"/>
      <text class="meta" x="9" y="23" data-key="test${i}"></text>
      <g data-key="ok${i}" transform="translate(159 18)">
        <circle r="9.5" fill="var(--improver)"/>
        <path d="M-4 0-1 3 5-4" stroke="var(--page)" class="route" stroke-width="2.1"/>
      </g>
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
        <g data-key="results">${testRow(0,65)}${testRow(1,108)}</g>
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
    figure.setAttribute('aria-label',select('What can the Improver reuse from the Solver?','改进者能从求解器身上借用什么？'));
    figure.querySelector('.methods').setAttribute('aria-label',select('Representations','策略的表示方式'));
    figure.querySelector('.variants').setAttribute('aria-label',select('Compare variants','切换对照条件'));
    methods.forEach((m,k) => m.setAttribute('aria-pressed',k === mode));
    variants.forEach((b,k) => {
      b.hidden = group(k) !== mode;
      b.setAttribute('aria-pressed',i === k);
    });
    show(el.weights,mode === 0);
    show(el.prompt,mode === 1);
    show(el.code,mode === 2);
    show(el.intervals,!last);
    show(el.results,last);
    say(el.solver,select('Solver','求解器'));
    say(el.improver,select('Improver','改进者'));
    say(el.sv,i === 4 ? 'v3' : 'v4');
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
    say(el.test0,select('Original 3 tests','原有三项测试'));
    say(el.test1,select('Pause test','新增停步测试'));
    const via = mode === 0 ? 'Δθ' : mode === 1 ? select('text','指令')
      : last ? select('reuse','复用') : i === 4 ? select('replay','回放') : select('check','判定');
    transfer(i === 4,via);
    opacity(el.gap,0);
    opacity(el.arrow,1);
  }

  function render(i,t) {
    const last = i === 6, old = i === 4;
    const check = old ? sameArrival : overlap;
    // Freeze the Solver's outcome within each two-way comparison.
    const u = i === 1 || i === 3 ? 1 : Math.min(1,t*1.55);
    replay(last ? t : u, pauseCase, check, last);
    send((i === 1 || i === 3) ? 1 : (t-.18)*1.3);
    say(el.left,last && t > .81 ? select('Crossing clear','行人已离开车道')
      : (last ? t : u) < .34 ? select('Pedestrian first','行人先到')
      : (last ? t : u) < .6 ? select('Pedestrian pauses','行人中途停下')
      : check(pauseCase) ? select('Car waits','车辆等待') : select('Car keeps moving','车辆继续前行'));
    let result;
    if (i < 2) {
      const trim = i === 1 ? ease(t,.1,.43) : 0;
      const update = delta.map((v,k)=>trimmed[k] || v*(1-trim));
      const add = i === 1 ? 1 : ease(t,.42,.63);
      paint(el.change,update);
      paint(el.sum,base.map((v,k)=>v+add*update[k]));
      opacity(el.change,i === 1 ? 1 : .32+.68*ease(t,.19,.42));
      opacity(el.sum,.3+.7*add);
      const n = update.filter(v=>v!==0).length;
      say(el.kept,select('Example · '+n+'/16 kept', '示意 · 保留 '+n+' / 16 项'));
      result = select('Which encode yielding?','哪些变化与让行有关？');
    } else if (i < 4) {
      const specific = i === 3 ? ease(t,.22,.46) : 0;
      opacity(el.reading0,(1-specific*.67)*(i===3 ? 1 : .35+.65*ease(t,.24,.4)));
      opacity(el.reading1,i===3 ? 1 : .35+.65*ease(t,.43,.6));
      set(el.strike,'stroke-dasharray',specific+' 1');
      opacity(el.strike,specific);
      result = i === 3 ? select('Condition specified','让行条件已明确') : select('Two possible readings','两种可能的理解');
    } else if (!last) {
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
    } else {
      say(el.rule,'vary_pause()');
      opacity(el.ok0,ease(t,.35,.5));
      opacity(el.ok1,ease(t,.84,.95));
      const passed = tests.filter(test=>check(test)===test.shouldWait).length;
      result = t < .95 ? select('Rerunning tests','重新测试') : select(passed+' of 4 tests pass','通过 '+passed+' / 4 项测试');
    }
    say(el.right,result);
  }
  overviewDemos.add({figure, steps, durations:[6100,5400,5700,5500,5300,5700,6200], render, update});
})();
