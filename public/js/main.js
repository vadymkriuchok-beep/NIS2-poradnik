const VERSION = 'nis2-msp-template-v1';
const form = document.getElementById('leadForm');
const statusEl = document.getElementById('formStatus');
const quizBtn = document.getElementById('checkNis2');
const quizResult = document.getElementById('quizResult');

function showStatus(message, type='error') {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.className = `form-status show ${type}`;
}

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('email')?.value.trim();
    const segment = document.getElementById('segment')?.value || '';
    const consent = document.getElementById('consent')?.checked || false;
    if (!email || !email.includes('@')) return showStatus('Podaj poprawny adres e-mail.');
    if (!consent) return showStatus('Zaznacz zgodę, aby pobrać materiał.');
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Zapisywanie...';
    try {
      const res = await fetch('/.netlify/functions/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, segment, consent, source: 'landing', version: VERSION })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.redirect) {
        throw new Error(data.error || 'Błąd zapisu zgłoszenia.');
      }
      showStatus('Zgłoszenie zapisane. Przekierowuję do pobrania...', 'ok');
      window.location.href = data.redirect;
    } catch (err) {
      showStatus(`Nie udało się zapisać zgłoszenia. Szczegóły: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Pobierz darmowy PDF';
    }
  });
}

if (quizBtn && quizResult) {
  quizBtn.addEventListener('click', () => {
    const sector = document.getElementById('sector').value;
    const size = document.getElementById('size').value;
    const special = document.getElementById('special').value;
    let cls = 'low', title = 'Niskie prawdopodobieństwo bezpośredniego objęcia', text = 'Nie widać oczywistego sektora ani szczególnej przesłanki. Zrób jednak podstawową notatkę samoidentyfikacyjną i wróć do tematu, jeśli zmieni się profil działalności.';
    if (sector === 'telecom') {
      cls = 'high'; title = 'Wysokie prawdopodobieństwo objęcia KSC'; text = 'Przedsiębiorcy telekomunikacyjni podlegają ustawie niezależnie od wielkości. Mikro i małe firmy telekomunikacyjne mogą być podmiotami ważnymi.';
    } else if ((sector === 'key' || sector === 'important') && (size === 'medium' || size === 'large')) {
      cls = 'high'; title = 'Wysokie prawdopodobieństwo konieczności pełnej analizy'; text = 'Firma działa w sektorze objętym ustawą i jest co najmniej średnia. Wykonaj samoidentyfikację, sprawdź załączniki i przygotuj decyzję o wpisie do Wykazu KSC.';
    } else if ((sector === 'key' || sector === 'important') && (size === 'small' || size === 'micro')) {
      cls = 'medium'; title = 'Do sprawdzenia - możliwe wyjątki'; text = 'Małe i mikrofirmy nie zawsze są objęte automatycznie, ale mogą podlegać w szczególnych przypadkach. Sprawdź art. 5, faktyczny zakres działalności i skonsultuj niepewne punkty.';
    }
    if (special === 'yes') {
      cls = 'high'; title = 'Wymagana pełna samoidentyfikacja'; text = 'Wskazałeś szczególną przesłankę. Sprawdź, czy firma jest wpisywana z urzędu albo musi dokonać samorejestracji w Wykazie KSC.';
    }
    quizResult.className = `quiz-result show ${cls}`;
    quizResult.innerHTML = `<strong>${title}</strong><p>${text}</p><a class="button button-primary" href="#pobierz">Pobierz checklistę PDF</a>`;
  });
}
