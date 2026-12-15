const $ = (selector) => document.querySelector(selector);
const menuToggle = $('.menu-toggle');
const mobileNav = $('#mobile-nav');
function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Menu openen');
  mobileNav.hidden = true;
}
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Menu openen' : 'Menu sluiten');
  mobileNav.hidden = isOpen;
});
for (const link of mobileNav.querySelectorAll('a')) link.addEventListener('click', closeMenu);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 1101px)').addEventListener('change', (event) => { if (event.matches) closeMenu(); });

const euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
function updateSavings() {
  const goalInput = $('#goal');
  const goal = goalInput.valueAsNumber;
  const months = Number($('#months').value);
  $('#months-label').textContent = `${months} maanden`;
  if (!Number.isFinite(goal) || goal < 100 || goal > 1000000) {
    $('#monthly-amount').textContent = '—';
    goalInput.setAttribute('aria-invalid', 'true');
    $('#goal-error').textContent = 'Vul een spaardoel in tussen € 100 en € 1.000.000.';
    $('#goal-error').hidden = false;
    goalInput.setCustomValidity('Vul een spaardoel in tussen € 100 en € 1.000.000.');
    return;
  }
  goalInput.removeAttribute('aria-invalid');
  $('#goal-error').textContent = '';
  $('#goal-error').hidden = true;
  goalInput.setCustomValidity('');
  $('#monthly-amount').textContent = euro.format(Math.ceil(goal / months));
}
$('#goal')?.addEventListener('input', updateSavings);
$('#months')?.addEventListener('input', updateSavings);
if ($('#goal')) updateSavings();
