/* =========================================================================
   EDITKARO.IN — contact.html logic
   Validates client-side, then POSTs to /api/contact on this same server.
   On success shows a rendered "brief queued" confirmation with a
   reference ID returned by the backend.
   ========================================================================= */

(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: form.querySelector('#f-name'),
    email: form.querySelector('#f-email'),
    phone: form.querySelector('#f-phone'),
    projectType: form.querySelector('#f-project'),
    budget: form.querySelector('#f-budget'),
    message: form.querySelector('#f-message'),
  };
  const charCount = document.getElementById('charCount');
  const submitBtn = document.getElementById('submitBtn');
  const formPanel = document.getElementById('formPanel');
  const successPanel = document.getElementById('successPanel');
  const errorBanner = document.getElementById('formError');

  /* live character counter */
  if (charCount){
    fields.message.addEventListener('input', () => {
      charCount.textContent = `${fields.message.value.length} / 800`;
    });
  }

  function setFieldError(field, msg){
    const wrap = field.closest('.field');
    const err = wrap.querySelector('.field-error');
    wrap.classList.toggle('has-error', Boolean(msg));
    if (err) err.textContent = msg || '';
  }

  function validate(){
    let ok = true;

    if (!fields.name.value.trim() || fields.name.value.trim().length < 2){
      setFieldError(fields.name, 'Enter your full name.');
      ok = false;
    } else setFieldError(fields.name, '');

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(fields.email.value.trim())){
      setFieldError(fields.email, 'Enter a valid email address.');
      ok = false;
    } else setFieldError(fields.email, '');

    if (!fields.projectType.value){
      setFieldError(fields.projectType, 'Pick the closest category.');
      ok = false;
    } else setFieldError(fields.projectType, '');

    if (!fields.message.value.trim() || fields.message.value.trim().length < 20){
      setFieldError(fields.message, 'Give us at least a couple of sentences (20+ characters).');
      ok = false;
    } else if (fields.message.value.length > 800){
      setFieldError(fields.message, 'Keep it under 800 characters.');
      ok = false;
    } else setFieldError(fields.message, '');

    return ok;
  }

  ['name','email','projectType','message'].forEach(key => {
    fields[key].addEventListener('blur', validate);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBanner.hidden = true;

    if (!validate()){
      window.EK.toast('Please fix the highlighted fields', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Rendering…';

    const payload = {
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      projectType: fields.projectType.value,
      budget: fields.budget.value,
      message: fields.message.value.trim(),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok){
        throw new Error(data.error || 'Something went wrong on our end.');
      }

      formPanel.hidden = true;
      successPanel.hidden = false;
      document.getElementById('refId').textContent = data.ref;
      document.getElementById('refWhen').textContent = new Date().toLocaleString();
      window.EK.toast('Brief sent successfully');
    } catch (err) {
      errorBanner.hidden = false;
      errorBanner.textContent = err.message.includes('fetch')
        ? 'Could not reach the server. Check your connection and try again.'
        : err.message;
      window.EK.toast('Could not send your message', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      submitBtn.textContent = originalLabel;
    }
  });

  document.getElementById('sendAnother')?.addEventListener('click', () => {
    form.reset();
    charCount.textContent = '0 / 800';
    formPanel.hidden = false;
    successPanel.hidden = true;
  });
})();
