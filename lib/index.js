/**
 * dsh-turn-inject — host half.
 *
 * Chèn context trước mỗi turn và trước mỗi lượt gọi model qua đúng một hook:
 * `agent/pre-step` (waterfall). Payload có `{ agent, messages, turn, step, signal }`;
 * `step === 1` là lượt gọi đầu tiên của turn. Trả `{ kind: 'enter', messages }`
 * khi chèn, trả nguyên quyết định của downstream khi không có gì để chèn.
 *
 * Text rỗng = tắt: field không set → undefined → bỏ qua, không ghi gì vào history.
 */
import Schema from '@deepseek-ai/schemastery';
import { name, readText, withInjection } from './inject.js';

export { name };

export const Config = Schema.object({
  turnText: Schema.string().volatile(),
  stepText: Schema.string().volatile(),
});

export function apply(ctx, config = {}) {
  ctx.on('agent/pre-step', async (payload, next) => {
    const decision = await next();
    if (!decision || decision.kind !== 'enter' || payload.signal?.aborted) return decision;

    const messages = withInjection(payload.step, decision.messages, readText(config.turnText), readText(config.stepText));
    return messages === decision.messages ? decision : { ...decision, messages };
  });
}

export default { name, Config, apply };
