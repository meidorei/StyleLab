'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function selectOne(buttons, chosen) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === chosen));
}

// 只模拟业务请求。取消或替换请求时，旧结果不再写回页面。
const params = new URLSearchParams(location.search);
let failOnce = params.get('fail') === 'once';
function requestSlot(status, cancel, retry) {
  let timer = null;
  let restart;
  const show = (state, text) => {
    status.dataset.state = state;
    status.textContent = text;
    status.setAttribute('aria-busy', String(state === 'busy'));
    if (cancel) cancel.hidden = state !== 'busy';
    if (retry) retry.hidden = state !== 'error';
  };
  function stop(text = '操作已取消') {
    clearTimeout(timer);
    timer = null;
    restart = null;
    show('idle', text);
  }
  function start(text, finish, delay = 1300) {
    clearTimeout(timer);
    restart = () => start(text, finish, delay);
    show('busy', text);
    timer = setTimeout(() => {
      timer = null;
      if (failOnce) {
        failOnce = false;
        show('error', '本次请求失败，请重试');
      } else {
        show('done', finish());
      }
    }, Math.min(30000, Math.max(50, Number(params.get('delay')) || delay)));
  }
  if (cancel) cancel.onclick = () => stop();
  if (retry) retry.onclick = () => restart?.();
  return {start,stop};
}
