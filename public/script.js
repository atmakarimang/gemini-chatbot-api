const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This will hold the history of the conversation for context
const messages = [];

/**
 * Appends a message to the chat box UI.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element, to allow for later updates.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  messages.push({ role: 'user', content: userMessage });
  input.value = '';

  // Show a temporary "Thinking..." message and get a reference to it
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the whole conversation history to the backend
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ error: 'Failed to get response from server.' }));
      throw new Error(errorData.error || `Server error: ${res.status}`);
    }

    const data = await res.json();

    // NOTE: Your original request mentioned a `result` property, but this code
    // expects a `response` property based on the context. Adjust if needed.
    if (data && data.response) {
      // Update the "Thinking..." message with the actual AI response
      thinkingMessageElement.textContent = data.response;
      // Add the bot's response to the conversation history.
      // The Gemini API uses 'model' for the assistant's role.
      messages.push({ role: 'model', content: data.response });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    thinkingMessageElement.textContent = error.message || 'Failed to get response from server.';
  }
});

