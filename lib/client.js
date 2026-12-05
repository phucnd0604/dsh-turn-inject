/**
 * dsh-turn-inject — browser half.
 *
 * Card cấu hình gắn vào trang chi tiết bundle trong Plugins (slot `plugins.bundle.config`,
 * key = tên package). Đọc/ghi qua ConfigForm của host.
 */
window.__ModuleLoader__.load({
  id: 'dsh-turn-inject',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');

    var NS = 'turn-inject';
    var PKG = 'dsh-turn-inject';
    var h = React.createElement;
    var INTERVALS = [1, 3, 5, 7];

    var CSS = [
      '.dti-card{display:flex;flex-direction:column;gap:12px;padding:8px 0 4px;color:var(--dsw-alias-label-primary)}',
      '.dti-field{display:flex;flex-direction:column;gap:6px}',
      '.dti-label{font-size:var(--dsw-font-s-strong-14)}',
      '.dti-box{box-sizing:border-box;width:100%;min-height:72px;resize:vertical;padding:8px 10px;background:transparent;color:inherit;font:inherit;font-size:var(--dsw-font-s-14);line-height:1.5;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md)}',
      '.dti-box::placeholder{color:var(--dsw-alias-label-tertiary)}',
      '.dti-select{box-sizing:border-box;width:100%;padding:8px 10px;background:transparent;color:inherit;font:inherit;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md)}',
      '.dti-row{display:flex;align-items:center;gap:10px}',
      '.dti-btn{font:inherit;font-size:var(--dsw-font-s-14);padding:6px 14px;border-radius:var(--dsw-radius-md);border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.dti-btn[disabled]{opacity:.45;cursor:default}',
      '.dti-note{font-size:var(--dsw-font-xs-13);color:var(--dsw-alias-label-tertiary)}',
      '.dti-note[data-error="true"]{color:var(--dsw-alias-error)}',
    ].join('');

    function ensureStyle() {
      if (typeof document === 'undefined' || document.getElementById('dsh-turn-inject-style')) return;
      var tag = document.createElement('style');
      tag.id = 'dsh-turn-inject-style';
      tag.textContent = CSS;
      document.head.appendChild(tag);
    }

    function textOf(snapshot, field) {
      var value = snapshot && snapshot.value ? snapshot.value[field] : undefined;
      return typeof value === 'string' ? value : '';
    }

    function intervalOf(snapshot) {
      var value = snapshot && snapshot.value ? Number(snapshot.value.stepInterval) : 1;
      return INTERVALS.indexOf(value) >= 0 ? value : 1;
    }

    function Panel(props) {
      var form = props && props.actions ? props.actions.form : undefined;
      var [snap, setSnap] = React.useState(function () { return form && form.getSnapshot ? form.getSnapshot() : null; });
      var [turn, setTurn] = React.useState(function () { return textOf(snap, 'turnText'); });
      var [step, setStep] = React.useState(function () { return textOf(snap, 'stepText'); });
      var [interval, setInterval] = React.useState(function () { return intervalOf(snap); });
      var [busy, setBusy] = React.useState(false);
      var [note, setNote] = React.useState(null);

      React.useEffect(function () {
        if (!form || typeof form.subscribe !== 'function') return undefined;
        setSnap(form.getSnapshot());
        var off = form.subscribe(function () { setSnap(form.getSnapshot()); });
        return function () { if (typeof off === 'function') off(); };
      }, [form]);

      var storedTurn = textOf(snap, 'turnText');
      var storedStep = textOf(snap, 'stepText');
      var storedInterval = intervalOf(snap);
      var dirty = turn !== storedTurn || step !== storedStep || interval !== storedInterval;
      var writable = !snap || snap.writable !== false;

      function save() {
        if (!form || typeof form.mutate !== 'function' || busy || !dirty) return;
        var ops = [
          turn.trim() ? { op: 'set', path: ['turnText'], value: turn } : { op: 'unset', path: ['turnText'] },
          step.trim() ? { op: 'set', path: ['stepText'], value: step } : { op: 'unset', path: ['stepText'] },
          // Persist as a string to match the config schema and ConfigForm scalar values.
          { op: 'set', path: ['stepInterval'], value: String(interval) },
        ];
        setBusy(true);
        setNote(null);
        Promise.resolve(form.mutate(ops))
          .then(function (accepted) {
            // mutate() trả boolean: false = Host từ chối (field chưa .volatile(), revision cũ, ...).
            // Nó KHÔNG throw, nên phải tự kiểm tra, đừng báo "Đã lưu" mù.
            if (accepted === false) {
              setNote({ text: 'Host từ chối lưu, cấu hình chưa đổi. Xem log DSH rồi thử lại.', error: true });
              return;
            }
            setNote({ text: 'Đã lưu.', error: false });
          })
          .catch(function (error) {
            setNote({ text: 'Không lưu được: ' + (error && error.message ? error.message : String(error)), error: true });
          })
          .then(function () { setBusy(false); });
      }

      return h('div', { className: 'dti-card' },
        h('div', { className: 'dti-field' },
          h('label', { className: 'dti-label' }, 'Inject trước mỗi turn'),
          h('textarea', {
            className: 'dti-box',
            rows: 3,
            value: turn,
            placeholder: 'Để trống = không inject',
            onChange: function (event) { setTurn(event.target.value); },
          })
        ),
        h('div', { className: 'dti-field' },
          h('label', { className: 'dti-label' }, 'Inject theo chu kỳ step'),
          h('textarea', {
            className: 'dti-box',
            rows: 3,
            value: step,
            placeholder: 'Để trống = không inject',
            onChange: function (event) { setStep(event.target.value); },
          }),
          h('label', { className: 'dti-label' }, 'Mỗi bao nhiêu step?'),
          h('select', {
            className: 'dti-select',
            value: String(interval),
            onChange: function (event) { setInterval(Number(event.target.value)); },
          }, INTERVALS.map(function (value) {
            return h('option', { key: value, value: String(value) }, value === 1 ? 'Mỗi step (1)' : 'Mỗi ' + value + ' step');
          }))
        ),
        h('div', { className: 'dti-row' },
          h('button', {
            type: 'button',
            className: 'dti-btn',
            disabled: busy || !dirty || !writable,
            onClick: save,
          }, busy ? 'Đang lưu…' : 'Lưu'),
          h('span', {
            className: 'dti-note',
            'data-error': note && note.error ? 'true' : 'false',
          }, note ? note.text : 'Chọn 1, 3, 5 hoặc 7; text step được chèn tại các step tương ứng (3, 6, 9… nếu chọn 3). Lưu xong áp dụng từ lần gọi model kế tiếp.')
        )
      );
    }

    function apply(ctx) {
      ensureStyle();
      function register() {
        var form = ctx.configForms.get(NS);
        return ctx.slots.inject('plugins.bundle.config', function () {
          return ctx.slots.register(
            { name: 'plugins.bundle.config', key: PKG, inject: function () { return { actions: { form: form } }; } },
            Panel
          );
        });
      }
      if (ctx.configForms && typeof ctx.configForms.whileServed === 'function') {
        ctx.effect(function () { return ctx.configForms.whileServed([NS], register); }, 'turn-inject: config card');
      } else {
        register();
      }
    }

    exports.apply = apply;
    exports.inject = ['slots', 'configForms'];
    return module.exports;
  },
});
