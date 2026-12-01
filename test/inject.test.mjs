import assert from 'node:assert/strict';
import { withInjection } from '../lib/inject.js';

const user = { id: 'u1', role: 'user', content: [{ type: 'text', text: 'hi' }] };
const texts = (list) => list.map((message) => message.content[0].text);
const run = (step, turnText, stepText) => withInjection(step, [user], turnText, stepText);

assert.equal(run(1, '', '').length, 1, 'không cấu hình → không chèn gì');
assert.deepEqual(texts(run(1, 'TURN', 'STEP')), ['hi', 'TURN', 'STEP'], 'step 1: turn trước, rồi step');
assert.deepEqual(texts(run(2, 'TURN', 'STEP')), ['hi', 'STEP'], 'step 2+: chỉ step text');
assert.deepEqual(texts(run(1, 'TURN', '')), ['hi', 'TURN'], 'chỉ có turn text');
assert.deepEqual(texts(run(3, '', 'STEP')), ['hi', 'STEP'], 'chỉ có step text');
assert.equal(run(1, '   ', '\n').length, 1, 'toàn khoảng trắng = bỏ trống');
assert.equal(run(2, 'TURN', '').length, 1, 'step 2 mà không có step text → không chèn');

const injected = run(1, 'TURN', '')[1];
assert.equal(injected.role, 'user');
assert.equal(injected.source.kind, 'plugin:turn-inject', 'v4: kind thuộc về producer, không phải wrapper { kind: plugin }');
assert.equal(injected.source.plugin, undefined);
assert.deepEqual(injected.source.sections, [{ name: 'turn', text: 'TURN' }]);
assert.notEqual(run(1, 'A', '')[1].id, run(1, 'A', '')[1].id, 'mỗi message có id riêng');

const original = [user];
assert.equal(withInjection(1, original, '', ''), original, 'không chèn → trả lại đúng mảng cũ');

console.log('ok — 11 assertions');
