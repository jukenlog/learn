(() => {
  'use strict';

  // Values are ordered as upstream, downstream, still water, and current.
  const tables = {
    '例題1・類題1': ['時速（km）', 10, 18, 14, 4],
    '例題2・類題2': ['時速（km）', 15, 30, 22.5, 7.5],
    '例題3・類題3': ['小型船・分速（m）', 240, 280, 260, 20],
    '例題4・類題4': ['エンジンが動くとき・分速（m）', 120, 200, 160, 40],
    '基本問題1': ['時速（km）', 9.6, 14.4, 12, 2.4],
    '基本問題2': ['時速（km）', 15, 24, 19.5, 4.5],
    '基本問題3': ['船P・分速（m）', 150, 250, 200, 50],
    '基本問題4': ['時速（km）', 6, 10, 8, 2],
    '基本問題5': ['時速（km）', 15, 20, 17.5, 2.5],
    '基本問題6': ['時速（km）。上り・下りは実際の速さ、「流れ」は下りのときの速さ。', 8, 12, 9.6, 2.4],
    '基本問題7': ['エンジンが動くとき・時速（km）', 8, 16, 12, 4],
    '基本問題8': ['こいでいるとき・分速（m）', 24, 56, 40, 16],
    '基礎演習1': ['分速（m）', 160, 240, 200, 40],
    '基礎演習2': ['グラフにある船・時速（km）', 6, 8, 7, 1],
    '基礎演習3': ['流れが変わる前・時速（km）', 9, 12, 10.5, 1.5],
    '基礎演習4': ['故障していないとき・時速（km）', 12, 16, 14, 2],
    '練習問題1': ['船P・分速（m）', 60, 100, 80, 20],
    '練習問題2': ['P船・時速（km）', 14, 18, 16, 2],
    '練習問題3': ['船A・時速（km）', 12, 20, 16, 4],
    '練習問題4': ['エンジンが動くとき・時速（km）', 8, 12, 10, 2],
    '練習問題5': ['こいでいるとき・時速（km）。問題の条件から決められない速さは「？」。', null, null, 10, null],
    '練習問題6': ['時速（km）', 12, 16, 14, 2],
    '練習問題7': ['兄のボート・最も簡単な整数の比', 4, 6, 5, 1],
    '標準演習1': ['（2）船の速さを変えない場合・時速（km）', 12, 18, 15, 3],
    '標準演習2': ['故障していないとき・時速（km）', 20, 24, 22, 2],
    '標準演習3': ['船A・時速（km）', 9, 12, 10.5, 1.5],
    '標準演習4': ['船P・時速（km）', 2, 10, 6, 4],
    '標準演習5': ['最も簡単な整数の比', 5, 9, 7, 2],
    'チャレンジ1': ['船・時速（km）', 6, 10, 8, 2],
  };
  const fields = ['上り', '下り', '静水時', '流れ'];
  const isNumber = value => /^\d+(?:\.\d+)?$/.test(value);

  const settingKey = 'shinen-river-speed-check-enabled-v1';
  let enabled = true;
  try {
    enabled = localStorage.getItem(settingKey) !== 'false';
  } catch {}

  const parent = document.querySelector('.parent-settings');
  if (parent) {
    const label = document.createElement('label');
    label.className = 'external-toggle river-speed-setting';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = enabled;
    label.append(toggle, document.createTextNode('第11回の図と上下静流のチェックを使う'));
    const section = document.createElement('div');
    const note = document.createElement('p');
    note.textContent = '次に開く答え画面から適用します。';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.hidden = true;
    section.append(label, note, status);
    parent.insertBefore(section, parent.querySelector('.parent-report-settings'));
    toggle.addEventListener('change', () => {
      enabled = toggle.checked;
      try {
        localStorage.setItem(settingKey, String(enabled));
        status.hidden = true;
      } catch {
        status.textContent = '設定を保存できません。このページを開いている間だけ有効です。';
        status.hidden = false;
      }
    });
    window.addEventListener('storage', event => {
      if (event.key !== settingKey && event.key !== null) return;
      enabled = event.newValue !== 'false';
      toggle.checked = enabled;
    });
  }

  window.createRiverSpeedTable = (key, onChange) => {
    const [unit, label] = key.split('|');
    if (!enabled || unit !== '6u-11' || !Object.hasOwn(tables, label)) return null;
    const [context, ...expected] = tables[label];

    const element = document.createElement('fieldset');
    element.className = 'river-speed-check';
    element.innerHTML = `
      <legend>上下静流の表を書こう</legend>
      <p>紙に書いた表を見ながら数字を入力しよう</p>
      <p class="river-speed-context"></p>
      <table class="river-speed-table">
        <thead><tr>${fields.map(field => `<th scope="col">${field}</th>`).join('')}</tr></thead>
        <tbody><tr>${fields.map(() => '<td><button type="button"></button></td>').join('')}</tr></tbody>
      </table>
      <div class="river-speed-keys" role="group" aria-label="数字の入力">
        <button type="button" class="river-speed-verify" aria-label="OK：表をチェック" disabled>OK</button>
      </div>
      <div class="river-speed-feedback"><p role="status"></p></div>`;
    element.querySelector('.river-speed-context').textContent = context;

    const values = fields.map(() => '');
    const cells = [...element.querySelectorAll('td button')];
    const verify = element.querySelector('.river-speed-verify');
    const status = element.querySelector('[role="status"]');
    const results = fields.map(() => null);
    const complete = () => values.every(value => value === '？' || isNumber(value));
    let selected = 0;
    let replaceOnEntry = false;

    function refresh() {
      cells.forEach((cell, i) => {
        cell.textContent = values[i] || '—';
        cell.setAttribute('aria-label', fields[i] + '：' + (values[i] || '未入力'));
        cell.setAttribute('aria-pressed', String(i === selected));
        const result = results[i];
        cell.setAttribute('aria-invalid', String(result === false));
        cell.classList.toggle('river-speed-correct', result === true);
      });
      verify.disabled = !complete();
    }

    cells.forEach((cell, i) => {
      cell.addEventListener('click', () => {
        selected = i;
        replaceOnEntry = values[i] !== '';
        refresh();
      });
    });

    function enter(key) {
      const value = values[selected];
      if (key === '次へ→') {
        selected = (selected + 1) % cells.length;
        replaceOnEntry = false;
        refresh();
        return;
      }
      if (key === '⌫') {
        values[selected] = value.slice(0, -1);
      } else if (key === '？') {
        values[selected] = '？';
      } else {
        const number = replaceOnEntry || value === '？' ? '' : value;
        if (key === '.' && number.includes('.')) return;
        if (number.length >= 10) return;
        values[selected] = key === '.' && !number ? '0.' : number + key;
      }
      replaceOnEntry = false;
      if (values[selected] === value) return;
      results[selected] = null;
      updateFeedback();
      refresh();
      onChange();
    }

    function updateFeedback() {
      const incorrect = fields.filter((_, i) => results[i] === false);
      if (incorrect.length) {
        status.dataset.check = 'incorrect';
        status.textContent = `おっと、赤いマスを見直して：${incorrect.join('・')}`;
      } else if (results.every(result => result === true)) {
        status.dataset.check = 'correct';
        status.textContent = 'オッケー、全部合っています👍';
      } else {
        delete status.dataset.check;
        status.textContent = '';
      }
    }

    verify.addEventListener('click', () => {
      if (!complete()) return;
      expected.forEach((answer, i) => {
        results[i] = answer === null ? values[i] === '？'
          : isNumber(values[i]) && Number(values[i]) === answer;
      });
      updateFeedback();
      refresh();
      onChange();
    });

    for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '？', '⌫', '次へ→']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = key;
      if (key === '.') button.setAttribute('aria-label', '小数点');
      if (key === '？') button.setAttribute('aria-label', '分からない');
      if (key === '次へ→') {
        button.className = 'river-speed-next';
        button.setAttribute('aria-label', '次へ：次のマスへ移動');
      }
      if (key === '⌫') button.setAttribute('aria-label', '１文字消す');
      button.addEventListener('click', () => enter(key));
      verify.before(button);
    }

    refresh();
    return {
      element,
      get complete() { return complete(); },
      get passed() { return results.every(result => result === true); },
    };
  };
})();
