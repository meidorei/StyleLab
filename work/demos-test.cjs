// 独立的原版业务回归。测试程序与动效清单均不进入单项目 ZIP。
const {launch,path,fs,modules} = require('./common.cjs');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const JSZip = require(path.join(modules,'jszip'));
const {projects,trials} = require('./src/demos/cases.js');
const root = path.join(__dirname,'qa/motion-demos');
const local = file => pathToFileURL(path.join(root,file)).href;
const read = name => fs.readFileSync(path.join(root,name));
const extract = data => JSZip.loadAsync(data,{checkCRC32:true});
function candidateFrom(args) {
  if (!args.length) return null;
  const [flag,id,folder] = args;
  assert.ok(args.length===3 && flag==='--candidate' && Object.hasOwn(projects,id) && folder,
    '用法 node work/demos-test.cjs --candidate 项目目录名 待测副本目录');
  const entry=path.resolve(folder,'index.html');
  assert.ok(fs.statSync(entry).isFile(),entry);
  return {id,url:pathToFileURL(entry).href};
}

async function checkZips() {
  const all = await extract(fs.readFileSync(root+'.zip'));
  const wanted = new Set(['index.html','base.css','directory.css','cases.js','directory.js']);
  for (const id of Object.keys(projects)) {
    const name = 'packages/'+id+'.zip';
    wanted.add(name);
    const archive=await extract(read(name));
    for (const part of ['index.html','app.js','styles.css']) assert.ok(archive.file(id+'/'+part));
    for (const [file,entry] of Object.entries(archive.files)) {
      assert.ok(file.startsWith(id+'/') && !file.includes('..'),file);
      assert.match(file,/^[a-z]+\/(?:(?:index\.html|app\.js|tools\.js|styles\.css|base\.css)|media\/[a-z]+\.webp)$/);
      wanted.add(file);
      const body=await entry.async('nodebuffer');
      assert.ok(read(file).equals(body),file);
      if (file.endsWith('.webp')) continue;
      const text=body.toString();
      assert.doesNotMatch(text,/\.\.\/|@keyframes|\b(?:transition|animation)(?:-[a-z]+)?\s*:|\.animate\(|requestAnimationFrame|setInterval|<animate\b|SKILL\.md|StyleLab/i,file);
      for (const match of text.matchAll(/media\/[a-z]+\.webp/g)) assert.ok(archive.file(id+'/'+match[0]),file);
    }
  }
  assert.deepEqual(Object.keys(all.files).sort(),[...wanted].map(f=>'motion-demos/'+f).sort());
  for (const file of wanted) assert.ok(read(file).equals(await all.file('motion-demos/'+file).async('nodebuffer')),file);
  console.log('ZIP contents verified',wanted.size,'files');
}

async function businessLayout(page) {
  const result=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth>innerWidth,
    unnamed:[...document.querySelectorAll('button')].filter(b=>!b.textContent.trim()&&!b.ariaLabel&&!b.hasAttribute('aria-labelledby')).map(b=>b.outerHTML)
  }));
  assert.deepEqual(result,{overflow:false,unnamed:[]},page.url());
}
async function layout(page) {
  await businessLayout(page);
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0,page.url());
}
async function download(page,selector) {
  const [file] = await Promise.all([page.waitForEvent('download'),page.locator(selector).click()]);
  assert.equal(await file.failure(),null);
  return fs.readFileSync(await file.path());
}
async function directory(page) {
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.lastCopy=text;}}}));
  await page.goto(local('index.html'));
  await layout(page);
  assert.equal(await page.locator('.trial').count(),trials.length);
  await page.click('#help');
  await page.keyboard.press('Escape');
  const prompts = await page.evaluate(async()=>{
    const list=[];
    for(const article of document.querySelectorAll('article')) {
      const results=[];
      for (const mode of ['skill','text','none']) {
        document.querySelector('#material').value=mode;
        article.querySelector('.task').click();
        await Promise.resolve();
        results.push(window.lastCopy);
      }
      article.querySelector('[data-copy=review]').click();
      await Promise.resolve();
      list.push([article.dataset.case,article.querySelector('a').getAttribute('href'),...results,window.lastCopy]);
    }
    return list;
  });
  for (const [id,url,skill,text,plain,review] of prompts) {
    const t=trials.find(item=>item.id===id);
    assert.equal(url,t.project+'/index.html#'+t.anchor);
    assert.ok(skill.includes('stylelab-'+id+'/SKILL.md'));
    assert.ok(text.includes('粘贴')&&plain.includes('不查阅'));
    for (const body of [skill,text,plain]) {
      assert.ok(body.includes(t.step)&&body.includes(t.target)&&body.includes(t.name)&&!body.includes(t.check),id);
    }
    assert.ok(review.includes(t.check),id);
  }
  await page.fill('#find','round-no-match');
  await page.click('[data-reset]');
  await page.fill('#find','ring-proof');
  assert.equal(await page.locator('.trial').count(),1);
  await page.fill('#find','');
  await page.click('nav [data-id=settings]');
  assert.equal(await page.locator('.trial').count(),3);
  assert.ok((await download(page,'[data-project=settings] [download]')).equals(read('packages/settings.zip')));
  await page.setViewportSize({width:320,height:750});
  await page.selectOption('#project','trip');
  await layout(page);
  await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('clipboard unavailable');});
  await page.locator('.task').first().click();
  assert.ok((await page.inputValue('#manual textarea')).includes('遮罩揭示'));
  await page.keyboard.press('Escape');
  console.log('Directory, links, search, clipboard modes and fallback passed');
}

