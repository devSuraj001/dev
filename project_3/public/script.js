document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('chat-form');
  const input = document.getElementById('user-input');
  const chatHistory = document.getElementById('chat-history');
  const loadingIndicator = document.getElementById('loading-indicator');
  const sendButton = document.getElementById('send-button');

  // Format response text to handle basic markdown/newlines
  const formatText = (text) => {
    return text.replace(/\n/g, '<br>');
  };

  const addMessage = (text, sender) => {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', `${sender}-message`);

    const p = document.createElement('p');
    p.innerHTML = formatText(text);

    messageDiv.appendChild(p);
    chatHistory.appendChild(messageDiv);

    // Scroll to bottom
    chatHistory.scrollTop = chatHistory.scrollHeight;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userText = input.value.trim();
    if (!userText) return;

    // Display user message
    addMessage(userText, 'user');
    input.value = '';

    // Disable input and show loading state
    input.disabled = true;
    sendButton.disabled = true;
    loadingIndicator.classList.remove('hidden');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Network response was not ok');
      }

      // Display AI response
      addMessage(data.response, 'ai');

    } catch (error) {
      console.error('Error fetching chat response:', error);
      addMessage('Sorry, I encountered an error. Please try again later.', 'ai');
    } finally {
      // Re-enable input and hide loading
      input.disabled = false;
      sendButton.disabled = false;
      loadingIndicator.classList.add('hidden');
      input.focus();
    }
  });
});
