import { gsap } from 'gsap';
import { config } from '../config.js';
import { onLang, t } from '../i18n/index.js';
import { $, reduced } from './env.js';

const channel = config.email ? 'email' : 'linkedin';

export function initContact() {
  const form = $('#contact-form'), links = $('#contact-links'), status = $('#form-status');

  onLang(() => {
    $('#form-submit').textContent = t(`form.send.${channel}`);
    $('#form-note').textContent = t(`form.note.${channel}`);
    status.textContent = '';
    form.querySelectorAll('[aria-invalid="true"]').forEach((i) => { $(`#e-${i.name}`).textContent = t(`form.err.${i.name}`); });
    const a = (href, label) => `<a class="btn" href="${href}" target="_blank" rel="noopener"><span>${label}</span></a>`;
    links.innerHTML = [
      config.email && `<button class="btn" type="button" id="copy"><span>${t('copy.email')}</span></button>`,
      config.whatsapp && a(`https://wa.me/${config.whatsapp}`, 'WhatsApp'),
      config.calendly && a(config.calendly, t('link.call')),
      a(config.linkedin, 'LinkedIn'), a(`https://github.com/${config.github}`, 'GitHub'), a(config.studio, 'ANEN Builds'),
    ].filter(Boolean).join('');
    $('#copy')?.addEventListener('click', async (e) => {
      const label = $('span', e.currentTarget);
      try { await navigator.clipboard.writeText(config.email); label.textContent = t('copy.done'); setTimeout(() => { label.textContent = t('copy.email'); }, 1800); } catch { label.textContent = config.email; }
    });
  });

  const check = (input) => {
    input.value = input.value.replace(/^\s+/, '');
    const ok = input.checkValidity() && (input.name !== 'message' || input.value.trim().length >= 20);
    input.setAttribute('aria-invalid', !ok);
    $(`#e-${input.name}`).textContent = ok ? '' : t(`form.err.${input.name}`);
    return ok;
  };
  const inputs = [form.elements.name, form.elements.email, form.elements.message];
  inputs.forEach((i) => i.addEventListener('blur', () => { if (i.value) check(i); }));
  inputs.forEach((i) => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') check(i); }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = inputs.filter((i) => !check(i));
    if (bad.length) {
      bad[0].focus();
      if (!reduced) gsap.fromTo(bad, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,.3)' });
      return;
    }
    const [name, email, message] = inputs.map((i) => i.value.trim());
    const text = `${message}\n\n${name}\n${email}`;
    if (channel === 'email') {
      location.href = `mailto:${config.email}?subject=${encodeURIComponent(`Project: ${name}`)}&body=${encodeURIComponent(text)}`;
    } else {
      try { await navigator.clipboard.writeText(text); } catch { status.textContent = t('form.copyfail'); return; }
      open(config.linkedin, '_blank', 'noopener');
    }
    status.textContent = t(`form.done.${channel}`);
  });
}
