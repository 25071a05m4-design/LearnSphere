document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('codeForm');
  const generateBtn = document.getElementById('generateBtn');
  const outputSection = document.getElementById('outputSection');
  const explanationDiv = document.getElementById('explanation');
  const codeBlock = document.getElementById('codeBlock');
  const codeContent = document.getElementById('codeContent');
  const depsSection = document.getElementById('depsSection');
  const depsList = document.getElementById('depsList');
  const pipCommand = document.getElementById('pipCommand');
  const runSection = document.getElementById('runSection');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const downloadCodeBtn = document.getElementById('downloadCodeBtn');

  let currentCode = '';
  let currentFilename = '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value.trim();
    const length = document.getElementById('length').value;

    if (!topic) {
      alert('Please enter an ML topic!');
      return;
    }

    generateBtn.innerHTML = '<div class="spinner"></div><span>Generating...</span>';
    generateBtn.disabled = true;

    outputSection.classList.remove('visible');
    if (codeBlock) codeBlock.style.display = 'none';
    if (depsSection) depsSection.style.display = 'none';
    if (runSection) runSection.style.display = 'none';

    try {
      const response = await fetch('/api/generate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, length })
      });

      const data = await response.json();

      if (data.success) {
        explanationDiv.textContent = data.explanation || '';
        outputSection.classList.add('visible');

        if (data.code) {
          currentCode = data.code;
          currentFilename = data.filename || '';
          codeContent.textContent = data.code;
          if (codeBlock) codeBlock.style.display = 'block';
          if (runSection) runSection.style.display = 'block';
        }

        if (data.dependencies && data.dependencies.length > 0) {
          depsList.innerHTML = data.dependencies
            .map(d => `<span class="dep-badge"><i class="fas fa-box"></i> ${d}</span>`)
            .join('');
          if (pipCommand) pipCommand.textContent = `pip install ${data.dependencies.join(' ')}`;
          if (depsSection) depsSection.style.display = 'block';
        }

        outputSection.scrollIntoView({ behavior: 'smooth' });
        alert('Code generated successfully!');

      } else {
        alert('Error: ' + (data.error || 'Failed to generate'));
      }

    } catch (err) {
      alert('Something went wrong: ' + err.message);
    } finally {
      generateBtn.innerHTML = '<i class="fas fa-cogs"></i> Generate Code';
      generateBtn.disabled = false;
    }
  });

  copyCodeBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(currentCode);
    alert('Code copied!');
  });

  downloadCodeBtn?.addEventListener('click', () => {
    if (currentFilename) {
      window.open(`/api/download-code/${currentFilename}`, '_blank');
    } else {
      const blob = new Blob([currentCode], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ml_code.py';
      a.click();
    }
  });
});