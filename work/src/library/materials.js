// Five hand-picked colors per style. Action text and secondary ink respond to the surface.
function luminance(color){
  const linear=[1,3,5].map(n=>{
    const v=parseInt(color.slice(n,n+2),16)/255;
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  });
  return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
}
const overColor=color=>luminance(color)>.179?'#000000':'#ffffff';
function paintStyle(item){
  const {colors,treatment}=item.design;
  const [ground,panel,ink,accent,pop]=colors;
  return `data-look="${treatment}" data-design="${item.id}" data-tone="${luminance(panel)<.18?'night':'day'}" style="--ground:${ground};--sheet:${panel};--pen:${ink};--signal:${accent};--second:${pop};--on-signal:${overColor(accent)};--on-second:${overColor(pop)};--on-ground:${overColor(ground)}"`;
}
const artLabels=['日照雪峰','海湾帆船','沙色拱门','茶园山坡','红色人像','蓝天花朵','银色绳结','山间夜屋','橙色台灯','蓝色陶杯','便携收音机','琥珀花瓶','庭院民宿','晨间咖啡','雨中单车','迎光的花','银色耳机'];
function artwork(index,extra='',describe=false,inset='',focus=[50,50]){
  const atlas=['travel','records','goods','habitat','headphones'][Math.floor(index/4)];
  const right=index%2,lower=index%4>1;
  // A quadrant only occupies half of the sprite. Position its subject inside the crop.
  const pos=(focus[0]/2+(right?50:0))+'% '+(focus[1]/2+(lower?50:0))+'%';
  return `<span class="lab-art sheet-${atlas} ${extra}" ${describe?'role="img" aria-label="'+artLabels[index]+'"':'aria-hidden="true"'} style="--art:var(--media-${atlas});--cell:${pos};--cx:${right?-100:0}%;--cy:${lower?-100:0}%">${inset}</span>`;
}
const photoSubjects={0:[68,14],1:[26,22],2:[31,72],3:[89,10],12:[54,59],14:[46,54]};
const scenePhoto=(index,extra='',describe=false)=>artwork(index,extra,describe,'',photoSubjects[index]);
function colorStrip(item){
  return '<span class="color-strip" aria-hidden="true">'+item.design.colors.map(color=>'<i style="background:'+color+'"></i>').join('')+'</span>';
}
