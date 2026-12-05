/**
 * Phần thuần của plugin: quyết định chèn message nào cho một step.
 * Không import gì của host để test được độc lập.
 */

export const name = 'turn-inject';

const STEP_INTERVALS = [1, 3, 5, 7];

/**
 * Đọc một field Config có thể là ref `.volatile()` (có .get) hoặc giá trị trần.
 * Field bật `.volatile()` là object ref `{ get() }` — không có valueOf, nên
 * `Number(ref)` = NaN. Mọi field đọc từ `config` phải unwrap qua đây trước khi dùng.
 */
export function readScalar(field) {
  return field !== null && typeof field === 'object' && typeof field.get === 'function' ? field.get() : field;
}

/**
 * Như readScalar, nhưng chỉ nhận string và trim; giá trị khác → ''.
 */
export function readText(field) {
  const raw = readScalar(field);
  return typeof raw === 'string' ? raw.trim() : '';
}

/**
 * Một message user do plugin chèn; `source` để transcript/GUI phân biệt với tin thật.
 * Session format v4 bỏ wrapper `{ kind: 'plugin', plugin }` — kind phải do producer sở hữu,
 * tức `plugin:<tên>` (đúng shape mà migration v3→v4 sinh ra cho các row cũ).
 */
export function injectedMessage(kind, text) {
  return {
    id: crypto.randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: `plugin:${name}`, form: 'snapshot', sections: [{ name: kind, text }] },
  };
}

/**
 * turn text chỉ ở step 1 (đầu turn), step text theo chu kỳ 1/3/5/7 step.
 * Trả về chính mảng cũ khi không chèn gì, để caller so sánh bằng tham chiếu.
 */
export function withInjection(step, messages, turnText, stepText, stepInterval = 1) {
  const batch = Array.isArray(messages) ? messages : [];
  const turn = readText(turnText);
  const each = readText(stepText);
  const rawInterval = Number(readScalar(stepInterval));
  const interval = STEP_INTERVALS.includes(rawInterval) ? rawInterval : 1;
  const added = [];
  if (step === 1 && turn) added.push(injectedMessage('turn', turn));
  if (Number.isInteger(step) && step > 0 && step % interval === 0 && each) {
    added.push(injectedMessage('step', each));
  }
  return added.length === 0 ? batch : [...batch, ...added];
}
