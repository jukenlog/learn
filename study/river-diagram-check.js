(() => {
  'use strict';

  // The confirmed lesson 11 sketches show given conditions only.
  const diagrams = {
    '例題1・類題1': [["A地点（上流）","B地点（下流）"], "45 km"],
    '例題2・類題2': [["A地点","B地点"], "30 km"],
    '例題3・類題3': [["A町（上流）","B町（下流）"], ""],
    '例題4・類題4': [["P地点（下流）","Q地点（上流）"], "6 km"],
    '基本問題1': [["A地点（下流）","B地点（上流）"], ""],
    '基本問題2': [["A地点","B地点"], "60 km"],
    '基本問題3': [["A地点","B地点"], "4200 m"],
    '基本問題4': [["A地点","B地点"], "30 km"],
    '基本問題5': [["A町（上流）","B町（下流）"], ""],
    '基本問題6': [["上流","下流"], "48 km"],
    '基本問題7': [["A地点（下流）","B地点（上流）"], "24 km"],
    '基本問題8': [["A地点（下流）","B地点（上流）"], "600 m"],
    '基礎演習1': [["A地点（上流）","B地点（下流）"], "960 m"],
    '基礎演習2': [["A地点","B地点"], "48 km"],
    '基礎演習3': [["下流","上流"], ""],
    '基礎演習4': [["P地点（下流）","Q地点（上流）"], "30 km"],
    '練習問題1': [["A町（上流）","B町（下流）"], "4.2 km"],
    '練習問題2': [["A地点（上流）","C地点（出会い）","B地点（下流）"], "AB間：20 km"],
    '練習問題3': [["P地点（上流）","Q地点（下流）"], "32 km"],
    '練習問題4': [["P町（上流）","Q町（下流）"], "24 km"],
    '練習問題5': [["A地点（上流）","B地点（下流）"], "5 km"],
    '練習問題6': [["A地点（上流）","B地点（下流）"], ""],
    '練習問題7': [["A地点（上流）","B地点（下流）"], ""],
    '標準演習1': [["A地点（下流）","B地点（上流）"], "36 km"],
    '標準演習2': [["A地点（下流）","B地点（上流）"], "60 km"],
    '標準演習3': [["P町","Q町"], "36 km"],
    '標準演習4': [["A地点（上流）","B地点（下流）"], "35 km"],
    '標準演習5': [["A地点（下流）","C地点","B地点（上流）"], ""],
    'チャレンジ1': [["A地点（下流）","B地点（上流）"], ""],
  };

  const flow = {
    '例題1・類題1': '4km/h', '例題4・類題4': '40m/分',
    '基本問題1': '2.4km/h', '基本問題5': '2.5km/h',
    '基本問題8': '分速 16 m', '基礎演習1': '分速 40 m',
    '基礎演習3': '1.5km/h', '基礎演習4': '2km/h',
    '練習問題6': '2km/h',
  };
  // Only movements described by the problem text or directly shown in its graph.
  // A missing direction uses a factual route or time label without a river arrow.
  const movements = {
    '例題1・類題1': {down:''},
    '例題2・類題2': {up:'A→B 1時間', returnToA:'戻るまで３時間', noCurrent:true},
    '例題3・類題3': {up:'小型：105分', down:'小型：90分', downFirst:true, secondTrip:['大型：84分', '大型：70分'],
      below:['大型：上りのときの流れは下りのときの1.4倍']},
    '例題4・類題4': {breakdown:{drift:'40m/分', elapsed:'全体で90分'}},
    '基本問題1': {up:'3時間45分'},
    '基本問題2': {up:'A→B 4時間', down:'B→A 2時間30分', noCurrent:true},
    '基本問題3': {up:'P：A→B 28分', down:'Q：B→A 同時に出発', noCurrent:true},
    '基本問題4': {up:'A→B 5時間', down:'戻るまで8時間', noCurrent:true},
    '基本問題5': {up:'2時間', down:'1時間30分', downFirst:true},
    '基本問題6': {up:'6時間', down:'4時間', downFirst:true, lowerCurrent:'上りのときは下りのときの2/3'},
    '基本問題7': {breakdown:{drift:'1時間'}, below:['ふだん　A→B 3時間 ／ B→A 1時間30分']},
    '基本問題8': {up:'30分', drift:''},
    '練習問題1': {
      arrows: [
        [.08,.33,'（1）P：70分','motion',0], [.92,.67,'P：42分','motion',1],
        [.52,.23,'（2）Q：22分30秒','motion',2], [.52,.81,'P：40分','motion',3],
      ],
      station: [.52,'すれ違い',2,3],
      below: ['（2）の２つの時間は、すれ違ってからそれぞれの町に着くまで'],
    },
    '練習問題2': {up:'Q',down:'P',partialDistance:'AC間：12km'},
    '練習問題3': {
      arrows: [
        [.10,.47,'B','motion',0], [.90,.47,'A：1時間','motion',1],
        [.47,.14,'A：36分','motion',2],
      ],
      station: [.47,'１回目の出会い',0,2],
    },
    '練習問題4': {
      arrows: [
        [.92,.67,'（1）2時間','motion',0], [.08,.33,'3時間','motion',1],
        [1,.60,'（2）','powered-path',2], [.60,0,'','flow',3],
      ],
      station: [.60,'停止',2,3],
      extra:['（2）は全体で4時間30分'],
    },
    '練習問題5': {
      arrows: [
        [.08,.33,'みのる','motion',0], [.92,.67,'しゅう','motion',1],
        [.53,.27,'（2）10分後にこぐのをやめる','flow',2],
      ],
    },
    '練習問題6': {up:'③',down:'④',extra:['往復：5時間15分']},
    '練習問題7': {
      arrows: [
        [.92,.67,'兄：20分','motion',0], [.08,.33,'兄：30分','motion',1],
        [.08,.33,'弟：40分','motion',2],
      ],
    },
    '基礎演習1': {up:'',down:''},
    '基礎演習2': {
      up:'A→B 8時間', down:'戻るまで14時間', noCurrent:true,
      arrows:[ [.92,.67,'（4）けんと：Bから同時に出発','motion',0] ],
    },
    '基礎演習3': {up:'4時間',down:'3時間',lowerCurrent:'別の日はいつもの1/3'},
    '基礎演習4': {breakdown:{drift:'2km/h',elapsed:'予定より35分遅れ'}},
    '標準演習1': {up:'3時間',down:'4時間（速さを2/5に変更）'},
    '標準演習2': {breakdown:{drift:'30分'},below:['ふだんのA→B：3時間']},
    '標準演習3': {
      noCurrent:true,
      arrows:[
        [.08,.33,'A：8:00にP、12:00にQ','motion',0], [.92,.67,'A：15:00にP','motion',1],
        [.92,.67,'B：8:00にQ、10:24にP','motion',2], [.08,.33,'B','motion',3],
      ],
    },
    '標準演習4': {
      arrows:[
        [.10,.50,'Q','motion',0], [.90,.50,'P','motion',1],
      ],
      station:[.5,'2時間30分後に出会う',0,1],
      extra:['←の速さは→の速さの、Pは5倍、Qは3倍'],
    },
    '標準演習5': {
      arrows:[
        [.08,.36,'8分後にCを通過','motion',0], [.91,.30,'50分後にCに到着','motion',1],
        [.30,0,'70分後にAに到着','flow',2],
      ],
      station:[.30,'Cで停止',0,2],
      useStationInsteadOfMiddle:true,
    },
    'チャレンジ1': {
      up:'1時間40分',down:'1時間',
      secondScene:{
        points:['C地点','D地点'],
        arrows:[
          [.08,.55,'24分','motion',0], [.55,.90,'','motion',0],
          [.90,.08,'浮き輪と同時にCに到着','motion',1],
          [.55,.08,'浮き輪','flow',2],
        ],
        station:[.55,'出会い',0,2],
        noCurrent:true,
      },
    },
  };
  // [unit, rows]; each row is [case label, 上, 下, 静, 流].
  // A blank means the problem does not give that speed as a number.
  const givenTables = {
    '例題1・類題1': ['km/h', [['', '', '', '14', '4']]],
    '例題3・類題3': ['m/分', [['小型', '', '', '260', ''], ['大型', '', '', '', '']]],
    '例題4・類題4': ['m/分', [['', '', '', '160', '40']]],
    '基本問題1': ['km/h', [['', '', '', '12', '2.4']]],
    '基本問題3': ['m/分', [['P', '', '', '200', ''], ['Q', '', '', '150', '']]],
    '基本問題5': ['km/h', [['', '', '', '', '2.5']]],
    '基本問題8': ['m/分', [['', '', '', '40', '16']]],
    '基礎演習1': ['m/分', [['', '', '', '200', '40']]],
    '基礎演習2': ['km/h', [['グラフ', '', '', '', ''], ['けんと', '', '', '2', '']]],
    '基礎演習3': ['km/h', [['いつも', '', '', '', '1.5'], ['別の日', '', '', '', '']]],
    '基礎演習4': ['km/h', [['', '', '', '14', '2']]],
    '練習問題2': ['km/h', [['P', '', '', '16', ''], ['Q', '', '', '14', '']]],
    '練習問題3': ['', [['A・B', '', '', '', '']], 'AとBの「静」は同じ速さ'],
    '練習問題5': ['km/h', [['共通', '', '', '10', '']]],
    '練習問題6': ['km/h', [['', '', '', '', '2']]],
    '標準演習2': ['km/h', [['', '', '', '22', '']]],
    'チャレンジ1': ['km/h', [['', '', '', '8', '']]],
  };
  const intermediate = {
    '例題4・類題4': ['R', .59],
    '練習問題2': ['C', .60],
    '基礎演習4': ['R', .61],
    '標準演習5': ['C', .30],
  };

  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

  function describe(places, distance, route, current) {
    return [
      places.join('と'), distance,
      route.up && '右向き：' + route.up, route.down && '左向き：' + route.down,
      route.returnToA, route.drift, current,
      ...(route.arrows || []).map(([from,to,label]) =>
        label && (from < to ? '右向き：' : '左向き：') + label),
      ...(route.secondTrip || []),
      route.breakdown && '故障前、流されている間、修理後の順。' + route.breakdown.drift,
      route.breakdown?.elapsed, route.lowerCurrent,
      ...(route.neutral || []), ...(route.extra || []), ...(route.below || []),
    ].filter(Boolean).join('。');
  }

  function drawing(key, [places, distance], i, route = movements[key]) {
    const endpoints = [places[0], places.at(-1)].map(place => place.split('（')[0]);
    const flipped = places[0].includes('上流');
    if (flipped) endpoints.reverse();
    const [left, right] = endpoints;

    const bank = (x, offset) => 144 + offset - (x - 62) * .109;
    const slope = Math.atan(-.109) * 180 / Math.PI;
    const x1 = 112, x2 = 648;
    const position = fraction => x1 + (x2 - x1) * fraction;
    const arrowLength = (x2 - x1) / 4;
    const line = (from, to, offset, style, arrow = '') =>
      `<path class="${style}" d="M${from} ${bank(from, offset)} L${to} ${bank(to, offset)}" ${arrow ? `marker-end="url(#${arrow}-${i})"` : ''}/>`;
    const text = (x, y, value, style, anchor = 'start') =>
      `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${style}">${esc(value)}</text>`;
    const slopedText = (x, offset, value, style, anchor) => {
      const y = bank(x, offset);
      return `<g transform="rotate(${slope} ${x} ${y})">${text(x, y, value, style, anchor)}</g>`;
    };
    const arrow = (toRight, offset, label, style, type, from) => {
      const to = from + (toRight ? arrowLength : -arrowLength);
      const inset = toRight ? 4 : -4;
      return line(from, to, offset, style, type) +
        (label ? slopedText(from + inset, offset - 10, label, style + '-label', toRight ? 'start' : 'end') : '');
    };
    const flowLabel = flow[key] || '';
    const middle = intermediate[key];
    const middleX = middle ? x1 + (x2 - x1) * (flipped ? 1 - middle[1] : middle[1]) : null;
    const meet = key === '練習問題2';
    const upStart = meet ? middleX - arrowLength : x1 + 44;
    const downStart = meet ? middleX + arrowLength : x2 - 48;
    let offset = 48;

    const content = [];
    if (route.breakdown) {
      const restartX = 274;
      const stopX = middleX ?? 445;
      const stationGuide = (x, first, last) =>
        `<path class="guide" d="M${x} ${bank(x,first)}V${bank(x,last)}"/>`;
      content.push(
        stationGuide(stopX, 35, 112),
        stationGuide(restartX, 87, 154),
        line(x1, stopX, 58, 'powered-path', 'powered'),
        line(stopX, restartX, 99, 'flow', 'flow'),
        line(restartX, x2, 139, 'powered-path', 'powered'),
        slopedText(stopX, 29, 'R（故障）', 'powered-label', 'middle'),
        slopedText(restartX, 169, 'S（直る）', 'river-label', 'middle'),
        slopedText(stopX - 7, 89, route.breakdown.drift, 'flow-label', 'end'),
        ...(route.breakdown.elapsed ? [slopedText(x2, 169, route.breakdown.elapsed, 'river-label', 'end')] : []),
      );
      offset = 189;
    }
    function addTrip(up, down) {
      const legs = [[true, up, upStart], [false, down, downStart]];
      if (route.downFirst) legs.reverse();
      for (const [toRight, label, start] of legs) {
        if (label === undefined) continue;
        content.push(arrow(toRight, offset, label, 'motion', 'boat', start));
        offset += 50;
      }
    }
    addTrip(route.up, route.down);
    if (route.secondTrip) addTrip(...route.secondTrip);
    const firstAdditionalLane = offset;
    if (route.arrows) {
      const lengthBetweenLanes = 47;
      const laneY = lane => firstAdditionalLane + lane * lengthBetweenLanes;
      if (route.station) {
        const [fraction, , firstLane, lastLane] = route.station;
        const x = position(fraction);
        content.push(`<path class="guide" d="M${x} ${bank(x,laneY(firstLane)-12)}V${bank(x,laneY(lastLane)+16)}"/>`);
      }
      for (const [from, to, label, style, lane] of route.arrows) {
        const start = position(from);
        const end = position(to);
        const toRight = start < end;
        const y = laneY(lane);
        const mark = style === 'flow' ? 'flow' : style === 'powered-path' ? 'powered' : 'boat';
        content.push(line(start, end, y, style, mark));
        if (label) {
          let x = start + (toRight ? 4 : -4);
          let align = toRight ? 'start' : 'end';
          // A leftward arrow starting at C has room for its label on the right.
          if (!toRight && from <= .31) { x = start + 8; align = 'start'; }
          content.push(slopedText(x, y - 10, label, style === 'flow' ? 'flow-label' : 'motion-label', align));
        }
      }
      const lastLane = Math.max(...route.arrows.map(([, , , , lane]) => lane));
      offset = laneY(lastLane) + 46;
    }
    if (Object.hasOwn(route, 'drift')) {
      const start = middleX ?? 512;
      content.push(arrow(false, offset, route.drift, 'flow', 'flow', start));
      offset += 41;
    }
    for (const label of [...(route.neutral || []), ...(route.extra || [])]) {
      content.push(slopedText(128, offset, label, 'river-label', 'start'));
      offset += 32;
    }
    if (route.returnToA) {
      content.push(arrow(false, offset + 9, route.returnToA, 'motion', 'boat', downStart));
      offset += 42;
    }
    const riverWidth = Math.max(104, offset - 4);

    function marker(x, place) {
      if (place === '上流' || place === '下流') return '';
      return `<path class="guide" d="M${x} ${bank(x, riverWidth)}v20"/>` +
        `<circle class="point" cx="${x}" cy="${bank(x, riverWidth)}" r="3.8"/>` +
        text(x, bank(x, riverWidth + 38), place, 'place', 'middle');
    }

    const distanceGapBelowBank = route.station || route.partialDistance ? 63 : 41;
    const distanceOffset = riverWidth + distanceGapBelowBank;
    const belowOffset = distance ? distanceOffset + 32 : riverWidth + 60;
    const extraHeight = Math.max(
      route.lowerCurrent ? 106 : 0,
      route.below ? (belowOffset - riverWidth + 16 + 26 * (route.below.length - 1)) : 0,
    );
    const diagramHeight = bank(x1, riverWidth + Math.max(extraHeight, route.station || route.partialDistance ? 82 : distance ? 64 : 48));
    const partialDistance = route.partialDistance && middleX ? [
      line(middleX + 6, x2 - 7, riverWidth + 35, 'guide'),
      slopedText((middleX + x2) / 2, riverWidth + 29, route.partialDistance, 'distance-label', 'middle'),
    ].join('') : '';
    const distanceGap = distance ? Math.max(54, distance.length * 6 + 14) : 0;
    const distanceLine = distance ? [
      line(x1 + 33, 380 - distanceGap, distanceOffset, 'guide'),
      slopedText(380, distanceOffset + 6, distance, 'distance-label', 'middle'),
      line(380 + distanceGap, x2 - 30, distanceOffset, 'guide'),
    ].join('') : '';
    return `<svg viewBox="0 38 760 ${diagramHeight - 38}" role="img" aria-labelledby="river-title-${i} river-description-${i}">
      <title id="river-title-${i}">${esc(key.replace(/^例題\d+・/, ''))}の川の図</title>
      <desc id="river-description-${i}">${esc(describe(places, distance, route, flowLabel))}</desc>
      <defs>
        <marker id="flow-${i}" orient="auto" markerWidth="10" markerHeight="10" refX="10" refY="5" viewBox="0 0 10 10"><path fill="#215fa2" d="M0 0l10 5-10 5 3-5z"/></marker>
        <marker id="boat-${i}" orient="auto" markerWidth="10" markerHeight="10" refX="10" refY="5" viewBox="0 0 10 10"><path fill="#222e39" d="M0 0l10 5-10 5 3-5z"/></marker>
        <marker id="powered-${i}" orient="auto" markerWidth="10" markerHeight="10" refX="10" refY="5" viewBox="0 0 10 10"><path fill="#a8461e" d="M0 0l10 5-10 5 3-5z"/></marker>
      </defs>
      <path class="water" d="M62 ${bank(62,0)}L698 ${bank(698,0)}L698 ${bank(698,riverWidth)}L62 ${bank(62,riverWidth)}Z"/>
      ${line(62,698,0,'bank')}
      ${line(62,698,riverWidth,'bank')}
      ${route.neutral || route.noCurrent ? '' : arrow(false,-25,flowLabel,'flow','flow',535)}
      ${content.join('')}
      ${marker(x1,left)}
      ${marker(x2,right)}
      ${middle && !route.breakdown && !route.useStationInsteadOfMiddle ? marker(middleX,middle[0]) : ''}
      ${route.station ? marker(position(route.station[0]),route.station[1]) : ''}
      ${partialDistance || ''}
      ${distanceLine}
      ${(route.below || []).map((label, j) =>
        slopedText(128, belowOffset + j * 26, label, 'river-label', 'start')).join('')}
      ${route.lowerCurrent ? arrow(false, riverWidth + 91, route.lowerCurrent, 'flow', 'flow', 560) : ''}
    </svg>`;
  }

  function table(key) {
    const [unit, rows, note] = givenTables[key] || ['', [['', '', '', '', '']]];
    const named = rows.some(([label]) => label);
    const head = ['上', '下', '静', '流']
      .map(title => `<th scope="col">${title}</th>`).join('');
    const body = rows.map(([label, ...values]) =>
      `<tr>${named ? `<th scope="row">${esc(label)}</th>` : ''}${values.map(value => `<td>${esc(value)}</td>`).join('')}</tr>`
    ).join('');
    return `<div class="river-table-wrap"><div>
      <table class="river-table" aria-label="上下静流の表">
        ${unit ? `<caption>${esc(unit)}</caption>` : ''}
        <thead><tr>${named ? '<th scope="col" aria-label="対象"></th>' : ''}${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
      ${note ? `<p class="river-table-note">${esc(note)}</p>` : ''}
    </div></div>`;
  }

  let nextDiagramId = 0;
  window.createRiverDiagramCheck = (key, onConfirm) => {
    const [unit, label] = key.split('|');
    if (unit !== '6u-11' || !Object.hasOwn(diagrams, label)) return null;

    const id = ++nextDiagramId;
    const route = movements[label];
    const section = document.createElement('section');
    section.className = 'river-diagram-check';
    section.innerHTML = `
      <h4>自分が書いた図とくらべてみよう</h4>
      <p>地点、進む向き、問題文にある数が書けているか見てみよう。</p>
      <figure class="river-diagram">
        <figcaption>
          <span>図の例（長さや位置は目安）</span>
          <button type="button" class="river-diagram-zoom" aria-controls="river-viewport-${id}" aria-pressed="false">図を拡大</button>
        </figcaption>
        <div class="river-diagram-viewport" id="river-viewport-${id}" role="region" aria-label="見比べ用の図">
          <div class="river-diagram-art">
            ${drawing(label, diagrams[label], id)}
            ${route.secondScene ? `<div class="river-diagram-second-scene">
              <p>（2）</p>
              ${drawing(label, [route.secondScene.points, ''], 'second-' + id, route.secondScene)}
            </div>` : ''}
            ${table(label)}
          </div>
        </div>
      </figure>
      <button type="button" class="river-diagram-confirm">図を書いた／直した</button>`;

    const viewport = section.querySelector('.river-diagram-viewport');
    const zoom = section.querySelector('.river-diagram-zoom');
    zoom.addEventListener('click', () => {
      const expanded = viewport.classList.toggle('river-diagram-enlarged');
      zoom.setAttribute('aria-pressed', String(expanded));
      zoom.textContent = expanded ? '拡大を戻す' : '図を拡大';
      viewport.tabIndex = expanded ? 0 : -1;
      if (!expanded) viewport.scrollLeft = 0;
    });
    section.querySelector('.river-diagram-confirm').addEventListener('click', onConfirm, {once: true});
    return section;
  };
})();
