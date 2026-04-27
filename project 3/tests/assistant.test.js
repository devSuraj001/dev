import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { buildAssistantReply } from '../src/electionKnowledge.js';
import { startServer } from '../src/server.js';

test('buildAssistantReply returns registration guidance', () => {
  const result = buildAssistantReply('How do I register to vote?');
  assert.equal(result.answer.toLowerCase().includes('registration'), true);
});

test('buildAssistantReply handles empty input safely', () => {
  const result = buildAssistantReply('   ');
  assert.equal(result.suggestedActions.length > 0, true);
});

test('API timeline and assistant endpoints', async () => {
  const server = startServer(0);
  await once(server, 'listening');
  const port = server.address().port;

  const timelineRes = await fetch(`http://127.0.0.1:${port}/api/timeline`);
  assert.equal(timelineRes.status, 200);
  const timelineData = await timelineRes.json();
  assert.equal(Array.isArray(timelineData.timeline), true);

  const invalidRes = await fetch(`http://127.0.0.1:${port}/api/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 123 })
  });
  assert.equal(invalidRes.status, 400);

  const answerRes = await fetch(`http://127.0.0.1:${port}/api/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'How do mail ballots work?' })
  });
  assert.equal(answerRes.status, 200);
  const answerData = await answerRes.json();
  assert.equal(typeof answerData.answer, 'string');
  assert.equal(Array.isArray(answerData.suggestedActions), true);

  server.close();
});
