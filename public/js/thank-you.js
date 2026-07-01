const params = new URLSearchParams(window.location.search);
const token = params.get('token');
const headline = document.getElementById('headline');
const message = document.getElementById('message');
const btn = document.getElementById('downloadBtn');
const backBtn = document.getElementById('backBtn');
const err = document.getElementById('downloadError');
function showErr(msg){ err.textContent = msg; err.className = 'download-error show'; }
if (!token) {
  headline.textContent = 'Najpierw wypełnij formularz.';
  message.textContent = 'Ta strona nie pokazuje linku do PDF-a bez wcześniejszego wysłania formularza na stronie głównej.';
  btn.style.display = 'none';
  backBtn.style.display = 'inline-flex';
} else {
  btn.addEventListener('click', async () => {
    err.className = 'download-error';
    btn.disabled = true;
    btn.textContent = 'Przygotowuję PDF...';
    try {
      const res = await fetch(`/.netlify/functions/download-pdf?token=${encodeURIComponent(token)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Nie udało się pobrać pliku.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nis2-ksc-checklista-dla-msp-2026.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      showErr(`Nie udało się pobrać pliku. Spróbuj ponownie wysłać formularz. Szczegóły: ${e.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Pobierz poradnik PDF';
    }
  });
}
