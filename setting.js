document.addEventListener('DOMContentLoaded', () => {
  const geminiInput = document.getElementById('geminiKey');
  const hfInput = document.getElementById('hfKey');

  if (geminiInput) {
    const saved = localStorage.getItem('gemini_api_key');
    if (saved) geminiInput.value = saved;
  }

  if (hfInput) {
    const saved = localStorage.getItem('hf_api_key');
    if (saved) hfInput.value = saved;
  }

  document.getElementById('toggleGemini')?.addEventListener('click', () => {
    if (geminiInput) geminiInput.type = geminiInput.type === 'password' ? 'text' : 'password';
  });

  document.getElementById('toggleHF')?.addEventListener('click', () => {
    if (hfInput) hfInput.type = hfInput.type === 'password' ? 'text' : 'password';
  });

  document.getElementById('saveGemini')?.addEventListener('click', () => {
    const val = geminiInput?.value.trim();
    if (val) { localStorage.setItem('gemini_api_key', val); alert('Saved!'); }
    else alert('Please enter a key first!');
  });

  document.getElementById('saveHF')?.addEventListener('click', () => {
    const val = hfInput?.value.trim();
    if (val) { localStorage.setItem('hf_api_key', val); alert('Saved!'); }
    else alert('Please enter a key first!');
  });

  document.getElementById('clearGemini')?.addEventListener('click', () => {
    localStorage.removeItem('gemini_api_key');
    if (geminiInput) geminiInput.value = '';
    alert('Cleared!');
  });

  document.getElementById('clearHF')?.addEventListener('click', () => {
    localStorage.removeItem('hf_api_key');
    if (hfInput) hfInput.value = '';
    alert('Cleared!');
  });
});