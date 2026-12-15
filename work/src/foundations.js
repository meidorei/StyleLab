'use strict';
const $ = (query, base=document) => base.querySelector(query);
const $$ = (query, base=document) => [...base.querySelectorAll(query)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (name,cls='') => {
  if (!(name in icons)) throw new Error('Missing icon '+name);
  return '<svg aria-hidden="true" focusable="false" class="ico '+cls+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke-width="1.8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
};
const categories = {all:['全部','LayoutGrid'], visual:['视觉风格','Palette'], motion:['动态效果','Zap'], layout:['页面布局','PanelsTopLeft'], ux:['交互体验','MousePointer2']};
const catName = c => categories[c][0];
const storage = {
  get(key,fallback) {try{return JSON.parse(localStorage.getItem('stylelab-'+key))??fallback}catch{return fallback}},
  set(key,val){try{localStorage.setItem('stylelab-'+key,JSON.stringify(val));return true}catch{return false}}
};
const samples=[], byId=new Map();
function add(category,data){
  data.trim().split('\n').forEach(row=>{
    const [id,zh,en,desc,tip,uses,colors,related='']=row.trim().split('|');
    if(!colors||byId.has(id)) throw new Error('Bad record '+row);
    const palette=colors.split(' ').map(c=>'#'+c.toUpperCase());
    const tags=uses.split(' ');
    const search=[zh,en,desc,uses,related,catName(category),category,id].join(' ').toLowerCase();
    const item={id,zh,en,desc,tip,tags,palette,category,search};
    byId.set(id,item);
    samples.push(item);
  })
}
const fills = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const btn = (html,act='next',label='',cls='') => `<button type="button" class="${cls}" data-act="${act}" ${label?'aria-label="'+esc(label)+'"':''}>${html}</button>`;
const photo = (i,cls='')=>`<span aria-hidden="true" class="photo photo-${i} ${cls}"></span>`;
const icoBtn = (icon,act,label,cls='')=>btn(ic(icon),act,label,cls);
const sv = (view,body,cls='')=>`<svg class="${cls}" viewBox="0 0 ${view}" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const systemMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const softMotion={get matches(){return systemMotion.matches&&document.documentElement.dataset.motion!=='allow'}};
const titleStar = sv('46 42','<path fill="currentColor" d="M16 9c1.7 10.4 4.8 13.8 15.3 16-10.5 2.1-13.6 5.5-15.3 16C14.3 30.5 11.2 27.1.7 25 11.2 22.8 14.3 19.4 16 9Z"/><path fill="currentColor" d="M34 0c1 7.3 3.5 9.5 11 11-7.5 1.5-10 3.7-11 11-1.4-7.3-3.5-9.5-11-11C30.5 9.5 32.6 7.3 34 0Z"/>','stars');
