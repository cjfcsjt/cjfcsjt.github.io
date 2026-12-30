// Continue the previous crossing with a pedestrian who pauses in the lane.
(() => {
  const figure = document.getElementById('example');
  const steps = [
    {
      en: ['Neural weights', 'A network can learn to wait when a pedestrian pauses. The rule may be hard to separate from other driving skills.'],
      zh: ['神经网络权重', '行人在斑马线上停下时，神经网络可以学会等待。但让行规则和其他驾驶技能可能难以分开。']
    },
    {
      en: ['Context', 'Both roles can share the same instruction. It tells the car to yield but leaves open when it can start moving again.'],
      zh: ['上下文', '双方可以共用同一条指令。它告诉车辆要礼让行人，却没有说清什么时候可以重新起步。']
    },
    {
      en: ['The shared check', 'The pedestrian arrives first and stops in the lane. The check compares arrival times, so it misses the conflict.'],
      zh: ['原来的检查', '行人先到，却停在了车道上。双方到达时刻不同，原先只比较到达时刻的检查漏掉了这次冲突。']
    },
    {
      en: ['Heuristic Learning', 'The Improver rewrites the check to detect overlapping time intervals and keeps this case as a regression test.'],
      zh: ['启发式学习', '改进者改写检查程序，判断车辆与行人占用同一区域的时间段是否重叠，并把这个案例加入回归测试。']
    },
    {
      en: ['The next round', 'The Solver uses the revised check and waits until the pedestrian leaves. The Improver reruns all four tests.'],
      zh: ['下一轮', '求解器用新规则判断何时让行，等行人离开车道后再通过。改进者重新运行原来的三项测试和新增的停步测试。']
    }
  ];
  const methods = [...figure.querySelectorAll('[data-start]')];
  const layers = [[46,86,126],[38,70,102,134],[46,86,126],[86]];
  const points = layers.map((ys,i) => ys.map(y => [275 + i*51,y]));
  const edges = points.slice(1).flatMap((column,i) => column.flatMap(([x,y]) =>
    points[i].map(([u,v]) => `<path d="M${u} ${v}L${x} ${y}"/>`))).join('');
  const nodes = points.flat().map(([x,y]) => `<circle cx="${x}" cy="${y}" r="5.8"/>`).join('');
  const testRow = (i,y) => `
    <g transform="translate(263 ${y})">
      <rect width="179" height="36" rx="5" fill="var(--faint)"/>
      <text class="meta" x="9" y="23" data-key="test${i}"></text>
      <g data-key="ok${i}" transform="translate(159 18)">
        <circle r="9.5" fill="var(--improver)"/>
        <path d="M-4 0-1 3 5-4" stroke="var(--page)" class="route" stroke-width="2.1"/>
      </g>
    </g>`;
  const {el, select, ease, set, opacity, position, transfer, send} = crossingScene(
    figure.querySelector('#scene'), 'insight', `
      <g data-key="network">
        <g data-key="edges" stroke="var(--muted)" fill="none" opacity=".57">${edges}</g>
        <g data-key="nodes" stroke="var(--improver)" stroke-width="1.8">${nodes}</g>
      </g>
      <g data-key="prompt">
        <path d="M266 37H439V129H317L297 145V129H266Z" stroke="var(--line)" stroke-width="1.5" fill="var(--faint)"/>
        <path d="M280 51H352M360 51H384" stroke="var(--line)" class="route" stroke-width="3.5"/>
        <g class="callout" text-anchor="middle" fill="var(--body)">
          <text data-key="line1" x="352" y="81"></text>
          <text data-key="line2" x="352" y="104"></text>
        </g>
        <path data-key="underline" d="M368 110H413" stroke="var(--ochre)" class="route" stroke-width="2" pathLength="1"/>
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
            <rect x="388" y="68" width="25" height="58" fill="var(--warning)" opacity=".14" rx="3"/>
            <path d="M388 68V126M413 68V126" stroke-width="1.4" stroke="var(--warning)" stroke-dasharray="3 3"/>
          </g>
          <g stroke-width="8" class="route">
            <path data-key="carBar" d="M388 80H427" pathLength="1" stroke="var(--solver)"/>
            <path data-key="pedBar" d="M335 114H413" pathLength="1" stroke="var(--ochre)"/>
          </g>
          <circle data-key="carStart" cx="388" cy="80" r="5.2" fill="var(--solver)"/>
          <circle data-key="pedStart" cx="335" cy="114" r="5.2" fill="var(--ochre)"/>
          <path d="M327 137H431L426 133M431 137 426 141" class="route" stroke="var(--muted)" stroke-width="1.3"/>
          <text class="timing" x="271" y="142" data-key="time" fill="var(--muted)"></text>
        </g>
        <g data-key="results">${testRow(0,65)}${testRow(1,108)}</g>
      </g>
      <g data-key="pause" transform="translate(143 78)">
        <path d="M-7 5-15 11-11 1" fill="var(--ochre)"/>
        <circle r="10" fill="var(--ochre)" stroke="var(--page)" stroke-width="1.2"/>
        <path d="M-2.4-4V4M2.4-4V4" stroke-width="2.6" stroke="var(--page)"/>
      </g>
      <path data-key="both" d="M197 85 190 91 197 97" stroke-width="1.8" stroke="var(--solver)" class="route"/>`);
  const links = [...el.edges.children], neurons = [...el.nodes.children];
  const show = (node,visible) => set(node, 'display', visible ? 'inline' : 'none');
  const say = (node,str) => { if (node.textContent !== str) node.textContent = str; };

  function update(i) {
    const last = i === 4;
    figure.setAttribute('aria-label',select('A pedestrian pauses at the same crossing','同一处斑马线，行人中途停下'));
    figure.querySelector('.methods').setAttribute('aria-label',select('Representations','策略的表示方式'));
    methods.forEach((m,k) => m.setAttribute('aria-pressed', k === Math.min(i,2)));
    show(el.network,i === 0);
    show(el.prompt,i === 1);
    show(el.code,i >= 2);
    show(el.intervals,!last);
    show(el.results,last);
    show(el.both,i < 2);
    show(el.file,i >= 2);
    el.solver.textContent = select('Solver','求解器');
    el.improver.textContent = select('Improver','改进者');
    el.line1.textContent = select('“Yield to','“礼让行人。”');
    el.line2.textContent = select('pedestrians.”','');
    set(el.line1,'y',select(81,88));
    set(el.underline,'d',select('M308 110H397','M318 95H386'));
    el.carLabel.textContent = select('Car','车辆');
    el.pedLabel.textContent = select('Walker','行人');
    el.time.textContent = select('Time','时间');
    el.test0.textContent = select('Original 3 tests','原有三项测试');
    el.test1.textContent = select('Pause test','新增停步测试');
    transfer(last,['θ',select('text','指令'),select('replay','回放'),select('case','案例'),'check'][i]);
    opacity(el.gap,0);
    opacity(el.arrow,1);
  }

  function render(i,t) {
    const last = i === 4, revising = i === 3;
    const moving = last ? ease(t,.54,.78) : 0;
    // A later replay starts with the pedestrian already in the lane.
    const walk = i === 2 ? ease(t,.04,.31) : 1;
    const approach = i === 2 ? ease(t,.05,.63) : 1;
    const x = last ? 27 + 39*ease(t,.06,.4) + 96*ease(t,.76,.96)
      : i === 2 ? 25 + 61*approach : revising ? 86 : 65;
    position(x, 44 + 55*walk + 37*moving);
    const pause = walk * (1 - ease(moving,0,.22));
    opacity(el.pause,pause);
    opacity(el.forecast,(1-moving)*.86);
    set(el.forecast,'stroke-dashoffset',-Math.min(t,.7)*30);
    opacity(el.alert,i === 2 ? ease(t,.54,.69) : 0);
    opacity(el.yield,last ? ease(t,.3,.44)*(1-moving) : 0);
    opacity(el.conflict,i === 2 ? ease(t,.5,.65) : revising ? 1 : 0);
    if (i >= 2) send(t);

    say(el.sv,last && t >= .3 ? 'v4' : 'v3');
    say(el.iv,last || (revising && t >= .25) ? 'v3' : 'v2');
    say(el.left,last ? (t > .77 ? select('Crossing clear','行人已离开车道') : select('Car waits','车辆等待'))
      : walk < 1 ? select('Pedestrian first','行人先到') : select('Pedestrian pauses','行人中途停下'));
    let result;
    if (i === 0) {
      result = select('Shared weights','共享权重');
      links.forEach((line,k) => {
        const w = (1+Math.cos(12*t-k*.62))/2;
        set(line,'stroke',w>.55 ? 'var(--solver)' : 'var(--muted)');
        set(line,'stroke-width',(.9+2.4*w).toFixed(2));
      });
      neurons.forEach((circle,k) => set(circle,'fill',Math.cos(11*t-k*.57)>.3 ? 'var(--improver)' : 'var(--page)'));
    } else if (i === 1) {
      result = select('When to resume?','何时再起步？');
      set(el.underline,'stroke-dasharray',ease(t,.2,.55)+' 1');
    } else if (!last) {
      const change = revising ? ease(t,.25,.7) : 0;
      say(el.rule,change > 0 ? 'overlap()' : 'same_arrival()');
      opacity(el.carStart,revising ? 1 : ease(t,.42,.55));
      opacity(el.pedStart,revising ? 1 : ease(t,.14,.26));
      set(el.carBar,'stroke-dasharray',change+' 1');
      set(el.pedBar,'stroke-dasharray',change+' 1');
      opacity(el.carBar,change > 0 ? 1 : 0);
      opacity(el.pedBar,change > 0 ? 1 : 0);
      opacity(el.overlap,ease(change,.68,.98));
      result = change > .95 ? select('Overlap detected','检测到时间重叠')
        : change > 0 ? select('Time in the lane','占用车道的时间段')
        : !revising && t < .65 ? select('Arrival times','到达时刻') : select('Conflict missed','未发现冲突');
    } else {
      say(el.rule,'overlap()');
      opacity(el.ok0,ease(t,.35,.5));
      opacity(el.ok1,ease(t,.84,.95));
      result = t < .95 ? select('Rerunning tests','重新测试') : select('All four tests pass','四项测试都通过');
    }
    say(el.right,result);
  }
  overviewDemos.add({figure, steps, durations:[5100,5100,6300,6900,6300], render, update});
})();
