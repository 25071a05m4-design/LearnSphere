document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('textForm');
  const generateBtn = document.getElementById('generateBtn');
  const outputSection = document.getElementById('outputSection');
  const explanationDiv = document.getElementById('explanation');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  let currentContent = '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value.trim();
    const length = document.getElementById('length').value;

    if (!topic) {
      alert('Please enter a topic!');
      return;
    }

    generateBtn.innerHTML = 'Generating...';
    generateBtn.disabled = true;

    try {
      const response = await fetch('/api/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, length, api_key: '' })
      });

      const data = await response.json();

      if (data.success) {
        currentContent = data.content;
        explanationDiv.textContent = data.content;
        outputSection.style.display = 'block';
        outputSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        alert('Error: ' + data.error);
      }

    } catch (err) {
      alert('Something went wrong: ' + err.message);
    } finally {
      generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Explanation';
      generateBtn.disabled = false;
    }
  });

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(currentContent);
    alert('Copied!');
  });

  downloadBtn?.addEventListener('click', () => {
    const topic = document.getElementById('topic').value.trim().replace(/\s+/g, '_');
    const blob = new Blob([currentContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${topic}_explanation.txt`;
    a.click();
  });
});