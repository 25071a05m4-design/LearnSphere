document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('audioForm');
  const generateBtn = document.getElementById('generateBtn');
  const outputSection = document.getElementById('outputSection');
  const audioPlayerCard = document.getElementById('audioPlayerCard');
  const audioPlayer = document.getElementById('audioPlayer');
  const scriptCard = document.getElementById('scriptCard');
  const scriptContent = document.getElementById('scriptContent');
  const downloadAudioBtn = document.getElementById('downloadAudioBtn');
  const copyScriptBtn = document.getElementById('copyScriptBtn');

  let currentScript = '';
  let currentAudioFilename = '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value.trim();
    const length = document.getElementById('length').value;

    if (!topic) {
      alert('Please enter a topic!');
      return;
    }

    generateBtn.innerHTML = '<div class="spinner"></div><span>Generating...</span>';
    generateBtn.disabled = true;

    outputSection.classList.remove('visible');
    if (audioPlayerCard) audioPlayerCard.style.display = 'none';
    if (scriptCard) scriptCard.style.display = 'none';

    try {
      const response = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, length })
      });

      const data = await response.json();

      if (data.success) {
        currentScript = data.script || data.explanation || '';
        currentAudioFilename = data.audio_filename || '';

        if (data.audio_filename && audioPlayer) {
          audioPlayer.src = `/api/stream-audio/${data.audio_filename}`;
          if (audioPlayerCard) audioPlayerCard.style.display = 'block';
        }

        if (currentScript && scriptContent) {
          scriptContent.textContent = currentScript;
          if (scriptCard) scriptCard.style.display = 'block';
        }

        outputSection.classList.add('visible');
        outputSection.scrollIntoView({ behavior: 'smooth' });
        alert('Audio generated successfully!');

      } else {
        alert('Error: ' + (data.error || 'Failed to generate'));
      }

    } catch (err) {
      alert('Something went wrong: ' + err.message);
    } finally {
      generateBtn.innerHTML = '<i class="fas fa-headphones"></i> Generate Audio';
      generateBtn.disabled = false;
    }
  });

  downloadAudioBtn?.addEventListener('click', () => {
    if (currentAudioFilename) {
      window.open(`/api/download-audio/${currentAudioFilename}`, '_blank');
    }
  });

  copyScriptBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(currentScript);
    alert('Script copied!');
  });
});