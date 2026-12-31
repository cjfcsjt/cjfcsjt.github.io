// Continue the previous crossing with a pedestrian who pauses in the lane.
(() => {
  const figure = document.getElementById('example');
  const {generate, sameArrival, overlap} = crossingTests;
  const pauseCase = generate()[3];
  const steps = [
    {
      en: ['Neural weights', 'A model can learn to wait when a pedestrian stops. Its weights alone may reveal little about which training change helped.'],
      zh: ['神经网络权重', '模型可以学会在行人中途停下时等待。但仅看权重，很难判断训练中哪项改动起了作用。']
    },
    {
      en: ['Context', '“Yield to pedestrians” conveys the intent. If someone stops in the lane, when can the car move again?'],
      zh: ['上下文', '“礼让行人”说清了意图。可行人在车道上停下时，车辆要等到什么时候才能重新起步？']
    },
    {
      en: ['A missed crossing', 'The pedestrian arrives first but stops in the lane. The code checks only whether they arrive together, so the car keeps moving.'],
      zh: ['漏掉的情形', '行人先到，却在车道上停了下来。原来的代码只检查人车是否同时到达，车辆仍会继续前行。']
    },
    {
      en: ['Testing one change', 'The Improver replays the same crossing, changing only the check. The car waits because their times in the lane overlap.'],
      zh: ['只改一处', '改进者回放同一场景，只替换判定函数。新函数发现人车占用同一段车道的时间有重叠，车辆因此让行。']
    },
    {
      en: ['Beyond this case', 'The Improver now varies how long pedestrians pause. It keeps the three original tests and adds this pause as a fourth.'],
      zh: ['从个例到方法', '改进者让测试生成程序也能改变行人的停留时长。原来的三项测试都保留，这次停步成为第四项。']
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
  const {el, select, ease, set, opacity, replay, transfer, send} = crossingScene(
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
    transfer(i >= 3,['θ',select('text','指令'),select('replay','回放'),select('check','检查'),select('tests','测试')][i]);
    opacity(el.gap,0);
    opacity(el.arrow,1);
  }

  function render(i,t) {
    const last = i === 4, revising = i === 3;
    replay(i < 2 ? .4 : t, pauseCase, i >= 3 ? overlap : sameArrival, last);
    if (i >= 2) send(t);

    say(el.sv,i >= 3 ? 'v4' : 'v3');
    say(el.iv,last ? 'v3' : 'v2');
    say(el.left,i < 2 ? select('Pedestrian pauses','行人中途停下')
      : t < .34 ? select('Pedestrian first','行人先到')
      : t < .6 ? select('Pedestrian pauses','行人中途停下')
      : last && t > .81 ? select('Crossing clear','行人已离开车道')
      : revising || last ? select('Car waits','车辆等待') : select('Car keeps moving','车辆继续前行'));
    let result;
    if (i === 0) {
      result = select('What changed?','训练中改了什么？');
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
      const change = revising ? ease(t,.31,.6) : 0;
      say(el.rule,revising ? 'overlap()' : 'same_arrival()');
      opacity(el.carStart,ease(t,.32,.43));
      opacity(el.pedStart,ease(t,.14,.26));
      set(el.carBar,'stroke-dasharray',change+' 1');
      set(el.pedBar,'stroke-dasharray',change+' 1');
      opacity(el.carBar,change > 0 ? 1 : 0);
      opacity(el.pedBar,change > 0 ? 1 : 0);
      opacity(el.overlap,ease(change,.68,.98));
      result = change > .95 ? select('Overlap detected','检测到时间重叠')
        : change > 0 ? select('Time in the lane','占用车道的时间段')
        : t < .65 ? select('Arrival times','到达时刻') : select('Conflict missed','未发现冲突');
    } else {
      say(el.rule,'vary_pause()');
      opacity(el.ok0,ease(t,.35,.5));
      opacity(el.ok1,ease(t,.84,.95));
      result = t < .95 ? select('Rerunning tests','重新测试') : select('All four tests pass','四项测试都通过');
    }
    say(el.right,result);
  }
  overviewDemos.add({figure, steps, durations:[5100,5100,6500,6500,6300], render, update});
})();
