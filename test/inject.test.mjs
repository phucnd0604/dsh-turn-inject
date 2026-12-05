import assert from 'node:assert/strict';
import { withInjection } from '../lib/inject.js';

const user = { id: 'u1', role: 'user', content: [{ type: 'text', text: 'hi' }] };
const texts = (list) => list.map((message) => message.content[0].text);
const run = (step, turnText, stepText, interval = 1) => withInjection(step, [user], turnText, stepText, interval);

assert.equal(run(1, '', '').length, 1, 'không cấu hình → không chèn gì');
assert.deepEqual(texts(run(1, 'TURN', 'STEP')), ['hi', 'TURN', 'STEP'], 'mặc định mỗi step giữ hành vi cũ');
assert.deepEqual(texts(run(2, 'TURN', 'STEP')), ['hi', 'STEP'], 'interval 1 chèn ở mọi step');
assert.deepEqual(texts(run(1, 'TURN', 'STEP', '3')), ['hi', 'TURN'], 'interval 3 không chèn step text ở step 1');
assert.deepEqual(texts(run(3, 'TURN', 'STEP', '3')), ['hi', 'STEP'], 'interval 3 chèn ở step 3');
assert.deepEqual(texts(run(6, 'TURN', 'STEP', '3')), ['hi', 'STEP'], 'interval 3 chèn tiếp ở step 6');
assert.deepEqual(texts(run(5, '', 'STEP', '5')), ['hi', 'STEP'], 'interval 5 chèn ở step 5');
assert.deepEqual(texts(run(10, '', 'STEP', '5')), ['hi', 'STEP'], 'interval 5 chèn tiếp ở step 10');
assert.deepEqual(texts(run(7, '', 'STEP', '7')), ['hi', 'STEP'], 'interval 7 chèn ở step 7');
assert.deepEqual(texts(run(8, '', 'STEP', '7')), ['hi'], 'interval 7 không chèn ngoài chu kỳ');
assert.deepEqual(texts(run(3, '', 'STEP', '4')), ['hi', 'STEP'], 'interval không hợp lệ dùng mặc định 1');
// Config thật của DSH trả field .volatile() dưới dạng ref { get() }, không phải giá trị trần.
const ref = (value) => ({ get: () => value });
assert.deepEqual(texts(run(1, '', 'STEP', ref('3'))), ['hi'], 'ref interval 3 không chèn ở step 1');
assert.deepEqual(texts(run(2, '', 'STEP', ref('3'))), ['hi'], 'ref interval 3 không chèn ở step 2');
assert.deepEqual(texts(run(3, '', 'STEP', ref('3'))), ['hi', 'STEP'], 'ref interval 3 chèn ở step 3');
assert.deepEqual(texts(run(4, '', 'STEP', ref(5))), ['hi'], 'ref interval 5 (number) không chèn ở step 4');
assert.deepEqual(texts(run(5, '', 'STEP', ref(5))), ['hi', 'STEP'], 'ref interval 5 chèn ở step 5');
assert.deepEqual(texts(run(1, 'TURN', '')), ['hi', 'TURN'], 'chỉ có turn text');
assert.equal(run(1, '   ', '\n').length, 1, 'toàn khoảng trắng = bỏ trống');
assert.equal(run(5, 'TURN', '').length, 1, 'không có step text → không chèn');

const injected = run(1, 'TURN', '')[1];
assert.equal(injected.role, 'user');
assert.equal(injected.source.kind, 'plugin:turn-inject', 'v4: kind thuộc về producer, không phải wrapper { kind: plugin }');
assert.equal(injected.source.plugin, undefined);
assert.deepEqual(injected.source.sections, [{ name: 'turn', text: 'TURN' }]);
assert.notEqual(run(1, 'A', '')[1].id, run(1, 'A', '')[1].id, 'mỗi message có id riêng');

const original = [user];
assert.equal(withInjection(1, original, '', ''), original, 'không chèn → trả lại đúng mảng cũ');

console.log('ok — cadence assertions passed');
