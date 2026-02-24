document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('imageForm');
  const generateBtn = document.getElementById('generateBtn');
  const outputSection = document.getElementById('outputSection');
  const explanationDiv = document.getElementById('explanation');
  const imagesSection = document.getElementById('imagesSection');
  const imagesGrid = document.getElementById('imagesGrid');
  const promptsSection = document.getElementById('promptsSection');
  const promptsList = document.getElementById('promptsList');
  const copyBtn = document.getElementById('copyBtn');

  let currentExplanation = '';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value.trim();
    const length = document.getElementById('length').value;
    const backend = document.getElementById('backend').value;

    if (!topic) {
      alert('Please enter a concept to visualize!');
      return;
    }

    generateBtn.innerHTML = '<div class="spinner"></div><span>Generating...</span>';
    generateBtn.disabled = true;

    outputSection.classList.remove('visible');
    if (imagesSection) imagesSection.style.display = 'none';
    if (promptsSection) promptsSection.style.display = 'none';
    if (imagesGrid) imagesGrid.innerHTML = '';

    try {
      const response = await fetch('/api/generate-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, length, backend })
      });

      const data = await response.json();

      if (data.success) {
        currentExplanation = data.explanation || '';
        explanationDiv.textContent = data.explanation || '';
        outputSection.classList.add('visible');

        if (data.images && data.images.length > 0 && imagesGrid) {
          imagesGrid.innerHTML = data.images.map((url, i) => `
            <div class="image-card">
              <img src="${url}" alt="ML Diagram ${i+1}" loading="lazy">
              <div class="image-caption">
                <i class="fas fa-image"></i> Visualization ${i+1}
              </div>
            </div>
          `).join('');
          if (imagesSection) imagesSection.style.display = 'block';
        }

        if (data.prompts && data.prompts.length > 0 && promptsList) {
          promptsList.innerHTML = data.prompts.map((p, i) => `
            <div class="prompt-item">
              <div class="prompt-num">Prompt ${i+1}</div>
              ${p}
            </div>
          `).join('');
          if (promptsSection) promptsSection.style.display = 'block';
        }

        outputSection.scrollIntoView({ behavior: 'smooth' });
        alert('Visualization generated!');

      } else {
        alert('Error: ' + (data.error || 'Failed to generate'));
      }

    } catch (err) {
      alert('Something went wrong: ' + err.message);
    } finally {
      generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Images';
      generateBtn.disabled = false;
    }
  });

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(currentExplanation);
    alert('Copied!');
  });
});