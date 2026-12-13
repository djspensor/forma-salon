window.SalonBooking = (() => {
  const minutesLabel = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  const price = cents => currency.format(cents / 100);
  const smsLabels = {
    pending: 'SMS в очереди', sending: 'SMS отправляется', accepted: 'SMS передано провайдеру',
    test: 'SMS проверено в тестовом режиме', failed: 'SMS не принято провайдером',
    unknown: 'Статус SMS неизвестен', suppressed: 'SMS не отправлено', cancelled: 'SMS отменено'
  };

  function endpoint() {
    const configured = window.SALON_CONFIG?.bookingApi;
    if (!configured) return null;
    try {
      const url = new URL(configured, location.href);
      if (url.protocol === 'https:' || url.origin === location.origin) return url;
    } catch {}
    return null;
  }

  function staffUrl() {
    const url = endpoint();
    return url ? new URL('/admin.html', url).href : 'admin.html';
  }

  async function api(path, { method = 'GET', data, signal } = {}) {
    const base = endpoint();
    const response = await fetch(base.href.replace(/\/$/, '') + path, {
      method, signal, cache: 'no-store', credentials: 'same-origin',
      ...(data !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || !json) {
      const error = new Error(json?.error ?? 'Сервер записи недоступен. Попробуйте чуть позже.');
      error.status = response.status;
      throw error;
    }
    return json;
  }

  function report(node, error) {
    node.textContent = error instanceof TypeError ? 'Сервер записи недоступен. Попробуйте чуть позже.' : error.message;
  }

  function formValues(form) {
    return Object.fromEntries(new FormData(form));
  }

  function options(items, selected, label = item => item.name) {
    return items.map(item => `<option value="${safe(item.id)}"${String(item.id) === String(selected) ? ' selected' : ''}>${safe(label(item))}</option>`).join('');
  }

  function serviceOptions(items, selected) {
    return options(items, selected, item => `${item.name} · ${item.duration} мин · ${price(item.price)}`);
  }

  function renderSlotForm(host, catalog, { master, date, service, manual = false, afterBooking } = {}) {
    const fields = manual
      ? `<input type="hidden" name="master" value="${safe(master)}"><input type="hidden" name="date" value="${safe(date)}">`
      : `<label>Мастер<select name="master">${options(catalog.masters, master)}</select></label>
        <label>Дата<input name="date" type="date" min="${catalog.today}" max="${catalog.lastDay}" value="${catalog.today}" required></label>`;
    host.innerHTML = `<form class="slot-form">
      ${fields}
      <label>Услуга<select name="service">${serviceOptions(catalog.services, service)}</select></label>
      <fieldset class="slot-fieldset">
        <legend>Время начала по времени студии</legend>
        <p class="slot-hint" role="status"></p>
        <div class="slot-grid"></div>
      </fieldset>
      <label>Имя клиента<input name="name" maxlength="60" minlength="2" autocomplete="${manual ? 'off' : 'name'}" required></label>
      <label>Телефон<input name="phone" type="tel" maxlength="30" autocomplete="${manual ? 'off' : 'tel'}" required></label>
      <button class="button" type="submit" disabled>${manual ? 'Сохранить запись по телефону' : 'Записаться'}</button>
      <p class="notice" role="status"></p>
    </form>`;
    const form = host.querySelector('form');
    const grid = form.querySelector('.slot-grid');
    const hint = form.querySelector('.slot-hint');
    const notice = form.querySelector('.notice');
    const submit = form.querySelector('button[type="submit"]');
    let chosen = null;
    let key = '';
    let pending;
    let saving = false;
    let lastMarkup = '';

    function select(start) {
      chosen = start;
      grid.querySelectorAll('[data-start]').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.start) === start)));
      submit.disabled = chosen === null || saving;
    }

    async function refresh() {
      const { master: currentMaster, service: currentService, date: day } = formValues(form);
      const query = new URLSearchParams({ master: currentMaster, service: currentService, date: day }).toString();
      const changed = query !== key;
      key = query;
      if (changed) {
        select(null);
        grid.replaceChildren();
        lastMarkup = '';
        hint.textContent = 'Загружаем время…';
      }
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      if (!day || !form.elements.date.validity.valid) {
        hint.textContent = 'Выберите дату.';
        return;
      }
      try {
        const { slots, working } = await api('/availability?' + query, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const selected = slots.find(slot => slot.available && slot.start === chosen);
        const markup = slots.map(slot => `<button type="button" data-start="${slot.start}" ${slot.available ? '' : 'disabled'} aria-pressed="false" aria-label="${slot.label}–${slot.endLabel}${slot.available ? '' : ', занято'}">${slot.label}</button>`).join('');
        if (markup !== lastMarkup) {
          const focused = document.activeElement?.dataset.start;
          grid.innerHTML = markup;
          lastMarkup = markup;
          if (focused !== undefined) grid.querySelector(`button[data-start="${Number(focused)}"]:not(:disabled)`)?.focus();
        }
        select(selected?.start ?? null);
        const available = slots.some(slot => slot.available);
        hint.textContent = selected ? `Выбрано ${selected.label}–${selected.endLabel}` :
          available ? 'Серые слоты заняты.' : working ? 'Свободного времени на эту дату нет.' : 'У мастера выходной.';
      } catch (error) {
        if (controller.signal.aborted) return;
        grid.replaceChildren();
        lastMarkup = '';
        select(null);
        report(hint, error);
      }
    }

    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-start]:not(:disabled)');
      if (!button) return;
      select(Number(button.dataset.start));
      notice.textContent = '';
      hint.textContent = 'Выбрано ' + button.getAttribute('aria-label');
    });
    form.addEventListener('change', event => {
      if (['master', 'service', 'date'].includes(event.target.name)) {
        notice.textContent = '';
        refresh();
      }
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (chosen === null || saving) return;
      const data = { ...formValues(form), start: chosen };
      saving = true;
      submit.disabled = true;
      notice.textContent = 'Сохраняем запись…';
      try {
        const booking = await api(manual ? '/staff/bookings' : '/bookings', { method: 'POST', data });
        form.elements.name.value = '';
        form.elements.phone.value = '';
        select(null);
        notice.textContent = `Записано: ${booking.master}, ${dayLabel.format(new Date(booking.date))}, ${booking.time}–${booking.end}.`;
        afterBooking?.();
      } catch (error) {
        report(notice, error);
      } finally {
        saving = false;
        await refresh();
      }
    });
    const timer = setInterval(() => {
      if (!host.isConnected || !form.isConnected) clearInterval(timer);
      else if (!document.hidden && !saving) refresh();
    }, 15000);
    refresh();
    return refresh;
  }

  async function renderPublic(host, service) {
    host.innerHTML = '<p role="status">Загружаем расписание…</p>';
    try {
      const catalog = await api('/catalog');
      if (!catalog.masters.length) {
        host.innerHTML = '<p>Онлайн-запись пока недоступна. Расписание появится здесь после добавления мастеров.</p>';
        return;
      }
      renderSlotForm(host, catalog, { service });
    } catch (error) {
      report(host.querySelector('p'), error);
      const retry = document.createElement('button');
      retry.className = 'button outline';
      retry.textContent = 'Повторить';
      retry.addEventListener('click', () => renderPublic(host, service));
      host.append(retry);
    }
  }

  function login(host) {
    host.innerHTML = `<section class="wrap page-section staff-signin"><h1>Вход для мастеров</h1>
      <form class="admin-form">
        <label>Логин<input name="username" autocomplete="username" required maxlength="48"></label>
        <label>Пароль<input name="password" type="password" autocomplete="current-password" required maxlength="128"></label>
        <button class="button">Войти</button><p class="notice" role="status"></p>
      </form></section>`;
    const form = host.querySelector('form');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true;
      try {
        await api('/staff/login', { method: 'POST', data: formValues(form) });
        renderStaff(host);
      } catch (error) {
        report(form.querySelector('.notice'), error);
        button.disabled = false;
      }
    });
  }

  function visitList(visits, owner) {
    if (!visits.length) return '<p>Записей пока нет.</p>';
    return `<div class="table-wrap admin-card"><table><thead><tr>
      <th>Время</th><th>Клиент</th><th>Услуга</th><th>План</th><th>Факт</th><th>Действия</th>
      </tr></thead><tbody>${visits.map(visit => `<tr>
      <td>${dayLabel.format(new Date(visit.day))}<small>${minutesLabel(visit.start)}–${minutesLabel(visit.end)}</small></td>
      <td><strong>${safe(visit.name)}</strong><small>${safe(visit.phone)}</small>${visit.sms ? `<small>${safe(smsLabels[visit.sms])}</small>` : ''}</td>
      <td>${safe(visit.serviceName)}<small>${owner ? safe(visit.masterName) + ' · ' : ''}${visit.source === 'phone' ? 'По телефону' : 'С сайта'}</small></td>
      <td>${price(visit.planned)}</td>
      <td>${visit.actual === null ? '—' : price(visit.actual)}</td>
      <td>${visit.cancelled ? 'Отменён' : `<button class="text-button" type="button" data-paid="${visit.id}">Внести оплату</button>
        <button class="text-button" type="button" data-cancel="${visit.id}">Отменить запись</button>`}</td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  function wireVisits(section, visits, reload) {
    const notice = section.querySelector('.notice');
    const dialog = section.querySelector('dialog');
    const form = dialog?.querySelector('form');
    let editing;
    async function patch(id, data) {
      const status = dialog?.open ? dialog.querySelector('.notice') : notice;
      try {
        await api('/staff/visits/' + id, { method: 'PATCH', data });
        if (dialog?.open) dialog.close();
        await reload();
        notice.textContent = data.cancelled ? 'Запись отменена. Освободившееся время снова доступно клиентам.' : 'Оплата сохранена.';
      } catch (error) {
        report(status, error);
      }
    }
    section.querySelectorAll('[data-paid]').forEach(button => button.addEventListener('click', () => {
      editing = visits.find(visit => visit.id === Number(button.dataset.paid));
      form.elements.amount.value = editing.actual === null ? '' : editing.actual / 100;
      form.querySelector('.notice').textContent = '';
      dialog.showModal();
    }));
    section.querySelectorAll('[data-cancel]').forEach(button => button.addEventListener('click', () => {
      if (!confirm('Отменить эту запись и освободить время?')) return;
      patch(Number(button.dataset.cancel), { cancelled: true });
    }));
    form?.addEventListener('submit', event => {
      event.preventDefault();
      patch(editing.id, { actual: form.elements.amount.value === '' ? null : Math.round(Number(form.elements.amount.value) * 100) });
    });
    dialog?.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  }

  function visitDialog() {
    return '<dialog aria-label="Оплата визита"><form class="admin-form"><h2>Оплата визита</h2><label>Факт, ₽<input name="amount" type="number" min="0" max="1000000" step="0.01"></label><div class="actions"><button class="button">Сохранить</button><button class="button outline" type="button" data-close>Закрыть</button></div><p class="notice" role="status"></p></form></dialog>';
  }

  function filters({ masters, owner, master, key, value, dateLimits = '', section }) {
    return `<form class="booking-filters">
      <input type="hidden" name="section" value="${section}">
      ${owner ? `<label>Мастер<select name="master">${key === 'month' ? '<option value="">Все мастера</option>' : ''}${options(masters, master)}</select></label>` : ''}
      <label>${key === 'month' ? 'Месяц' : 'Дата'}<input name="${key}" type="${key === 'month' ? 'month' : 'date'}" required value="${safe(value)}" ${dateLimits}></label>
      <button class="button outline">Показать</button>
    </form>`;
  }

  function wireFilters(node) {
    node.querySelector('.booking-filters')?.addEventListener('submit', event => {
      event.preventDefault();
      const data = formValues(event.currentTarget);
      if (!data.master) delete data.master;
      location.search = new URLSearchParams(data).toString();
    });
  }

  async function staffDay(body, context, catalog, q) {
    const { masters, today, lastDay, account } = context;
    const owner = account.role === 'owner';
    const master = masters.find(item => String(item.id) === q.get('master')) ?? masters[0];
    if (!master) {
      body.innerHTML = '<p>У студии пока нет учётных записей мастеров.</p>';
      return;
    }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(q.get('date') ?? '') && q.get('date') >= today && q.get('date') <= lastDay ? q.get('date') : today;
    body.innerHTML = filters({ masters, owner, master: master.id, key: 'date', value: date, dateLimits: `min="${today}" max="${lastDay}"`, section: 'schedule' }) + `
      <div class="staff-day-grid">
        <section class="admin-card"><h2>Запись по телефону</h2><div id="manual-booking"></div></section>
        <section class="admin-card"><h2>Рабочие часы</h2><form class="admin-form" id="day-hours">
          <label class="day-off"><input type="checkbox" name="dayOff">Выходной</label>
          <div class="amounts"><label>С<input type="time" name="opens" step="900" required></label><label>До<input type="time" name="closes" step="900" required></label></div>
          <button class="button outline">Сохранить часы</button><p class="notice" role="status"></p>
        </form></section>
      </div>
      <section class="staff-visits"><h2>Записи на день</h2><div class="staff-visit-list"></div><p class="notice" role="status"></p></section>`;
    wireFilters(body);
    const visits = body.querySelector('.staff-visits');
    const list = visits.querySelector('.staff-visit-list');
    const hourForm = body.querySelector('#day-hours');
    const dayQuery = new URLSearchParams({ master: master.id, date });
    function toggleHours() {
      for (const field of [hourForm.elements.opens, hourForm.elements.closes]) field.disabled = hourForm.elements.dayOff.checked;
    }
    async function loadDay() {
      try {
        const result = await api('/staff/day?' + dayQuery);
        list.innerHTML = visitList(result.visits, owner) + visitDialog();
        wireVisits(visits, result.visits, async () => { await loadDay(); await refreshSlots(); });
        hourForm.elements.dayOff.checked = result.dayOff;
        hourForm.elements.opens.value = result.dayOff ? '10:00' : result.opens;
        hourForm.elements.closes.value = result.dayOff ? '19:00' : result.closes;
        toggleHours();
      } catch (error) {
        report(visits.querySelector('.notice'), error);
      }
    }
    const refreshSlots = renderSlotForm(body.querySelector('#manual-booking'), catalog, { master: master.id, date, manual: true, afterBooking: loadDay });
    hourForm.elements.dayOff.addEventListener('change', toggleHours);
    hourForm.addEventListener('submit', async event => {
      event.preventDefault();
      const values = formValues(hourForm);
      const notice = hourForm.querySelector('.notice');
      try {
        await api('/staff/shift', { method: 'PUT', data: { ...values, master: master.id, date, dayOff: values.dayOff === 'on' } });
        notice.textContent = 'График сохранён.';
        refreshSlots();
      } catch (error) {
        report(notice, error);
      }
    });
    await loadDay();
  }

  async function staffMonth(body, context, q, section) {
    const owner = context.account.role === 'owner';
    const month = /^\d{4}-\d{2}$/.test(q.get('month') ?? '') ? q.get('month') : context.today.slice(0, 7);
    const master = owner ? context.masters.find(item => String(item.id) === q.get('master')) : null;
    const query = new URLSearchParams({ month });
    if (master) query.set('master', master.id);
    body.innerHTML = filters({ masters: context.masters, owner, master: master?.id, key: 'month', value: month, section }) + '<div id="month-content"></div><p class="notice" role="status"></p>';
    wireFilters(body);
    const content = body.querySelector('#month-content');
    async function load() {
      const { visits } = await api('/staff/visits?' + query);
      if (section === 'visits') {
        content.innerHTML = visitList(visits, owner) + visitDialog();
        wireVisits(body, visits, load);
        return;
      }
      const active = visits.filter(visit => !visit.cancelled);
      const plan = active.reduce((sum, visit) => sum + visit.planned, 0);
      const fact = active.reduce((sum, visit) => sum + (visit.actual ?? 0), 0);
      const cards = [['Плановая выручка', price(plan)], ['Фактическая выручка', price(fact)], ['Факт минус план', price(fact - plan)], ['Визиты', active.length]];
      const max = Math.max(plan, fact, 1);
      content.innerHTML = `<div class="metrics">${cards.map(([label, amount]) => `<div class="admin-card metric"><span>${label}</span><strong>${amount}</strong></div>`).join('')}</div>
        <section class="admin-card revenue"><h2>Выручка за месяц</h2>${[['План', plan, 'planned'], ['Факт', fact, 'actual']].map(([label, amount, variant]) => `<div class="bar-label"><span>${label}</span><strong>${price(amount)}</strong></div><div class="bar-track" aria-hidden="true"><span class="${variant}" style="width:${amount / max * 100}%"></span></div>`).join('')}</section>`;
    }
    await load();
  }

  function staffPrices(body, catalog) {
    body.innerHTML = `<form class="admin-card admin-form">
      ${catalog.services.map(service => `<label class="price-input"><span>${safe(service.name)}</span><span><input type="number" name="${safe(service.id)}" min="0" max="1000000" step="0.01" required value="${service.price / 100}"> ₽</span></label>`).join('')}
      <button class="button">Сохранить цены</button><p class="notice" role="status"></p>
    </form>`;
    const form = body.querySelector('form');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const notice = form.querySelector('.notice');
      const data = Object.fromEntries(Object.entries(formValues(form)).map(([id, amount]) => [id, Math.round(Number(amount) * 100)]));
      try {
        await api('/staff/prices', { method: 'PUT', data });
        notice.textContent = 'Прайс обновлён.';
      } catch (error) {
        report(notice, error);
      }
    });
  }

  async function renderStaff(host) {
    host.innerHTML = '<p class="wrap section" role="status">Загружаем кабинет…</p>';
    let context, catalog;
    try {
      context = await api('/staff/session');
      catalog = await api('/catalog');
    } catch (error) {
      if (error.status === 401) login(host);
      else report(host.querySelector('p'), error);
      return;
    }
    const owner = context.account.role === 'owner';
    const sections = { schedule: 'Расписание', visits: 'Журнал визитов', overview: 'Статистика', ...(owner && { prices: 'Прайс' }) };
    const q = new URLSearchParams(location.search);
    const section = Object.hasOwn(sections, q.get('section')) ? q.get('section') : 'schedule';
    host.innerHTML = `<section class="wrap admin-shell"><aside>
      <p class="eyebrow">${owner ? 'Администратор' : 'Кабинет мастера'}</p>
      <nav aria-label="Разделы кабинета">${Object.entries(sections).map(([key, title]) => `<a href="admin.html?section=${key}" ${key === section ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav>
      <button type="button" class="text-button" id="staff-logout">Выйти</button>
    </aside><div class="admin-content"><h1>${sections[section]}</h1><p>${safe(context.account.name)}</p>
      <div id="staff-section"></div><p class="notice" role="status" id="staff-status"></p></div></section>`;
    const status = host.querySelector('#staff-status');
    host.querySelector('#staff-logout').addEventListener('click', async () => {
      try {
        await api('/staff/logout', { method: 'POST' });
        login(host);
      } catch (error) {
        report(status, error);
      }
    });
    const body = host.querySelector('#staff-section');
    try {
      if (section === 'schedule') await staffDay(body, context, catalog, q);
      else if (section === 'prices') staffPrices(body, catalog);
      else await staffMonth(body, context, q, section);
    } catch (error) {
      report(status, error);
    }
  }

  async function updatePublicPrices() {
    try {
      const { services } = await api('/catalog');
      for (const service of services) {
        const entry = document.querySelector(`.price[data-service="${safe(service.id)}"]`);
        if (entry) entry.textContent = 'от ' + price(service.price);
      }
    } catch {
      document.querySelectorAll('.price[data-service]').forEach(entry => { entry.textContent = 'На консультации'; });
    }
  }

  return { endpoint, staffUrl, renderPublic, renderStaff, updatePublicPrices };
})();
