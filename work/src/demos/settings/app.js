'use strict';

const form = document.querySelector('#preferences');
const switches = [...form.querySelectorAll('.toggle')];
const statusLine = form.querySelector('[role=status]');
const save = form.querySelector('[type=submit]');
const undo = form.querySelector('[type=reset]');
const defaults = { mentions: true, reviews: false, deadlines: true };
const storageKey = 'fold.preferences.v1/' + location.pathname;
let failNext = new URLSearchParams(location.search).get('fail') === 'once';
let saving = false;
let saved = { ...defaults };
let loadError = false;

try {
  const restored = JSON.parse(localStorage.getItem(storageKey));
  for (const key of Object.keys(defaults)) {
    if (typeof restored?.[key] === 'boolean') saved[key] = restored[key];
  }
} catch {
  loadError = true;
}
let draft = { ...saved };

function render(message, error = false) {
  for (const button of switches) {
    const on = draft[button.dataset.key];
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('.state').textContent = on ? '已开启' : '已关闭';
    button.disabled = saving;
  }
  const dirty = Object.keys(draft).some(key => draft[key] !== saved[key]);
  save.disabled = undo.disabled = saving || !dirty;
  const count = Object.values(draft).filter(Boolean).length;
  statusLine.textContent = message || (dirty ? '有未保存的更改' : '已开启 ' + count + ' 项通知');
  statusLine.dataset.error = String(error);
}

form.addEventListener('click', event => {
  const button = event.target.closest('.toggle');
  if (!button || saving) return;
  const key = button.dataset.key;
  draft[key] = !draft[key];
  render();
  form.dispatchEvent(new CustomEvent('preferencechange', { detail: { key, on: draft[key] } }));
});

form.addEventListener('reset', event => {
  event.preventDefault();
  if (saving) return;
  draft = { ...saved };
  render();
  switches[0].focus();
});

// 本地模拟异步保存。加 ?fail=once 可在首次提交时模拟失败。
async function writePreferences(values) {
  await new Promise(resolve => setTimeout(resolve, 400));
  if (failNext) {
    failNext = false;
    throw new Error('模拟保存失败');
  }
  localStorage.setItem(storageKey, JSON.stringify(values));
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (save.disabled || saving) return;
  saving = true;
  render('正在保存…');
  let ok = false;
  try {
    await writePreferences(draft);
    saved = { ...draft };
    ok = true;
  } catch {
    // 失败时保留未保存的选择。
  } finally {
    saving = false;
    render(ok ? '更改已保存' : '保存失败，已保留更改，请重试', !ok);
    (ok ? switches[0] : save).focus();
  }
});

render(loadError ? '无法读取设置，已使用默认值' : '', loadError);

const invite = document.querySelector('#invite');
const recipient = invite.querySelector('input');
const delivery = invite.querySelector('[role=status]');
const send = invite.querySelector('button');
recipient.oninput = () => { delivery.textContent = ''; };
invite.onsubmit = async event => {
  event.preventDefault();
  if (send.disabled) return;
  const address = recipient.value.trim();
  send.disabled = recipient.disabled = true;
  delivery.dataset.error = 'false';
  delivery.textContent = '正在发送…';
  await new Promise(resolve => setTimeout(resolve, 950));
  send.disabled = recipient.disabled = false;
  if (failNext) {
    failNext = false;
    delivery.dataset.error = 'true';
    delivery.textContent = '邀请退回，请检查邮箱后重试';
    recipient.focus();
  } else {
    delivery.textContent = '已向 ' + address + ' 发送邀请';
    recipient.value = '';
    recipient.focus();
  }
};
