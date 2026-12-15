const {launch,prep,snap}=require('./common.cjs');
(async()=>{const b=await launch();try{
 const p=await prep(b,390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const l=s=>p.locator(s).first(),tap=s=>l(s).tap();
 const c=await p.context().newCDPSession(p);
 await tap('[data-cat=ux]');
 const v=l('.d-swipe');
 await v.evaluate(el=>{el.scrollIntoView({block:'center',behavior:'instant'});window.evts=[];
 for(const k of ['pointerdown','pointerup','pointercancel','touchstart','touchend','click','mousedown','mouseup','gotpointercapture','lostpointercapture']){
 window.addEventListener(k,e=>evts.push([e.type,e.target.className,e.target.dataset.act,Math.round(e.clientX),Math.round(e.clientY)]),{capture:true})
 }});
 await p.waitForTimeout(250);
 const r=await l('.swipe-card').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 for(let k=1;k<=10;k++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-6.5*k,y}]});
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.waitForTimeout(550);
 console.log('state1',await v.evaluate(el=>[el.dataset.step,el.querySelector('.swipe-archive')?.inert]));
 await snap(p,'swipe-1');
 await tap('.swipe-archive');await p.waitForTimeout(500);
 console.log('state2',await v.evaluate(el=>[el.dataset.step,el.querySelector('.swipe-archive')?.inert]));
 console.log(await p.evaluate(()=>evts));await snap(p,'swipe-2');
}finally{await b.close()}})()

