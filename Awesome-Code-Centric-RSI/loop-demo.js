// Replay the revision in the overview. Outcomes illustrate a controlled example.
(() => {
  const figure = document.getElementById('loop');
  const nav = figure.querySelector('.loop-nav');
  const stages = [...nav.querySelectorAll('button')];
  const compare = figure.querySelector('.loop-compare');
  const choices = [...compare.querySelectorAll('button')];
  const reuse = document.getElementById('reuse');
  const duration = document.getElementById('pause-duration');
  const pauseTime = document.getElementById('pause-time');
  const decision = document.getElementById('pause-decision');
  const verdict = document.getElementById('loop-verdict');
  const steps = [
    {
      en:['What should change?', 'The pedestrian arrives first but stops in the lane. The Improver proposes checking for overlapping time intervals and adding this case to the tests.'],
      zh:['要改哪里？','行人先到，却在车道上停下了。改进者建议检查人车占用车道的时间是否重叠，并把这次停步加入测试。']
    },
    {
      en:['Which version yields?', 'Both versions pass the original three tests. On the fourth, only v4 waits for the pedestrian to leave the lane.'],
      zh:['哪个版本会让行？','两版求解器都通过了原来的三项测试。第四项测试中，只有 v4 会等行人离开车道。']
    },
    {
      en:['Why did the car yield?', 'Switch only the check on the same replay. The arrival times differ, but the pedestrian is still in the lane when the car would enter it.'],
      zh:['为什么这次让行了？','回放同一场景，只切换判定函数。人车到达时刻不同，但车辆即将进入斑马线时，行人还在车道上。']
    },
    {
      en:['What carries over?', 'The Solver keeps the overlap check. The Improver now generates tests on both sides of the car’s arrival at 6 s. Try pauses of 1 s and 3 s.'],
      zh:['下一轮保留了什么？','求解器保留时间重叠的判断。改进者以车辆预计抵达的第 6 秒为界，在两侧生成测试。试试让行人分别停留 1 秒和 3 秒。']
    }
  ];
  const {generate, sameArrival, overlap} = crossingTests;
  const cases = generate();
  const score = (rule, tests = cases) => tests.filter(c => rule(c) === c.shouldWait).length;
  const scores = [score(sameArrival),score(overlap)];
  const mark = (key,x,y,passed) => `
    <g transform="translate(${x} ${y})" data-key="${key}">
      <circle r="8.3" fill="var(--${passed ? 'improver' : 'warning'})"/>
      <path class="route" d="${passed ? 'M-4 0-1 3 4.5-3' : 'M-3-3 3 3M3-3-3 3'}" stroke="var(--page)" stroke-width="1.95"/>
    </g>`;
  const row = (test,i) => `
    <g transform="translate(263 ${53+24*i})">
      <rect width="180" height="23" rx="3" fill="${i === 3 ? 'var(--wash)' : 'var(--faint)'}"/>
      <text data-key="case${i}" class="table-label" x="5" y="16"></text>
      ${mark('old'+i,122,11.5,sameArrival(test) === test.shouldWait)}${mark('new'+i,162,11.5,overlap(test) === test.shouldWait)}
    </g>`;
  const {el, set, opacity, select:local, ease, replay, transfer, send} = crossingScene(
    figure.querySelector('#loop-scene'), 'loop', `
      <g data-key="pause" transform="translate(142 76)">
        <path d="M-7 5-15 11-11 1" fill="var(--ochre)"/>
        <circle r="10" fill="var(--ochre)" stroke="var(--page)" stroke-width="1.2"/>
        <path d="M-2.4-4V4M2.4-4V4" stroke-width="2.6" stroke="var(--page)"/>
      </g>
      <g data-key="proposal" transform="translate(263 29)">
        <rect width="180" height="119" rx="5" fill="var(--faint)" stroke="var(--line)"/>
        <text data-key="checkLabel" x="9" y="18" class="table-label" fill="var(--muted)"></text>
        <text x="9" y="39" class="code" fill="var(--warning)">− same_arrival()</text>
        <g data-key="replacement">
          <text x="9" y="60" class="code" fill="var(--improver)">+ overlap()</text>
        </g>
        <path d="M8 72H172" stroke="var(--line)"/>
        <text data-key="suiteLabel" x="9" y="89" class="table-label" fill="var(--muted)"></text>
        <text data-key="testPatch" x="9" y="109" class="code" fill="var(--improver)">+ replay(pause)</text>
      </g>
      <g data-key="evaluation">
        <rect data-key="versionHighlight" x="367" y="29" width="36" height="21" rx="5" fill="var(--wash)"/>
        <g class="table-head" fill="var(--solver)" text-anchor="middle">
          <text x="385" y="44">v3</text><text x="425" y="44">v4</text>
        </g>
        <text class="table-label" data-key="testLabel" x="268" y="44" fill="var(--muted)"></text>
        ${cases.map(row).join('')}
      </g>
      <g data-key="attribution">
        <rect x="263" y="29" width="180" height="119" rx="5" fill="var(--faint)"/>
        <rect x="263" y="29" width="180" height="27" rx="5" fill="var(--wash)"/>
        <text data-key="function" class="code" x="353" y="47" fill="var(--improver)" text-anchor="middle"></text>
        <g class="table-label">
          <text x="269" y="79" data-key="carLabel" fill="var(--solver)"></text>
          <text x="269" y="112" data-key="personLabel" fill="var(--ochre)"></text>
          <text x="269" y="140" data-key="timeLabel" fill="var(--muted)"></text>
        </g>
        <path d="M326 74H431M326 107H431" stroke-width="2" stroke="var(--line)"/>
        <path d="M326 135H431L426 131M431 135 426 139" class="route" stroke="var(--muted)" stroke-width="1.3"/>
        <g data-key="bars">
          <rect x="386" y="62" width="30" height="58" fill="var(--warning)" opacity=".15"/>
          <path d="M386 62V120M416 62V120" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="3 3"/>
          <g stroke-width="8" class="route">
            <path d="M386 74H426" stroke="var(--solver)"/>
            <path d="M336 107H416" stroke="var(--ochre)"/>
          </g>
        </g>
        <circle cx="386" cy="74" r="5" fill="var(--solver)"/>
        <circle cx="336" cy="107" r="5" fill="var(--ochre)"/>
      </g>
      <g data-key="retained" transform="translate(263 29)">
        <rect width="180" height="119" rx="5" fill="var(--faint)"/>
        <rect width="180" height="29" rx="5" fill="var(--wash)"/>
        <text x="90" y="19" text-anchor="middle" class="code" fill="var(--improver)">vary_pause()</text>
        <text data-key="earlier" class="table-label" x="9" y="52"></text>
        <text data-key="pauseValue" x="9" y="80" class="table-head" fill="var(--improver)"></text>
        <path d="M8 92H172" stroke="var(--line)"/>
        <text data-key="runner" class="table-label" x="9" y="110" fill="var(--muted)"></text>
        ${mark('originalOK',160,47,true)}${mark('pauseOK',160,75,true)}
      </g>`);
  const panels = [el.proposal,el.evaluation,el.attribution,el.retained];
  const say = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  const show = (node, visible) => set(node,'display',visible ? 'inline' : 'none');
  const version = (v) => say(el.sv,'v'+v);
  let nextCases;
  function update(i) {
    reuse.hidden = i !== 3;
    if (i === 3) {
      nextCases = generate(Number(duration.value));
      pauseTime.value = duration.value + local(' s',' 秒');
      duration.setAttribute('aria-valuetext',pauseTime.value);
      const exit = nextCases[3].walker[1];
      say(el.pauseValue,local('Lane clear at '+exit+' s','第 '+exit+' 秒离开车道'));
      decision.textContent = overlap(nextCases[3]) ? local('Car waits','车辆让行') : local('Lane clear, car proceeds','行人已离开，车辆通过');
    }
    panels.forEach((panel,j) => show(panel,i === j));
    stages.forEach((btn,j) => btn.setAttribute('aria-pressed',i === j));
    nav.setAttribute('aria-label',local('Replay a stage','回放一个阶段'));
    compare.hidden = i !== 2;
    compare.setAttribute('aria-label',local('Hold the scene fixed and switch the check','固定场景，切换检查规则'));
    say(el.solver,local('Solver','求解器'));
    say(el.improver,i === 2 ? local('Conflict check','冲突检查') : local('Improver','改进者'));
    say(el.iv,['v2','v2','','v3'][i]);
    say(el.checkLabel,local('Solver check','求解器的检查规则'));
    say(el.suiteLabel,local('Improver tests','改进者的测试'));
    say(el.testLabel,local('Test case','测试场景'));
    local(['Pedestrian first','Simultaneous','Car first','Midway pause'],['行人先到','同时到达','车辆先到','中途停步'])
      .forEach((name,j) => say(el['case'+j],name));
    say(el.carLabel,local('Car','车辆'));
    say(el.personLabel,local('Walker','行人'));
    say(el.timeLabel,local('Time','时间'));
    say(el.earlier,local('Original 3 cases','原有三种场景'));
    transfer(i === 0 || i === 3,local(['patch','test','replay','reuse'],['提案','测试','回放','复用'])[i]);
    show(el.gap,false);
    show(el.file,i !== 2);
    if (i !== 2) verdict.textContent = '';
  }

  function render(i,t) {
    if (i !== 2) send(t);
    if (i === 0) {
      version(3);
      replay(Math.min(1,.38+1.28*t),cases[3],sameArrival);
      opacity(el.replacement,ease(t,.2,.37));
      opacity(el.testPatch,ease(t,.45,.62));
      say(el.left,local('Missed conflict','漏掉的冲突'));
      say(el.right,local('Proposed edits','候选修改'));
    } else if (i === 1) {
      const revised = t >= .5;
      version(revised ? 4 : 3);
      replay(revised ? 2*t-1 : 2*t,cases[3],revised ? overlap : sameArrival);
      set(el.versionHighlight,'x',revised ? 407 : 367);
      for (let j=0;j<4;j++) {
        const start = [.04,.11,.18,.34][j];
        opacity(el['old'+j],ease(t,start,start+.07));
        opacity(el['new'+j],ease(t,.5+start,.57+start));
      }
      say(el.left,revised ? local('Revised Solver','修改后的求解器') : local('Original Solver','原求解器'));
      say(el.right,t>.91 ? local(scores.map(n => n+' of '+cases.length).join(' → '),'通过 '+scores.join(' 项 → ')+' 项') : local('Trajectory replay','仿真轨迹回放'));
    } else if (i === 2) {
      const revised = t >= .5;
      const u = revised ? 2*t-1 : 2*t;
      replay(u,cases[3],revised ? overlap : sameArrival);
      say(el.sv,'');
      show(el.bars,revised);
      say(el.function,revised ? 'overlap()' : 'same_arrival()');
      say(el.right,revised ? local('Intervals overlap','时间段重叠') : local('Different arrivals','到达时刻不同'));
      say(el.left,u<.56 ? local('Same approach','初始条件相同') :
        revised ? local('Car waits','车辆让行') : local('Car keeps moving','车辆继续前行'));
      choices.forEach((btn,j) => set(btn,'aria-pressed',j === Number(revised)));
    } else {
      // The revised generator supplies all four tests for the next candidate.
      const next = t >= .46;
      if (next) {
        say(el.solver,local('Next candidate','下一版求解器'));
        say(el.sv,'');
        replay((t-.46)/.54,nextCases[3],overlap,true);
      } else {
        say(el.solver,local('Solver','求解器'));
        version(4);
        replay(.59,cases[3],overlap);
      }
      say(el.left,!next ? 'overlap()' : t < .84 ? local('Automatic replay','自动回放')
        : overlap(nextCases[3]) ? local('Wait, then go','让行后通过') : local('Lane already clear','车道已空，可通过'));
      say(el.right,next ? local('Next round','下一轮') : local('Saved for reuse','保留到后续轮次'));
      say(el.runner,!next ? local('Saved','已保存') :
        t<.96 ? local('Running tests…','正在测试…') : nextCases[3].shouldWait
          ? local('Expected · WAIT','预期行为 · 等待') : local('Expected · GO','预期行为 · 通过'));
      opacity(el.originalOK,ease(t,.5,.6));
      opacity(el.pauseOK,ease(t,.91,.97));
    }
  }

  const player = overviewDemos.add({
    figure, steps, durations:[6200,8200,9000,7600], render, update, prefix:'loop-'
  });
  duration.addEventListener('input',() => player.jump(3));
  choices.forEach((button,i) => button.addEventListener('click',() => {
    player.jump(2,i ? 1 : .4999);
    verdict.textContent = el.function.textContent + ' ' + el.right.textContent + ' ' + el.left.textContent;
  }));
})();
