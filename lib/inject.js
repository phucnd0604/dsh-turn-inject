/**
 * Phần thuần của plugin: quyết định chèn message nào cho một step.
 * Không import gì của host để test được độc lập.
 */

export const name = 'turn-inject';

/**
 * Đọc một field Config có thể là ref `.volatile()` (có .get) hoặc giá trị trần.
 * Không cấu hình / không phải string / toàn khoảng trắng → ''.
 */
export function readText(field) {
  const raw = field !== null && typeof field === 'object' && typeof field.get === 'function' ? field.get() : field;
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
 * turn text chỉ ở step 1 (đầu turn), step text ở mọi step.
 * Trả về chính mảng cũ khi không chèn gì, để caller so sánh bằng tham chiếu.
 */
export function withInjection(step, messages, turnText, stepText) {
  const batch = Array.isArray(messages) ? messages : [];
  const turn = readText(turnText);
  const each = readText(stepText);
  const added = [];
  if (step === 1 && turn) added.push(injectedMessage('turn', turn));
  if (each) added.push(injectedMessage('step', each));
  return added.length === 0 ? batch : [...batch, ...added];
}
