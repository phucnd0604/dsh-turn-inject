/**
 * dsh-turn-inject — host half.
 *
 * Chèn context trước mỗi turn và theo chu kỳ step qua hook `agent/pre-step`.
 * `step === 1` là lượt gọi đầu tiên của turn.
 */
import Schema from '@deepseek-ai/schemastery';
import { name, readText, withInjection } from './inject.js';

export { name };

export const Config = Schema.object({
  turnText: Schema.string().volatile(),
  stepText: Schema.string().volatile(),
  // ConfigForm mutates scalar form values reliably as strings; inject.js converts to number.
  stepInterval: Schema.string().volatile(),
});

export function apply(ctx, config = {}) {
  ctx.on('agent/pre-step', async (payload, next) => {
    const decision = await next();
    if (!decision || decision.kind !== 'enter' || payload.signal?.aborted) return decision;

    const messages = withInjection(
      payload.step,
      decision.messages,
      readText(config.turnText),
      readText(config.stepText),
      config.stepInterval,
    );
    return messages === decision.messages ? decision : { ...decision, messages };
  });
}

export default { name, Config, apply };