async function exercise(page,id,width,candidate) {
  const checkLayout=candidate ? businessLayout : layout;
  const tap=selector=>width<600?page.locator(selector).tap():page.locator(selector).click();
  const text=selector=>page.locator(selector).innerText();
  const attr=(selector,name)=>page.locator(selector).getAttribute(name);
  const wait=(selector,part)=>page.waitForFunction(([s,value])=>document.querySelector(s)?.textContent.includes(value),[selector,part]);
  const count=selector=>page.locator(selector).count();
  const visit=async(query='',delay=130)=>{
    await page.goto((candidate?.url || local(id+'/index.html'))+'?delay='+delay+query);
    await checkLayout(page);
  };
  // 业务动作和可访问状态在输入时断言。仅普通动效副本允许画面稍后到达。
  const moving=candidate && !await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finalText=async(selector,expected)=>{
    assert.ok(await page.locator(selector).evaluate(node=>node instanceof HTMLElement),selector+' 必须保留 HTML 读数接口');
    if (moving) await page.waitForFunction(([s,v])=>document.querySelector(s)?.innerText===v,[selector,expected],{timeout:3000});
    assert.equal(await text(selector),expected);
  };
  const covered=[];
  const mark=(...ids)=>covered.push(...ids);
  await visit();
  for (const t of trials.filter(t=>t.project===id)) assert.equal(await count('#'+t.anchor),1,t.id);
  switch (id) {
    case 'gallery': {
      assert.equal(await count('#collage .photo'),3);
      assert.equal(await count('#credits li'),12);
      await page.locator('#enter').focus();
      await page.keyboard.press('Enter');
      assert.equal(await text('#workTitle'),'破晓');
      await page.keyboard.press('Escape');
      await tap('[data-work="2"]');
      assert.equal(await text('#workTitle'),'正午');
      await tap('#card');
      assert.match(await text('#card'),/光/);
      await page.keyboard.press('Space');
      assert.equal(await count('#card .photo'),1);
      await tap('#next');
      assert.equal(await text('#workTitle'),'雨后');
      await page.keyboard.press('ArrowRight');
      assert.equal(await text('#workTitle'),'破晓');
      await tap('#prev');
      await page.keyboard.press('Escape');
      assert.ok(await page.locator('[data-work="2"]').evaluate(b=>b===document.activeElement));
      await tap('#edition button:last-child');
      assert.equal(await attr('#edition button:last-child','aria-pressed'),'true');
      // 换景不能阻止访问新作品。在核对换景末帧之前进入，避免漏掉短暂打开旧展期的问题。
      await tap('#enter');
      assert.equal(await text('#workTitle'),'窗边');
      await tap('#next');
      assert.equal(await text('#workTitle'),'早班');
      await tap('#close');
      await finalText('#exhibit','烟火日常');
      mark('magnetic','parallax','word-cascade','palette-wipe','shared','flip','slide','marquee');
      break;
    }
    case 'settings': {
      await visit('&fail=once');
      const key='[data-key=mentions]';
      await tap(key);
      assert.equal(await attr(key,'aria-pressed'),'false');
      await tap('[type=reset]');
      assert.equal(await attr(key,'aria-pressed'),'true');
      await page.keyboard.press('Space');
      await tap('#preferences [type=submit]');
      await wait('footer p','保存失败');
      assert.equal(await attr(key,'aria-pressed'),'false');
      await tap('#preferences [type=submit]');
      await wait('footer p','更改已保存');
      await page.reload();
      assert.equal(await attr(key,'aria-pressed'),'false');
      await tap('#invite button');
      await wait('#invite [role=status]','退回');
      assert.equal(await page.inputValue('#email'),'lin@example.com');
      await tap('#invite button');
      await wait('#invite [role=status]','已向');
      assert.equal(await page.inputValue('#email'),'');
      mark('spring','ripple','icon-scene');
      break;
    }
    case 'journal': {
      await visit('&fail=once');
      const first='#stories article:first-child .like';
      await tap(first);
      assert.ok((await text(first)).includes('129'));
      await wait('#stories [role=status]','失败');
      assert.ok((await text(first)).includes('128'));
      await tap('#tip');
      assert.match(await attr('#query','placeholder'),/花园/);
      await tap('#more');
      assert.equal(await count('#stories article'),6);
      await tap('#refresh');
      await wait('#count','3 / 9');
      assert.equal(await attr('#stories article:first-child','data-id'),'3');
      await page.fill('#query','咖啡');
      await tap('#search .primary');
      await wait('#count','2 / 2');
      await page.fill('#query','沙漠');
      await tap('#search .primary');
      await wait('#count','没有找到');
      await tap('#clear');
      await visit('&fail=once');
      await page.fill('#query','咖啡');
      await tap('#search .primary');
      await wait('#count','失败');
      await tap('#retry');
      await wait('#count','2 / 2');
      // 取消路径使用独立慢请求，确认仍在处理中，并等过原本的完成时间。
      await visit('',1100);
      await page.fill('#query','咖啡');
      await tap('#search .primary');
      assert.equal(await attr('#count','aria-busy'),'true');
      await tap('#cancel');
      await tap('#question .primary');
      assert.equal(await attr('#reply','aria-busy'),'true');
      await tap('#stop');
      await page.waitForTimeout(1150);
      assert.equal(await text('#count'),'操作已取消');
      assert.equal(await attr('#count','aria-busy'),'false');
      assert.equal(await count('#stories article'),3);
      assert.equal(await text('#reply'),'操作已取消');
      assert.equal(await count('#chat b'),0);
      await visit();
      await tap('#question .primary');
      await wait('#reply','已回复');
      assert.equal(await count('#chat b'),1);
      mark('like','typing','stagger','shimmer','floating-type','loader');
      break;
    }
    case 'files': {
      await visit('&fail=once');
      await tap('#run');
      assert.ok(await page.isDisabled('#record'));
      await wait('#report','单独重试');
      assert.equal(await count('#checks button'),1);
      await tap('#checks button');
      await wait('#report','全部通过');
      assert.match((await download(page,'#record')).toString(),/文件校验 · 已通过/);
      await tap('#assets input[value="2"]');
      await tap('#assets input[value="3"]');
      assert.ok(await page.isDisabled('#record'));
      await visit('',1100);
      await tap('[data-job=inspect]');
      assert.equal(await attr('#status','aria-busy'),'true');
      await tap('#cancel');
      await page.waitForTimeout(1150);
      assert.equal(await text('#status'),'操作已取消');
      await visit();
      for (const i of [2,3]) await tap('#assets input[value="'+i+'"]');
      for(const action of ['inspect','tags','layout','palette','pixels','stats','export']) {
        await tap('[data-job='+action+']');
        await wait('#status','已处理 2');
        if(action==='layout') assert.equal(await count('#output .photo'),2);
        else if(action==='pixels') assert.equal(await count('#output canvas'),2);
        else assert.match(await text('#output'),({inspect:/台灯/,tags:/餐具/,palette:/#eb602d/,stats:/466 KB/,export:/马克杯/})[action]);
      }
      const list=(await download(page,'#output button')).toString();
      assert.ok(list.includes('台灯')&&!list.includes('花瓶'));
      for (const i of [0,1,3,1]) await tap('#assets input[value="'+i+'"]');
      await tap('[data-job=layout]');
      await wait('#status','已处理 2');
      assert.deepEqual(await page.locator('#output .photo').evaluateAll(nodes=>nodes.map(n=>n.className.match(/\bq\d+\b/)?.[0])),['q1','q3']);
      mark('dot-field','stack-blocks','nested-squares','flip-tile','pixel-snake','sand-turn','fold-sheet','signal-path');
      break;
    }
    case 'player': {
      await tap('#play');
      await page.waitForFunction(()=>document.querySelector('#seek').valueAsNumber>0);
      await tap('#play');
      await tap('#cues button:nth-child(3)');
      await wait('#caption','远方');
      await page.selectOption('#speed','0.5');
      await tap('#tracks button:nth-child(2)');
      assert.equal(await text('#title'),'花园以南');
      assert.equal(await page.inputValue('#seek'),'0');
      await tap('#scan');
      await wait('#device','发现 2');
      await tap('#speakers button:first-child');
      await wait('#device','已连接窗边');
      await tap('#disconnect');
      assert.equal(await text('#device'),'本机播放');
      mark('layout-flip','wave','caption-track','tide-ring','signal-return');
      break;
    }
    case 'trip': {
      for(const [action,time] of [['#later','10:00'],['#earlier','09:59']]) {
        await tap(action);
        assert.equal(await attr('#departure','aria-label') ?? await text('#departure'),time);
        await finalText('#departure',time);
      }
      await tap('#sync');
      await wait('#syncState','已同步');
      await tap('#days button:last-child');
      assert.ok((await text('#route')).startsWith('云岭'));
      await tap('#plan');
      await wait('#planState','58 分钟');
      await tap('#expand');
      assert.equal(await attr('#expand','aria-expanded'),'true');
      await tap('#expand');
      for (let i=0;i<3;i++) await tap('#advance');
      assert.match(await text('#planState'),/已抵达观景台/);
      await tap('#reverse');
      assert.equal(await attr('#path','points'),'');
      await tap('#all');
      assert.equal(await attr('#all','aria-expanded'),'true');
      if (moving) await page.locator('.pass:visible').nth(2).waitFor({state:'visible',timeout:2400});
      assert.equal(await count('.pass:visible'),3);
      await tap('#all');
      assert.equal(await attr('#all','aria-expanded'),'false');
      if (moving) await page.locator('.pass:visible').nth(1).waitFor({state:'hidden',timeout:2400});
      assert.equal(await count('.pass:visible'),1);
      await tap('#reserve');
      await wait('#seat','预约成功');
      await tap('#release');
      assert.equal(await text('#seat'),'尚未预约');
      mark('reveal','vector-fold','route-flight','square-lap','split-flap','clock-hands','tilt','sheet-stack','pendulum');
      break;
    }
    case 'goals': {
      await tap('#increase');
      await tap('#increase');
      assert.equal(await text('#goalState'),'步行还差 1,520 步');
      await finalText('#reading','8,480 / 10,000 步');
      await tap('#metrics button:nth-child(2)');
      await tap('#increase');
      assert.equal(await text('#goalState'),'骑行还差 3.8 公里');
      await finalText('#reading','6.2 / 10 公里');
      await finalText('#metrics button:nth-child(2) b','62%');
      await tap('#metrics button:last-child');
      await tap('#increase');
      assert.match(await text('#goalState'),/达成/);
      await tap('#checkin');
      assert.equal(await count('#streak b'),1);
      await tap('#days button:last-child');
      assert.equal(await count('#streak b'),0);
      await tap('#addDrink');
      assert.equal(await page.inputValue('#amount'),'1250');
      await tap('#save');
      assert.match(await text('#receipt'),/1,250/);
      await finalText('#level','62.5%');
      assert.deepEqual(await page.locator('#period button').allTextContents(),['本周','上周','本月累计']);
      await tap('#period button:last-of-type');
      assert.equal(await attr('#leaders li:first-child','data-person'),'2');
      await tap('#period button:nth-of-type(2)');
      assert.match(await text('#ranking h2'),/上周/);
      mark('counter','progress','confetti','bounce','tile-wave','liquid-meter','line-race','indicator');
      break;
    }
    case 'studio': {
      await page.fill('#owner','叶 & 林');
      await tap('#outline button:last-child');
      await tap('#ink button:nth-child(2)');
      await tap('#tool button:nth-child(2)');
      await tap('#stamp');
      await tap('#print');
      await tap('#undo');
      assert.equal(await count('#marks path'),1);
      await tap('#sign');
      assert.equal(await attr('#signature','visibility'),'hidden');
      await tap('#sign');
      const svg=(await download(page,'#export')).toString();
      assert.ok(svg.includes('叶 &amp; 林')&&svg.includes('#225343')&&svg.includes('rx="21"')&&svg.includes('visibility="visible"'));
      mark('morph','shape-shift','ink-trail');
      break;
    }
    case 'lesson': {
      assert.equal(await count('#area path'),12);
      await tap('#arrange');
      await tap('#area .group button:last-child');
      assert.equal(await count('#area path'),24);
      assert.match(await text('#formula'),/π/);
      await tap('#volume .group button:last-child');
      await tap('#count');
      assert.equal(await count('#volume [data-cell]'),27);
      assert.match(await text('#answer'),/27/);
      for (const [action,height] of [['#lift',60],['#flat',0]]) {
        await tap(action);
        assert.equal(await page.inputValue('#height'),String(height));
        assert.equal(await text('#offset'),height+' mm');
        const aligned=({h,hold})=>{
          const nodes=[...document.querySelectorAll('#chain svg circle')];
          const ok=nodes.length===8 && nodes.every((n,i)=>Math.abs(Number(n.getAttribute('cy'))-(92-h*(7-i)/7))<0.1);
          if (!hold) return ok;
          // 弹簧过零时不能只取一帧。八点需连续 120ms 位于目标范围内。
          if (!ok || window.chainCheck?.h!==h) window.chainCheck=null;
          if (ok && !window.chainCheck) window.chainCheck={h,at:performance.now()};
          return ok && performance.now()-window.chainCheck.at>=120;
        };
        if (moving) await page.waitForFunction(aligned,{h:height,hold:true},{timeout:3800});
        assert.ok(await page.evaluate(aligned,{h:height}),'八个点应回到各自的静止坐标');
        assert.equal(await attr('#chain circle:first-of-type','cy'),String(92-height));
      }
      await tap('#finish');
      assert.equal(await count('#distance rect[x="342"]'),4);
      await tap('#start');
      assert.equal(await count('#distance rect[x="42"]'),4);
      mark('ring-proof','iso-blocks','spring-chain','easing');
      break;
    }
  }
  assert.deepEqual(covered.sort(),trials.filter(t=>t.project===id).map(t=>t.id).sort());
  await checkLayout(page);
}

async function run() {
  const candidate=candidateFrom(process.argv.slice(2));
  if (!candidate) await checkZips();
  const browser = await launch(['--mute-audio']);
  const issues=[];
  try {
    async function check(id,width,fn) {
      const page=await browser.newPage({viewport:{width,height:900},locale:'zh-CN',hasTouch:width<600,reducedMotion:width===320?'reduce':'no-preference'});
      page.setDefaultTimeout(4500);
      page.on('console',msg=>{if (msg.type()==='error') issues.push([id,msg.text()]);});
      page.on('pageerror',e=>issues.push([id,e.message]));
      page.on('requestfailed',r=>{if (!r.failure()?.errorText.includes('ERR_ABORTED')) issues.push([id,r.url(),r.failure()]);});
      await page.route(/^https?:/,route=>{issues.push([id,route.request().url()]);return route.abort();});
      try { await fn(page,id,width,candidate); console.log('Passed',id,width); }
      catch (error) { issues.push([id,width,error.stack]); console.error('Failed',id,width,error.message); }
      finally { await page.close(); }
    }
    if (!candidate) await check('directory',1440,directory);
    for (const width of [1440,390,320]) {
      const ids=candidate ? [candidate.id] : Object.keys(projects);
      for(let i=0;i<ids.length;i+=3) await Promise.all(ids.slice(i,i+3).map(id=>check(id,width,exercise)));
    }
    assert.deepEqual(issues,[]);
    if (candidate) console.log(candidate.id,'业务回归通过。动效表现需另行验收。');
    else console.log('Passed all',trials.length,'original business targets at 1440, 390, 320; touch on narrow widths');
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1});
