const timelineList = document.getElementById('timeline-list');
const assistantForm = document.getElementById('assistant-form');
const responseEl = document.getElementById('assistant-response');
const quizForm = document.getElementById('quiz-form');
const quizResult = document.getElementById('quiz-result');

async function loadTimeline() {
  const res = await fetch('/api/timeline');
  const data = await res.json();

  timelineList.innerHTML = data.timeline
    .map(
      (item) =>
        `<li><strong>${item.title}</strong> — ${item.window}<br /><span>${item.details}</span></li>`
    )
    .join('');
}

assistantForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  responseEl.textContent = 'Thinking...';

  const question = new FormData(assistantForm).get('question');
  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });

  if (!res.ok) {
    responseEl.textContent = 'Please enter a valid question under 500 characters.';
    return;
  }

  const data = await res.json();
  responseEl.innerHTML = `<p>${data.answer}</p><p><strong>Try next:</strong> ${data.suggestedActions.join(', ')}</p><p><small>Source: ${data.source}</small></p>`;
});

quizForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = new FormData(quizForm);
  const answers = ['reg', 'method', 'deadline'].map((name) => values.get(name));
  const yesCount = answers.filter((x) => x === 'yes').length;

  if (yesCount === 3) {
    quizResult.textContent = 'Excellent. You have a complete election readiness plan.';
  } else if (yesCount === 2) {
    quizResult.textContent = 'Good progress. Complete one more step to be election-ready.';
  } else {
    quizResult.textContent = 'Start with registration and deadlines. Build your plan step-by-step.';
  }
});

loadTimeline().catch(() => {
  timelineList.innerHTML = '<li>Unable to load timeline right now. Please refresh.</li>';
});
