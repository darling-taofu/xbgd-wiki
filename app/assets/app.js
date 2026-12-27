var DATA=null;
var S={tab:'home', type:'flower', group:null, item:null, q:'', mixQ:'', region:'', qual:'', seedcat:'', gx:'', sex:'', subcat:'', place:'', season:'', time:'', weather:'', color:'', style:'', set:''};
var RAR={1:['普通','q1'],3:['优质','q3'],4:['珍稀','q4'],5:['特等','q5'],6:['典藏','rw']};
var OWN_OPTS=[{v:'',t:'全部'},{v:'1',t:'已收集'},{v:'0',t:'未收集'}];
function ownMatch(x){ if(!S.ownf) return true; var o=hasOwn(x); return S.ownf==='1' ? o : !o; }
var OWN=[], FAV=[], BYK={}, RMAP={};
var OWNK='xbgd_own', FAVK='xbgd_fav';
function lsLoad(k){ try{ var v=localStorage.getItem(k); if(v) return JSON.parse(v); }catch(e){} return []; }
function lsSave(k,a){ try{ localStorage.setItem(k,JSON.stringify(a)); }catch(e){} }
function initMaps(){
  OWN=lsLoad(OWNK); FAV=lsLoad(FAVK); BYK={};
  RMAP={}; DATA.recipes.forEach(function(r){ if(!RMAP[r.o]) RMAP[r.o]=r; });
  var packs={flowers:'flower',crops:'crop',seeds:'seed',creatures:'creature',friends:'friend',cloths:'cloth',furniture:'furniture',dishes:'dish',materials:'material',envplants:'envplant'};
  Object.keys(packs).forEach(function(k){
    (DATA[k]||[]).forEach(function(o){ o._k=packs[k]+':'+o.n; BYK[o._k]=o; });
  });
}
function hasOwn(o){ return !!(o&&o._k) && OWN.indexOf(o._k)>=0; }
function hasFav(o){ return !!(o&&o._k) && FAV.indexOf(o._k)>=0; }
function toggleOwn(o){ if(!o||!o._k) return; var i=OWN.indexOf(o._k); if(i>=0) OWN.splice(i,1); else OWN.push(o._k); lsSave(OWNK,OWN); }
function toggleFav(o){ if(!o||!o._k) return; var i=FAV.indexOf(o._k); if(i>=0) FAV.splice(i,1); else FAV.push(o._k); lsSave(FAVK,FAV); }
var STACK=[];
var SROLL=[];
var MAXSTACK=5;
var BASE=null;
var BSY=0;
var REGIONS=['禾夏','塔法','禾夏星屿','塔法星屿','沐雪星屿'];
var REGION_ICON={'禾夏':'img/ic/ic_hexia.svg','塔法':'img/ic/ic_tafa.svg','禾夏星屿':'img/ic/ic_hexia_isle.svg','塔法星屿':'img/ic/ic_tafa_isle.svg','沐雪星屿':'img/ic/ic_snow_isle.svg'};
var GEMOJI={'冰凌花':'❄️','向日葵':'🌻','大花马齿苋':'🌈','小丽花':'🏵️','帝王花':'👑','月季':'🌹','朱顶红':'🌺','百合':'🌸','百子莲':'🪷','紫罗兰':'💜','美人蕉':'🔥','雏菊':'🌼','风铃草':'🎐','矮牵牛':'🎺'};
var GACCENT={'冰凌花':'#7fc8e8','向日葵':'#e8b53d','大花马齿苋':'#d96d9a','小丽花':'#e8894a','帝王花':'#c15a7a','月季':'#d14d6b','朱顶红':'#d9553f','百合':'#e7a2b5','百子莲':'#7d8fd0','紫罗兰':'#8e6bc4','美人蕉':'#e07a3a','雏菊':'#e2c357','风铃草':'#6fa8d6','矮牵牛':'#b06fc4'};
function regionsOf(o){
  var s=o||''; var r=[];
  if(s.indexOf('全地区')>=0){ r.push('禾夏'); r.push('塔法'); }
  if(s.indexOf('H83')>=0) r.push('禾夏星屿');
  if(s.indexOf('H84')>=0) r.push('沐雪星屿');
  if(s.indexOf('T31')>=0) r.push('塔法星屿');
  if(s.indexOf('星屿')<0){
    if(s.indexOf('禾夏')>=0) r.push('禾夏');
    if(s.indexOf('塔法')>=0) r.push('塔法');
  }
  return r.filter(function(x,i){return r.indexOf(x)===i});
}
function qualityFlag(o){
  if(o.ft==='焕彩果王') return '<span class="qflag rw">焕彩</span>';
  var r=RAR[o.r]; if(!r) return '';
  return '<span class="qflag '+r[1]+'">'+r[0]+'</span>';
}
function qualityBadgeSpan(o){
  if(o.ft==='焕彩果王') return '<span class="qbadge rw">焕彩</span>';
  var r=RAR[o.r]; if(!r) return '';
  return '<span class="qbadge '+r[1]+'">'+r[0]+'</span>';
}

function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function byName(n){
  for(var i=0;i<DATA.flowers.length;i++) if(DATA.flowers[i].n===n) return DATA.flowers[i];
  for(var i=0;i<DATA.crops.length;i++) if(DATA.crops[i].n===n) return DATA.crops[i];
  for(var i=0;i<DATA.seeds.length;i++) if(DATA.seeds[i].n===n) return DATA.seeds[i];
  for(var i=0;i<DATA.creatures.length;i++) if(DATA.creatures[i].n===n) return DATA.creatures[i];
  for(var i=0;i<DATA.friends.length;i++) if(DATA.friends[i].n===n) return DATA.friends[i];
  for(var i=0;i<DATA.cloths.length;i++) if(DATA.cloths[i].n===n) return DATA.cloths[i];
  for(var i=0;i<DATA.furniture.length;i++) if(DATA.furniture[i].n===n) return DATA.furniture[i];
  for(var i=0;i<DATA.dishes.length;i++) if(DATA.dishes[i].n===n) return DATA.dishes[i];
  for(var i=0;i<DATA.materials.length;i++) if(DATA.materials[i].n===n) return DATA.materials[i];
  for(var i=0;i<DATA.envplants.length;i++) if(DATA.envplants[i].n===n) return DATA.envplants[i];
  return null;
}
function kindOf(o){
  for(var i=0;i<DATA.flowers.length;i++) if(DATA.flowers[i]===o) return 'flower';
  for(var i=0;i<DATA.crops.length;i++) if(DATA.crops[i]===o) return 'crop';
  for(var i=0;i<DATA.creatures.length;i++) if(DATA.creatures[i]===o) return 'creature';
  for(var i=0;i<DATA.friends.length;i++) if(DATA.friends[i]===o) return 'friend';
  for(var i=0;i<DATA.cloths.length;i++) if(DATA.cloths[i]===o) return 'cloth';
  for(var i=0;i<DATA.furniture.length;i++) if(DATA.furniture[i]===o) return 'furniture';
  for(var i=0;i<DATA.dishes.length;i++) if(DATA.dishes[i]===o) return 'dish';
  for(var i=0;i<DATA.materials.length;i++) if(DATA.materials[i]===o) return 'material';
  for(var i=0;i<DATA.envplants.length;i++) if(DATA.envplants[i]===o) return 'envplant';
  return 'seed';
}
function itemsOfType(t){
  if(t==='flower') return DATA.flowers;
  if(t==='crop') return DATA.crops;
  if(t==='seed') return DATA.seeds;
  if(t==='friend') return DATA.friends;
  if(t==='cloth') return DATA.cloths;
  if(t==='furniture') return DATA.furniture;
  if(t==='dish') return DATA.dishes;
  if(t==='material') return DATA.materials;
  if(t==='envplant') return DATA.envplants;
  if(t==='fish') return DATA.creatures.filter(function(x){return x.cat==='水生生物'});
  if(t==='coast') return DATA.creatures.filter(function(x){return x.cat==='海岸生物'});
  if(t==='land') return DATA.creatures.filter(function(x){return x.cat==='陆生生物'});
  return [];
}
function imgOf(n){var o=byName(n);return o&&o.img?'img/'+o.img:''}
function imgTag(n,cls){
  var src=imgOf(n);
  if(!src) return '<span class="noimg '+(cls||'')+'">?</span>';
  return '<img src="'+src+'"'+(cls?' class="'+cls+'"':'')+' loading="lazy">';
}
function toast(m){
  var t=$('toast'); t.textContent=m; t.classList.add('on');
  clearTimeout(window.__tt); window.__tt=setTimeout(function(){t.classList.remove('on')},2300);
}

function snapshot(){return {tab:S.tab,type:S.type,group:S.group,item:S.item,q:S.q,region:S.region,qual:S.qual,seedcat:S.seedcat,gx:S.gx,sex:S.sex,subcat:S.subcat,place:S.place,season:S.season,time:S.time,weather:S.weather,color:S.color,style:S.style,set:S.set,ti:S.ti,tf:S.tf,tm1:S.tm1,tm2:S.tm2,ownf:S.ownf,favcat:S.favcat,tr:S.tr,tmat:S.tmat,mixcat:S.mixcat,hcq:S.hcq,plantcat:S.plantcat}}
function apply(p){ S.tab=p.tab; S.type=p.type; S.group=p.group; S.item=p.item; S.q=p.q;
  S.region=p.region||''; S.qual=p.qual||''; S.seedcat=p.seedcat||''; S.gx=p.gx||''; S.sex=p.sex||''; S.subcat=p.subcat||'';
  S.place=p.place||''; S.season=p.season||''; S.time=p.time||''; S.weather=p.weather||''; S.color=p.color||''; S.style=p.style||''; S.set=p.set||'';
  S.ti=p.ti||''; S.tf=p.tf||''; S.tm1=p.tm1||''; S.tm2=p.tm2||''; S.ownf=p.ownf||''; S.favcat=p.favcat||''; S.tr=p.tr||''; S.tmat=p.tmat||''; S.mixcat=p.mixcat||''; S.hcq=p.hcq||''; S.plantcat=p.plantcat||''; }
function sameState(a,b){ return JSON.stringify(a)===JSON.stringify(b); }
function push(){
  if(STACK.length===0 && !BASE){ BASE=snapshot(); BSY=window.scrollY||0; }
  STACK.push(snapshot());
  SROLL.push(window.scrollY||0);
  if(STACK.length>MAXSTACK){ STACK.shift(); SROLL.shift(); }
}
function goBack(){
  if(S.batch){ S.batch=false; S.sel=[]; render(); return; }
  if(S.tab==='dex' && S.item){
    if(STACK.length){
      var p0=STACK.pop();
      var sy0=SROLL.length?SROLL.pop():0;
      apply(p0); render();
      if(STACK.length===0 && BASE && sameState(p0,BASE)) BASE=null;
      window.scrollTo(0, sy0);
      if(window.requestAnimationFrame) requestAnimationFrame(function(){ window.scrollTo(0, sy0); });
      return;
    }
    S.item=null; render(); return;
  }
  if(S.tab==='fav' && S.favcat){ S.favcat=''; render(); return; }
  if(S.tab==='fav' && S.qual){ S.qual=''; render(); return; }
  if(S.tab==='fav' && S.ownf){ S.ownf=''; render(); return; }
  if(S.q){ S.q=''; var q=$('q'); if(q){q.value=''} render(); return; }
  if(S.tab==='dex' && S.subcat){ S.subcat=''; render(); return; }
  if((S.tab==='dex'||S.tab==='mix') && S.region){ S.region=''; render(); return; }
  if((S.tab==='dex'||S.tab==='mix') && S.qual){ S.qual=''; render(); return; }
  if(S.tab==='dex' && S.ownf){ S.ownf=''; render(); return; }
  if(S.tab==='dex' && S.gsmode){ S.gsmode=false; render(); return; }
  if(S.tab==='dex' && S.seedcat){ S.seedcat=''; render(); return; }
  if(S.tab==='dex' && S.gx){ S.gx=''; render(); return; }
  if(S.tab==='dex' && S.sex){ S.sex=''; render(); return; }
  if(S.tab==='dex' && S.place){ S.place=''; render(); return; }
  if(S.tab==='dex' && S.season){ S.season=''; render(); return; }
  if(S.tab==='dex' && S.time){ S.time=''; render(); return; }
  if(S.tab==='dex' && S.weather){ S.weather=''; render(); return; }
  if(S.tab==='dex' && S.color){ S.color=''; render(); return; }
  if(S.tab==='dex' && S.style){ S.style=''; render(); return; }
  if(S.tab==='dex' && S.set){ S.set=''; render(); return; }
  if(STACK.length){
    var p=STACK.pop();
    var sy=SROLL.length?SROLL.pop():0;
    apply(p); render();
    if(STACK.length===0 && BASE && sameState(p,BASE)){ BASE=null; }
    window.scrollTo(0, sy);
    if(window.requestAnimationFrame) requestAnimationFrame(function(){ window.scrollTo(0, sy); });
    return;
  }
  if(BASE){ var b=BASE; BASE=null; apply(b); render(); window.scrollTo(0, BSY||0); return; }
  if(window.Android && window.Android.finish) window.Android.finish();
}
window.__appBack=goBack;

function card(o){
  var sub=o.c||o.ft||o.sub||(o.job?o.job:'')||o.t||'';
  if(!sub && o.p===undefined && o.ft===undefined && /种子$/.test(o.n)) sub='种子';
  var own=hasOwn(o), fav=hasFav(o);
  var seld=S.batch && o._k && S.sel.indexOf(o._k)>=0;
  return '<div class="card'+(own?' owned':'')+(seld?' seld':'')+'" data-act="item" data-k="'+esc(o._k||'')+'" data-n="'+esc(o.n)+'">'+qualityFlag(o)+imgTag(o.n,'cimg')
    + (fav?'<span class="favmark">★</span>':'')
    + (own?'<span class="ownedmark">✓</span>':'')
    + (seld?'<span class="selmark">✓</span>':'')
    + '<div class="nm">'+esc(o.n)+'</div>'
    + '<div class="sub">'+esc(sub)+'</div></div>';
}

function homeView(){
  var h='<div class="hero"><img class="hdeco hd1" src="img/ic/ic_butterfly.svg"><img class="hdeco hd2" src="img/ic/ic_sprout.svg"><img class="hdeco hd3" src="img/ic/ic_flower.svg"><div class="hero-t">星布谷Wiki</div>'
   + '<div class="hero-s">鲜花 · 作物 · 生物 · 岛民 · 服装 · 家具 · 食谱 · 材料</div>'
   + '</div>';
  h+='<div class="stats">'
   + '<div class="stat" data-act="go" data-to="flower"><b>'+DATA.flowers.length+'</b><span>鲜花</span></div>'
   + '<div class="stat" data-act="go" data-to="crop"><b>'+DATA.crops.length+'</b><span>作物</span></div>'
   + '<div class="stat" data-act="go" data-to="fish"><b>'+DATA.creatures.length+'</b><span>生物</span></div>'
   + '<div class="stat" data-act="go" data-to="friend"><b>'+DATA.friends.length+'</b><span>岛民</span></div>'
   + '<div class="stat" data-act="go" data-to="seed"><b>'+DATA.seeds.length+'</b><span>种子</span></div>'
   + '<div class="stat" data-act="go" data-to="cloth"><b>'+DATA.cloths.length+'</b><span>服装</span></div>'
   + '<div class="stat" data-act="go" data-to="furniture"><b>'+DATA.furniture.length+'</b><span>家具</span></div>'
   + '<div class="stat" data-act="go" data-to="dish"><b>'+DATA.dishes.length+'</b><span>食谱</span></div>'
   + '<div class="stat" data-act="go" data-to="material"><b>'+DATA.materials.length+'</b><span>材料</span></div>'
   + '<div class="stat" data-act="tab" data-tab="mix"><b>'+DATA.recipes.length+'</b><span>配方</span></div></div>';
  h+='<div class="quick">'
   + '<div class="qbtn" data-act="go" data-to="flower"><span class="qb-ic">❀</span><span>花图鉴<small>14 种花，全颜色</small></span></div>'
   + '<div class="qbtn" data-act="go" data-to="crop"><span class="qb-ic">✿</span><span>作物图鉴<small>17 种，含果王</small></span></div>'
   + '<div class="qbtn" data-act="tab" data-tab="mix"><span class="qb-ic">⇄</span><span>杂交速查<small>谁和谁配出什么</small></span></div>'
   + '<div class="qbtn" data-act="tab" data-tab="plant"><span class="qb-ic">☘</span><span>种植方法<small>摆法、浇水、防退化</small></span></div>'
   + '<div class="qbtn" data-act="random"><span class="qb-ic">✦</span><span>随机看看<small>随便翻一个条目</small></span></div>'
   + '</div>';
  h+='<div class="sec-t">小提示</div><div class="muted">搜索框能搜花、作物、种子和颜色；点任意一项看详情，配方里的亲本也能点。</div>';
  var allarr=[].concat(DATA.flowers,DATA.crops,DATA.seeds,DATA.creatures,DATA.friends,DATA.cloths,DATA.furniture,DATA.dishes,DATA.materials,DATA.envplants);
  var owncnt=0; allarr.forEach(function(x){ if(hasOwn(x)) owncnt++; });
  h+='<div class="sec-t">我的收集</div><div class="ownsum">已收集 <b>'+owncnt+'</b> / '+allarr.length+' 项</div>';
  var favarr=[]; FAV.forEach(function(k){ if(BYK[k]) favarr.push(BYK[k]); });
  if(favarr.length){
    h+='<div class="sec-t">我的收藏 <small>'+favarr.length+'</small></div><div class="grid">'+favarr.map(card).join('')+'</div>';
  }
  return h;
}

var SEEDCATS=['花种子','作物种子','树种子','灌木种子'];
function seedCat(s){
  var p=byName(s.n.replace(/种子$/,''));
  if(p){
    for(var i=0;i<DATA.flowers.length;i++) if(DATA.flowers[i]===p) return '花种子';
    return '作物种子';
  }
  if(/丛种子$/.test(s.n)) return '灌木种子';
  if(/树种子$/.test(s.n) || s.n==='竹子种子') return '树种子';
  return '其他种子';
}
function seedRegions(s){
  var p=byName(s.n.replace(/种子$/,''));
  if(p){
    var rr=regionsOf(p.o).map(function(x){
      return x.indexOf('星屿')>=0 ? (x.indexOf('禾夏')>=0 ? '禾夏' : '塔法') : x;
    });
    return rr.filter(function(x,i){return rr.indexOf(x)===i});
  }
  var r=[];
  if(s.n.indexOf('禾夏')>=0) r.push('禾夏');
  if(s.n.indexOf('塔法')>=0) r.push('塔法');
  if(s.ob.indexOf('禾夏星海')>=0) r.push('禾夏');
  if(s.ob.indexOf('塔法星海')>=0) r.push('塔法');
  if(s.ob.indexOf('沐雪')>=0) r.push('禾夏');
  if(!r.length) r=['禾夏','塔法'];
  return r.filter(function(x,i){return r.indexOf(x)===i});
}
function fbox(key,title,opts,cur){
  var curLabel='全部';
  opts.forEach(function(o){ if(o.v===cur) curLabel=o.t; });
  var h='<details class="fbox"><summary><span class="ft">'+title+'</span><span class="fsel">'+esc(curLabel)+'</span></summary><div class="fopts">';
  opts.forEach(function(o){
    h+='<button class="fopt'+(o.v===cur?' on':'')+'" data-act="fset" data-key="'+key+'" data-val="'+esc(o.v)+'">'+(o.icon?'<img src="'+o.icon+'" class="fic">':'')+esc(o.t)+'</button>';
  });
  return h+'</div></details>';
}
function regionOpts(list){
  var a=[{v:'',t:'全部',icon:'img/ic/ic_all.svg'}];
  (list||REGIONS).forEach(function(r){ a.push({v:r,t:r,icon:REGION_ICON[r]||''}); });
  return a;
}

function batchBarHtml(){
  return '<div class="batchbar">'
   + '<div class="binfo">已选 <b>'+S.sel.length+'</b> 项</div>'
   + '<div class="bbtns">'
   + '<button data-act="bact" data-op="own">标为已收集</button>'
   + '<button data-act="bact" data-op="unown">取消收集</button>'
   + '<button data-act="bact" data-op="fav">加入收藏</button>'
   + '<button data-act="bact" data-op="unfav">取消收藏</button>'
   + '</div></div>';
}

function dexView(){
  if(S.item) return detailView(S.item);
  if(S.q) return searchView();
  var h='<div class="chips">'
   + '<button class="chip'+(S.type==='flower'?' on':'')+'" data-act="type" data-type="flower">鲜花</button>'
   + '<button class="chip'+(S.type==='crop'?' on':'')+'" data-act="type" data-type="crop">作物</button>'
   + '<button class="chip'+(S.type==='seed'?' on':'')+'" data-act="type" data-type="seed">种子</button>'
   + '<button class="chip'+(S.type==='fish'?' on':'')+'" data-act="type" data-type="fish">鱼</button>'
   + '<button class="chip'+(S.type==='coast'?' on':'')+'" data-act="type" data-type="coast">海岸</button>'
   + '<button class="chip'+(S.type==='land'?' on':'')+'" data-act="type" data-type="land">虫</button>'
   + '<button class="chip'+(S.type==='friend'?' on':'')+'" data-act="type" data-type="friend">岛民</button>'
   + '<button class="chip'+(S.type==='cloth'?' on':'')+'" data-act="type" data-type="cloth">服装</button>'
   + '<button class="chip'+(S.type==='furniture'?' on':'')+'" data-act="type" data-type="furniture">家具</button>'
   + '<button class="chip'+(S.type==='dish'?' on':'')+'" data-act="type" data-type="dish">食谱</button>'
   + '<button class="chip'+(S.type==='material'?' on':'')+'" data-act="type" data-type="material">材料</button>'
   + '<button class="chip'+(S.type==='envplant'?' on':'')+'" data-act="type" data-type="envplant">环境植物</button>'
   + '</div>';

  var titems=itemsOfType(S.type);
  var town=0; titems.forEach(function(x){ if(hasOwn(x)) town++; });
  var tpct=titems.length?Math.round(town*100/titems.length):0;
  h+='<div class="prog"><div class="progbar"><i style="width:'+tpct+'%"></i></div><span>已收集 '+town+' / '+titems.length+'</span></div>';
  h+='<div class="batchrow"><button class="chip'+(S.batch?' on':'')+'" data-act="batch">'+(S.batch?'退出批量':'批量选择')+'</button>'
   + (S.batch?'<button class="chip" data-act="bselall">全选</button><button class="chip" data-act="bselnone">清空</button>':'')
   + '<span class="muted">'+(S.batch?'点卡片多选，再点底部按钮批量操作':'')+'</span></div>';

  if(S.type==='seed'){
    h+='<div class="filters">'+fbox('region','地区',regionOpts(['禾夏','塔法']),S.region)
      + fbox('seedcat','种类',[{v:'',t:'全部'}].concat(SEEDCATS.map(function(c){return {v:c,t:c}})),S.seedcat)
      + fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>';
    var slist=DATA.seeds.filter(function(x){
      if(S.region && seedRegions(x).indexOf(S.region)<0) return false;
      if(S.seedcat && seedCat(x)!==S.seedcat) return false;
      if(!ownMatch(x)) return false;
      return true;
    });
    if(S.region || S.seedcat || S.ownf){
      h+='<div class="sec-t">筛选结果 <small>'+slist.length+' 种</small></div>';
      h+= slist.length? '<div class="grid">'+slist.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
      return h;
    }
    SEEDCATS.forEach(function(cat){
      var arr2=DATA.seeds.filter(function(x){return seedCat(x)===cat});
      h+='<div class="sec-t">'+cat+' <small>'+arr2.length+' 种</small></div>';
      h+= arr2.length? '<div class="grid">'+arr2.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
    });
    return h;
  }

  if(S.type==='friend'){
    var gxOpts=[{v:'',t:'全部'},{v:'禾夏',t:'禾夏'},{v:'塔法',t:'塔法'},{v:'诺森',t:'诺森'}];
    var sexOpts=[{v:'',t:'全部'},{v:'男',t:'男'},{v:'女',t:'女'}];
    h+='<div class="filters">'+fbox('gx','星系',gxOpts,S.gx)+fbox('sex','性别',sexOpts,S.sex)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>';
    var fl=DATA.friends.filter(function(x){
      if(S.gx && x.gx!==S.gx) return false;
      if(S.sex && x.sex!==S.sex) return false;
      if(!ownMatch(x)) return false;
      return true;
    });
    h+='<div class="sec-t">岛民 <small>'+fl.length+' 位</small></div>';
    h+= fl.length? '<div class="grid">'+fl.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
    return h;
  }

  if(S.type==='fish' || S.type==='coast' || S.type==='land'){
    var bcat = S.type==='fish' ? '水生生物' : (S.type==='coast' ? '海岸生物' : '陆生生物');
    var bq=[{v:'',t:'全部'},{v:'1',t:'普通'},{v:'3',t:'优质'},{v:'4',t:'珍稀'},{v:'5',t:'特等'}];
    var allsubs=[];
    DATA.creatures.forEach(function(x){ if(x.cat===bcat && x.sub && allsubs.indexOf(x.sub)<0) allsubs.push(x.sub); });
    var subOpts=[{v:'',t:'全部'}];
    allsubs.forEach(function(x){ subOpts.push({v:x,t:x}); });
    var pls=[],szs=[],tms=[],ws=[];
    DATA.creatures.forEach(function(x){
      if(x.cat!==bcat) return;
      if(x.pl && pls.indexOf(x.pl)<0) pls.push(x.pl);
      String(x.sz||'').split('、').forEach(function(v){ if(v && szs.indexOf(v)<0) szs.push(v); });
      if(x.tm && tms.indexOf(x.tm)<0) tms.push(x.tm);
      if(x.w && ws.indexOf(x.w)<0) ws.push(x.w);
    });
    function tuns(arr){
      var o=[{v:'',t:'全部'}];
      arr.forEach(function(v){ o.push({v:v,t:v}); });
      return o;
    }
    h+='<div class="filters filters3">'+fbox('region','地区',regionOpts(REGIONS),S.region)+fbox('qual','品质',bq,S.qual)+fbox('subcat','种类',subOpts,S.subcat)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>'
     + '<div class="filters filters4">'+fbox('place','出没地',tuns(pls),S.place)+fbox('season','季节',tuns(szs),S.season)+fbox('time','时间',tuns(tms),S.time)+fbox('weather','天气',tuns(ws),S.weather)+'</div>';
    var cl=DATA.creatures.filter(function(x){
      if(x.cat!==bcat) return false;
      if(S.region && regionsOf(x.o).indexOf(S.region)<0) return false;
      if(S.qual && String(x.r)!==S.qual) return false;
      if(S.subcat && x.sub!==S.subcat) return false;
      if(S.place && String(x.pl||'').indexOf(S.place)<0) return false;
      if(S.season && !(String(x.sz||'').indexOf(S.season)>=0 || x.sz==='全年')) return false;
      if(S.time && !(x.tm===S.time || x.tm==='全天')) return false;
      if(S.weather && !(x.w===S.weather || x.w==='任意天气')) return false;
      if(!ownMatch(x)) return false;
      return true;
    });
    if(S.region || S.qual || S.subcat || S.place || S.season || S.time || S.weather || S.ownf){
      h+='<div class="sec-t">筛选结果 <small>'+cl.length+' 种</small></div>';
      h+= cl.length? '<div class="grid">'+cl.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
      return h;
    }
    var subs=[];
    cl.forEach(function(x){ if(subs.indexOf(x.sub)<0) subs.push(x.sub); });
    subs.forEach(function(sb){
      var l=cl.filter(function(x){return x.sub===sb});
      h+='<div class="sec-t">'+esc(sb)+' <small>'+l.length+' 种</small></div>';
      h+= '<div class="grid">'+l.map(card).join('')+'</div>';
    });
    return h;
  }

  if(S.type==='envplant'){
    var eopts=[{v:'',t:'全部'},{v:'树木',t:'树木'},{v:'灌木丛',t:'灌木丛'}];
    h+='<div class="filters">'+fbox('region','地区',regionOpts(REGIONS),S.region)+fbox('subcat','种类',eopts,S.subcat)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>';
    var el=DATA.envplants.filter(function(x){
      if(S.region && regionsOf(x.o).indexOf(S.region)<0) return false;
      if(S.subcat && x.t!==S.subcat) return false;
      if(!ownMatch(x)) return false;
      return true;
    });
    if(S.region || S.subcat || S.ownf){
      h+='<div class="sec-t">筛选结果 <small>'+el.length+' 种</small></div>';
      h+= el.length? '<div class="grid">'+el.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
      return h;
    }
    ['树木','灌木丛'].forEach(function(v){
      var l=DATA.envplants.filter(function(x){return x.t===v});
      h+='<div class="sec-t">'+v+' <small>'+l.length+' 种</small></div>';
      h+= l.length? '<div class="grid">'+l.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
    });
    return h;
  }

  if(S.type==='cloth' || S.type==='furniture' || S.type==='dish' || S.type==='material'){
    var EXKEY={cloth:['cloths','cat'],furniture:['furniture','cat'],dish:['dishes','t'],material:['materials','cat']};
    var ex=EXKEY[S.type], ea=DATA[ex[0]], ef=ex[1];
    var evals=[];
    ea.forEach(function(x){ if(x[ef] && evals.indexOf(x[ef])<0) evals.push(x[ef]); });
    evals.sort(function(a,b){
      return ea.filter(function(x){return x[ef]===b}).length - ea.filter(function(x){return x[ef]===a}).length;
    });
    var eopts=[{v:'',t:'全部'}];
    evals.forEach(function(v){ eopts.push({v:v,t:v}); });
    var eq=[{v:'',t:'全部'},{v:'1',t:'普通'},{v:'3',t:'优质'},{v:'4',t:'珍稀'},{v:'5',t:'特等'},{v:'6',t:'典藏'}];
    var moreHtml='';
    if(S.type==='cloth' || S.type==='furniture'){
      var colset={},styset={},setset={},colv=[],styv=[],setv=[];
      ea.forEach(function(x){
        String(x.col||'').split('、').forEach(function(v){ if(v&&!colset[v]){colset[v]=1;colv.push(v)} });
        String(x.sty||'').split('、').forEach(function(v){ if(v&&!styset[v]){styset[v]=1;styv.push(v)} });
        if(x.gs && !setset[x.gs]){ setset[x.gs]=1; setv.push(x.gs); }
      });
      function mo(arr){ var o=[{v:'',t:'全部'}]; arr.forEach(function(v){o.push({v:v,t:v})}); return o; }
      moreHtml='<div class="filters filters4">'+fbox('color','颜色',mo(colv),S.color)+fbox('style','风格',mo(styv),S.style)+fbox('set','套装',mo(setv),S.set)+'</div>';
    }
    h+='<div class="filters">'+fbox('subcat','种类',eopts,S.subcat)+fbox('qual','品质',eq,S.qual)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>'+moreHtml;
    if(S.type==='cloth' || S.type==='furniture'){
      h+='<div class="batchrow"><button class="chip'+(S.gsmode?' on':'')+'" data-act="gsmode">'+(S.gsmode?'按种类看':'套装总览')+'</button></div>';
    }
    var el=ea.filter(function(x){
      if(S.subcat && x[ef]!==S.subcat) return false;
      if(S.qual && String(x.r)!==S.qual) return false;
      if(S.color && String(x.col||'').indexOf(S.color)<0) return false;
      if(S.style && String(x.sty||'').indexOf(S.style)<0) return false;
      if(S.set && x.gs!==S.set) return false;
      if(!ownMatch(x)) return false;
      return true;
    });
    if(S.gsmode){
      var sets=[]; el.forEach(function(x){ if(x.gs && sets.indexOf(x.gs)<0) sets.push(x.gs); });
      if(!sets.length) return h+'<p class="muted">没有套装信息。</p>';
      sets.forEach(function(sn){
        var l=el.filter(function(x){return x.gs===sn});
        h+='<div class="sec-t">'+esc(sn)+' <small>'+l.length+' 件</small></div><div class="grid">'+l.map(card).join('')+'</div>';
      });
      return h;
    }
    if(S.subcat || S.qual || S.color || S.style || S.set || S.ownf){
      h+='<div class="sec-t">筛选结果 <small>'+el.length+' 种</small></div>';
      h+= el.length? '<div class="grid">'+el.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
      return h;
    }
    evals.forEach(function(v){
      var l=ea.filter(function(x){return x[ef]===v});
      h+='<div class="sec-t">'+esc(v)+' <small>'+l.length+' 种</small></div>';
      h+= '<div class="grid">'+l.map(card).join('')+'</div>';
    });
    return h;
  }

  var arr = S.type==='flower' ? DATA.flowers : DATA.crops;
  var qopts=[{v:'',t:'全部'},{v:'1',t:'普通'},{v:'3',t:'优质'},{v:'4',t:'珍稀'},{v:'5',t:'特等'}];
  if(S.type==='crop') qopts.push({v:'rw',t:'焕彩'});
  h+='<div class="filters">'+fbox('region','地区',regionOpts(S.type==='flower'?REGIONS:['禾夏','塔法']),S.region)+fbox('qual','品质',qopts,S.qual)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>';
  var list=arr.filter(function(x){
    if(S.region && regionsOf(x.o).indexOf(S.region)<0) return false;
    if(S.qual){
      if(S.qual==='rw'){ if(x.ft!=='焕彩果王') return false; }
      else if(String(x.r)!==S.qual) return false;
    }
    if(!ownMatch(x)) return false;
    return true;
  });
  if(S.region || S.qual || S.ownf){
    h+='<div class="sec-t">筛选结果 <small>'+list.length+' 种</small></div>';
    h+= list.length? '<div class="grid">'+list.map(card).join('')+'</div>' : '<p class="muted">暂无</p>';
    return h;
  }
  var showRegs = S.type==='flower' ? REGIONS : ['禾夏','塔法'];
  showRegs.forEach(function(reg){
    var l=arr.filter(function(x){return regionsOf(x.o).indexOf(reg)>=0});
    h+='<div class="sec-t"><img class="gem" src="'+(REGION_ICON[reg]||'')+'">'+reg+' <small>'+l.length+' 种</small></div>';
    h+= l.length? '<div class="grid">'+l.map(card).join('')+'</div>' : '<p class="muted" style="margin:0 0 6px">暂无</p>';
  });
  return h;
}

function filterGroup(type,g){
  if(type==='flower') return DATA.flowers.filter(function(x){return x.g===g});
  if(type==='crop') return DATA.crops.filter(function(x){return x.g===g});
  return [];
}

function pyInit(s){
  var out='';
  for(var i=0;i<s.length;i++){
    var ch=s.charAt(i);
    out += (window.PYMAP && PYMAP[ch]) ? PYMAP[ch] : ch.toLowerCase();
  }
  return out.toLowerCase();
}
function seqMatch(hay,needle){
  var j=0;
  for(var i=0;i<hay.length&&j<needle.length;i++){ if(hay.charAt(i)===needle.charAt(j)) j++; }
  return j===needle.length;
}
function searchView(){
  var q=S.q;
  var terms=q.toLowerCase().split(/\s+/).filter(Boolean);
  var all=DATA.flowers.concat(DATA.crops, DATA.seeds, DATA.creatures, DATA.friends, DATA.cloths, DATA.furniture, DATA.dishes, DATA.materials, DATA.envplants);
  var hits=all.filter(function(x){
    var text=(x.n+' '+(x.c||'')+' '+(x.g||'')+' '+(x.ft||'')+' '+(x.sub||'')+' '+(x.job||'')+' '+(x.gx||'')).toLowerCase();
    return terms.every(function(t){
      if(text.indexOf(t)>=0) return true;
      if(/^[a-z]+$/.test(t)) return pyInit(x.n).indexOf(t)>=0 || pyInit(x.g||'').indexOf(t)>=0;
      return false;
    });
  });
  var h='<div class="sec-t">搜索「'+esc(q)+'」 <small>'+hits.length+' 条</small></div>';
  h+= hits.length? '<div class="grid">'+hits.map(card).join('')+'</div>' : '<p class="muted">没找到，换个词试试。</p>';
  return h;
}

function nameChip(n){
  return '<span class="fn" data-act="item" data-n="'+esc(n)+'">'+imgTag(n)+'<span>'+esc(n)+'</span></span>';
}

function kv(label,val){
  if(!val) return '';
  return '<div class="kv"><label>'+label+'</label><span>'+val+'</span></div>';
}

function detailView(name){
  var o=byName(name); if(!o) return '<div class="back"><button data-act="back">‹ 返回</button></div><p>没找到</p>';
  var kind=kindOf(o);
  var r=RAR[o.r]||['',''];
  var h='<div class="back"><button data-act="back">‹ 返回</button>'
   + '<button class="ownbtn'+(hasOwn(o)?' on':'')+'" data-act="own" data-k="'+esc(o._k||'')+'">'+(hasOwn(o)?'✓ 已收集 · 点此取消':'标记为已收集')+'</button>'
   + '<button class="favbtn'+(hasFav(o)?' on':'')+'" data-act="fav" data-k="'+esc(o._k||'')+'">'+(hasFav(o)?'★ 已收藏 · 点此取消':'加入我的收藏')+'</button>'
   + '<button class="favbtn" data-act="shareimg" data-k="'+esc(o._k||'')+'">分享图</button>'
   + '<button class="favbtn" data-act="feedback" data-k="'+esc(o._k||'')+'">反馈</button>'
   + '</div><div class="detail">'
   + '<img class="ddeco dd1" src="img/ic/ic_flower.svg"><img class="ddeco dd2" src="img/ic/ic_leaf.svg">';
  h+='<div class="dtop">'+imgTag(o.n,'dimg')+'<div><div class="dname">'+esc(o.n)+'</div><div class="dtags">'
   + qualityBadgeSpan(o)
   + (o.g?'<span class="tag">'+esc(o.g)+'</span>':'')
   + (o.c?'<span class="tag">'+esc(o.c)+'</span>':'')
   + (o.ft?'<span class="tag">'+esc(o.ft)+'</span>':'')
   + (o.cat?'<span class="tag">'+esc(o.cat)+'</span>':'')
   + (o.sub?'<span class="tag">'+esc(o.sub)+'</span>':'')
   + (o.job?'<span class="tag">'+esc(o.job)+'</span>':'')
   + (o.gx?'<span class="tag">'+esc(o.gx)+'</span>':'')
   + (o.sex?'<span class="tag">'+esc(o.sex)+'</span>':'')
   + (o.lim?'<span class="tag">活动限定</span>':'')
   + '</div></div></div>';
  if(o.d) h+='<div class="ddesc">'+esc(o.d)+'</div>';
  if(kind==='flower'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('成熟', o.m);
    h+=kv('原产', o.o);
    h+=kv('获得', o.ob);
    if(o.p&&o.p.length){
      h+='<div class="frow">配方：'+o.p.map(nameChip).join('<span class="ar">+</span>')+'<span class="ar">→</span>'+nameChip(o.n)+'</div>';
    } else {
      h+='<div class="frow">基础色：野外采集 / 商店买种子</div>';
    }
    if(o.k&&o.k.length){
      h+='<div class="sec-t">能配出</div><div class="grid">'+o.k.map(function(n){return card(byName(n)||{n:n})}).join('')+'</div>';
    }
    var sib=DATA.flowers.filter(function(x){return x.g===o.g});
    if(sib.length>1){
      h+='<div class="sec-t">同组其他颜色</div><div class="grid">'+sib.map(card).join('')+'</div>';
    }
  } else if(kind==='crop'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('类型', o.t);
    h+=kv('果实', o.ft);
    h+=kv('成熟', o.m);
    h+=kv('原产', o.o);
    h+=kv('获得', o.ob);
    h+=kv('体力', o.v);
    var sib2=DATA.crops.filter(function(x){return x.g===o.g});
    if(sib2.length>1){
      h+='<div class="sec-t">同组其他变体</div><div class="grid">'+sib2.map(card).join('')+'</div>';
    }
  } else if(kind==='creature'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('星级价', o.sp);
    h+=kv('类别', o.cat);
    h+=kv('类型', o.t);
    h+=kv('出没地', o.pl);
    h+=kv('出没时间', o.tm);
    h+=kv('天气', o.w);
    h+=kv('季节', o.sz);
    h+=kv('地区', o.o);
    h+=kv('体型', o.bs);
    h+=kv('尺寸', o.dim);
    h+=kv('获得', o.ob);
    h+=kv('学名', o.sci);
    h+=kv('展台', o.tank);
    if(o.isles) h+=kv('星屿', o.isles);
    if(o.kp) h+='<div class="sec-t">科普</div><div class="ddesc">'+esc(o.kp)+'</div>';
    if(o.fc) h+='<div class="ddesc">'+esc(o.fc)+'</div>';
    var sib3=DATA.creatures.filter(function(x){return x.g===o.g});
    if(sib3.length>1){
      h+='<div class="sec-t">同组</div><div class="grid">'+sib3.map(card).join('')+'</div>';
    }
  } else if(kind==='friend'){
    h+=kv('职业', o.job);
    h+=kv('星系', o.gx);
    h+=kv('性别', o.sex);
    h+=kv('生日', o.bd);
    h+=kv('CV', o.cv);
    h+=kv('标语', o.tag);
    if(o.intro) h+='<div class="ddesc">'+esc(o.intro)+'</div>';
    if(o.line) h+='<div class="ddesc">'+esc(o.line)+'</div>';
    h+=kv('擅长', o.good);
    h+=kv('不擅长', o.bad);
    h+=kv('喜爱', o.like);
    h+=kv('反感', o.hate);
    h+=kv('好感', o.fav);
    h+=kv('邂逅', o.meet);
    if(o.intim && o.intim.length){
      h+='<div class="sec-t">亲密度</div>';
      o.intim.forEach(function(x,i){ if(x) h+='<div class="kv"><label>Lv '+(i+1)+'</label><span>'+esc(x)+'</span></div>'; });
    }
  } else if(kind==='cloth'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('购买价', o.buy?o.buy+' 碎钱':'');
    h+=kv('回收价', o.rp?o.rp+' 碎钱':'');
    h+=kv('类别', o.cat);
    h+=kv('类型', o.t);
    h+=kv('颜色', o.col);
    h+=kv('材质', o.mat);
    h+=kv('风格', o.sty);
    h+=kv('所属套组', o.gs);
    h+=kv('获得', o.ob);
    if(o.m) h+='<div class="ddesc">'+esc(o.m)+'</div>';
  } else if(kind==='furniture'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('购买价', o.buy?o.buy+' 碎钱':'');
    h+=kv('类别', o.cat);
    h+=kv('类型', o.t);
    h+=kv('细分', o.sub);
    h+=kv('颜色', o.col);
    h+=kv('材质', o.mat);
    h+=kv('风格', o.sty);
    h+=kv('尺寸', o.dim);
    h+=kv('负荷', o.load);
    h+=kv('所属套组', o.gs);
    h+=kv('获得', o.ob);
    h+=kv('制作材料', o.mats);
    if(o.m) h+='<div class="ddesc">'+esc(o.m)+'</div>';
  } else if(kind==='dish'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('类型', o.t);
    h+=kv('难度', o.diff);
    h+=kv('厨具', o.tool);
    h+=kv('食材', o.ing);
    h+=kv('标签', o.tags);
    h+=kv('调味', o.flavor);
    h+=kv('烹饪时间', o.tm);
    h+=kv('烹饪能力', o.ab);
    h+=kv('概率升阶', o.up);
    h+=kv('体力恢复', o.hp);
    h+=kv('食用效果', o.eff);
    h+=kv('效果说明', o.effd);
    h+=kv('菜谱获得', o.get);
    if(o.first) h+='<div class="ddesc">'+esc(o.first)+'</div>';
  } else if(kind==='material'){
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('类别', o.cat);
    h+=kv('类型', o.t);
    h+=kv('原产', o.o);
    h+=kv('星屿', o.isles);
    h+=kv('肥料效果', o.fx);
    h+=kv('获得', o.ob);
  } else if(kind==='envplant'){
    h+=kv('分类', o.t);
    h+=kv('原产星系', o.o);
    h+=kv('星屿特产', o.isles);
    h+=kv('成熟周期', o.m);
    h+=kv('获得', o.ob);
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('砍伐掉落', o.kd);
    h+=kv('摇晃掉落', o.sd);
    if(o.gr&&o.gr.length) h+=kv('生长阶段', o.gr.join(' → '));
  } else {
    h+=kv('售价', o.s?o.s+' 碎钱':'');
    h+=kv('获得', o.ob);
    var plant=o.n.replace(/种子$/,'');
    if(byName(plant)) h+='<div class="frow">种出：'+nameChip(plant)+'</div>';
  }
  h+='</div>';
  return h;
}

function mixView(){
  var qopts=[{v:'',t:'全部'},{v:'1',t:'普通'},{v:'3',t:'优质'},{v:'4',t:'珍稀'},{v:'5',t:'特等'}];
  var top='<div class="chips">'
   + '<button class="chip'+(S.mixcat!=='crop'?' on':'')+'" data-act="mixcat" data-v="">花</button>'
   + '<button class="chip'+(S.mixcat==='crop'?' on':'')+'" data-act="mixcat" data-v="crop">作物</button>'
   + '</div>';
  if(S.mixcat==='crop') return top+mixCropView();
  return top+'<div class="sec-t">杂交配方 <small>'+DATA.recipes.length+' 条</small></div>'
   + '<input id="mixq" class="sinput" placeholder="搜花名，比如 百合、奶黄" value="'+esc(S.mixQ)+'">'
   + '<div class="filters">'+fbox('region','地区',regionOpts(REGIONS),S.region)+fbox('qual','品质',qopts,S.qual)+'</div>'
   + '<div id="mixlist"></div>';
}
function mixListHtml(){
  var q=S.mixQ;
  var arr=DATA.recipes.filter(function(r){
    if(q && (r.a+r.b+r.o+r.g).indexOf(q)<0) return false;
    var of=byName(r.o);
    if(of){
      if(S.region && regionsOf(of.o).indexOf(S.region)<0) return false;
      if(S.qual && String(of.r)!==S.qual) return false;
    }
    return true;
  });
  if(!arr.length) return '<p class="muted">没找到配方。</p>';
  var groups={}, order=[];
  arr.forEach(function(r){
    if(!groups[r.g]){ groups[r.g]=[]; order.push(r.g); }
    groups[r.g].push(r);
  });
  var html='';
  order.forEach(function(g){
    var ac=GACCENT[g]||'#cfe3d6';
    var grp=null;
    for(var gi=0;gi<DATA.groups.length;gi++){ if(DATA.groups[gi].n===g){ grp=DATA.groups[gi]; break; } }
    var gimg=(grp&&grp.base&&grp.base[0]&&byName(grp.base[0])) ? ('img/'+byName(grp.base[0]).img) : '';
    html+='<div class="sec-t">'+(gimg?'<img class="gicon" src="'+gimg+'">':'')+esc(g)+'</div><div class="rgrid" style="--ac:'+ac+'">';
    groups[g].forEach(function(r){
      var od=byName(r.o), qr=od?RAR[od.r]:null;
      html+='<div class="rx">'
        +'<div class="rx-inner">'+(gimg?'<img class="rxwm w1" src="'+gimg+'"><img class="rxwm w2" src="'+gimg+'">':'')
          +'<img class="rxsp s1" src="img/ic/ic_sparkle.svg"><img class="rxsp s2" src="img/ic/ic_sparkle.svg">'
        +'<div class="rx-line">'
          +'<span class="rx-it" data-act="item" data-n="'+esc(r.a)+'">'+imgTag(r.a)+'<span>'+esc(r.a)+'</span></span>'
          +'<span class="rx-plus">+</span>'
          +'<span class="rx-it" data-act="item" data-n="'+esc(r.b)+'">'+imgTag(r.b)+'<span>'+esc(r.b)+'</span></span>'
        +'</div>'
        +'<img class="rx-down" src="img/ic/ic_arrow_down.svg">'
        +'<div class="rx-res"><span class="rx-it" data-act="item" data-n="'+esc(r.o)+'">'+imgTag(r.o)+'<span>'+esc(r.o)+'</span>'
          +(qr?'<i class="qbadge '+qr[1]+'">'+qr[0]+'</i>':'')+'</span></div>'
        +'</div>'
      +'</div>';
    });
    html+='</div>';
  });
  return html;
}

function dreamKingFor(g){
  for(var i=0;i<DATA.crops.length;i++){ var c=DATA.crops[i]; if(c.ft==='梦幻果王' && c.g===g) return c.n; }
  return '';
}
function hclistHtml(){
  var q=(S.hcq||'').trim();
  var groups={}, order=[];
  DATA.crops.forEach(function(c){
    if(c.ft!=='焕彩果王') return;
    if(q && c.n.indexOf(q)<0) return;
    if(!groups[c.g]){ groups[c.g]=[]; order.push(c.g); }
    groups[c.g].push(c.n);
  });
  var h='';
  order.forEach(function(g){
    h+='<div class="sec-t" style="font-size:13px;margin:10px 0 6px">'+esc(g)+' <small>'+groups[g].length+' 种</small></div><div class="hclist">';
    groups[g].forEach(function(n){
      var cond=(window.HCDATA&&window.HCDATA[n])||'';
      var info=parseHcCond(cond);
      h+='<details class="hcx"><summary><span class="hcxi">'+imgTag(n,'hcximg')+'</span>'
        + '<span class="hcx-t"><b>'+esc(n)+'</b><i>'+esc(cond)+'</i></span>'
        + '<img class="hcxsp" src="img/ic/ic_sparkle.svg"><span class="hcx-ar">▾</span></summary>'
        + '<div class="hcx-body"><div class="hc-ex-t">示例摆法</div>'
        + hcExampleHtml(n, info.colors, info.count, g)
        + '<div class="hcn">示例 · 可自行调整</div></div></details>';
    });
    h+='</div>';
  });
  if(!h) h='<p class="muted">没找到，换个词试试。</p>';
  return h;
}
function parseHcCond(txt){
  var colors=[], m=txt.match(/(红|黄|绿|青|蓝|紫)色植株/g)||[];
  m.forEach(function(x){ colors.push(x.charAt(0)); });
  var mm=txt.match(/(\d+)\s*株/);
  return {colors:colors, count:mm?parseInt(mm[1],10):0};
}
function hcFlower(ch){
  for(var i=0;i<DATA.flowers.length;i++){ var f=DATA.flowers[i]; if(!f.p && f.c && f.c.indexOf(ch+'色')>=0) return f; }
  for(var j=0;j<DATA.flowers.length;j++){ var g=DATA.flowers[j]; if(g.c && g.c.indexOf(ch+'色')>=0) return g; }
  return null;
}
function hcExampleHtml(name,colors,count,grp){
  var pos=[0,1,2,5,8,7,6,3];
  var cells=['','','','','','','','',''];
  cells[4]=imgTag(dreamKingFor(grp)||name,'hci');
  var n=Math.min(count||0,8);
  for(var i=0;i<n;i++){
    var f=hcFlower(colors[i%colors.length]);
    if(f) cells[pos[i]]=imgTag(f.n,'hci');
  }
  var h='<div class="hcgrid">';
  cells.forEach(function(c){ h+='<span class="hcc">'+c+'</span>'; });
  return h+'</div>';
}
function plantCropView(){
  var h='<div class="sec-t">种植能力等级</div>'
   + '<div class="grade"><div>1 级 解锁 丰硕 / 奇异</div><div>6 级 解锁 梦幻果王</div><div>12 级 解锁 焕彩果王</div></div>';
  h+='<div class="sec-t">丰硕（同种密植）</div>'
   + '<div class="rule"><span class="num">1</span><span>目标作物周围 8 格都种同一种作物，每天浇水；成熟时有概率变丰硕，同种越多概率越高。</span></div>'
   + pgrid(['苗 苗 苗','苗 丰 苗','苗 苗 苗'])
   + '<p class="muted">苗=同种作物，丰=长成丰硕的那一格。</p>';
  h+='<div class="sec-t">奇异（混种）</div>'
   + '<div class="rule"><span class="num">1</span><span>目标作物放在中间，周围种其他种类（至少 3 种，越多越好）；每天浇水，成熟时有概率变奇异。</span></div>'
   + pgrid(['异 异 异','异 苗 异','异 异 异'])
   + '<p class="muted">苗=目标作物，异=不同的其他作物。</p>';
  h+='<div class="sec-t">梦幻果王（2×2 合成）</div>'
   + '<div class="rule"><span class="num">1</span><span>相邻 2×2 四格：1 株同种丰硕 + 1 株同种奇异 + 2 株同种普通幼苗；普通苗成熟那一刻判定，可能长成占 4 格的果王。</span></div>'
   + pgrid(['丰 苗','苗 奇'])
   + '<div class="rule"><span class="num">2</span><span>高概率摆法：整排把丰硕和奇异交替，上下两排种满同种幼苗，一次成熟能触发多次判定。</span></div>'
   + pgrid(['苗 苗 苗 苗 苗 苗','丰 奇 丰 奇 丰 奇','苗 苗 苗 苗 苗 苗'])
   + '<div class="rule"><span class="num">3</span><span>没出果王：把成熟的普通苗收掉，只留丰硕和奇异，补新的普通苗继续试。</span></div>';
  h+='<div class="sec-t">小提醒</div>'
   + '<div class="rule"><span class="num">1</span><span>每天浇水，缺水会长害虫、掉品质；混着种不同的作物可以减少虫害。</span></div>'
   + '<div class="rule"><span class="num">2</span><span>丰硕和奇异别直接摘（摘了就是普通果），要用铲子连根挖。</span></div>'
   + '<div class="rule"><span class="num">3</span><span>果王田不要用加速肥；提品质的肥料可以用。</span></div>';
  return h;
}

function mixCropView(){
  var h='<div class="sec-t">焕彩果王（12 级）</div>'
   + '<div class="rule"><span class="num">1</span><span>种植能力 12 级后，长成梦幻果王时有概率变成焕彩果王。</span></div>'
   + '<div class="rule"><span class="num">2</span><span>果王田外围种对应颜色的植株，会提高出对应颜色焕彩的概率（不保证一定出，也不提高出焕彩的总概率）。</span></div>'
   + '<div class="rule"><span class="num">3</span><span>关于天气：游戏里写的是「吸收并折射星球的天气与环境」。有说法是晴天偏炽阳、雨天偏翠雨、雪天偏蓝霜、极光偏紫霓、湖边水域偏湖青；也有玩家实测雪天也能出青云，认为天气没影响。目前没有定论，当参考就好。</span></div>';
  var groups={}, order=[];
  DATA.crops.forEach(function(c){
    if(c.ft!=='焕彩果王') return;
    if(!groups[c.g]){ groups[c.g]=[]; order.push(c.g); }
    groups[c.g].push(c.n);
  });
  h+='<div class="sec-t">各颜色焕彩果王的条件 <small>示例</small></div>';
  h+='<input id="hcq" class="sinput" placeholder="搜焕彩果王，比如 晴蓝、火龙果" value="'+esc(S.hcq||'')+'">';
  h+='<div id="hclist">'+hclistHtml()+'</div>';
  h+='<p class="muted">格子中间是普通的梦幻果王，周围是建议种的颜色植株。数量来自攻略整理，位置可以自己调整，<b>只是示例</b>，游戏里只会提高概率，不保证出。</p>';
  return h;
}

function pgrid(rows){
  var PCC={'苗':'M','丰':'F','奇':'Q','果':'G','异':'X','新':'N'};
  var maxc=0;
  rows.forEach(function(r){ var n=r.split(/\s+/).length; if(n>maxc) maxc=n; });
  var h='<div class="pgrid'+(maxc>6?' wide':'')+'">';
  rows.forEach(function(r){
    h+='<div class="prow">';
    r.split(/\s+/).forEach(function(c){
      if(c==='□'||c==='·') h+='<span class="pc E"></span>';
      else h+='<span class="pc '+(PCC[c]||c)+'">'+esc(c)+'</span>';
    });
    h+='</div>';
  });
  return h+'</div>';
}

var FLOWER_LAYOUTS=[
 {n:'两株并排（推荐）', grid:['A B'], d:'A、B 相邻；周围一圈都可能长新花。同色自交就放两株同色。'},
 {n:'四角 + 中间（5 株）', grid:['B □ B','□ A □','B □ B'], d:'四角 B、中间 A；空着的边格和外面一圈都可能长。'},
 {n:'3×3 围中间空（8 株）', grid:['A B A','B □ B','A B A'], d:'8 株围住中间空格；中间和外面一圈都可能长。'},
 {n:'十字围一圈（9 株）', grid:['B B B','B A B','B B B'], d:'3×3 占满，中间没空位，只能长在外圈；外圈要留空、别贴墙。'},
 {n:'两排交错（量产）', grid:['A B A B A','B A B A B'], d:'两排交替；上下左右的外圈都可能长。'},
 {n:'直条交错（6 株起）', grid:['A A B B A A','B B A A B B'], d:'两行、每条 2 株交替；四周留空，外圈都可能长。'},
 {n:'棋盘 9 格', grid:['A B A','B A B','A B A'], d:'棋盘交错种满 3×3；中间没有空位，新花长在外圈。'},
 {n:'同色两排（自交）', grid:['A A A A A','A A A A A'], d:'同一个颜色种两排；上下左右外圈都可能长。'}
];
function growGrid(base){
  var g=base.map(function(r){return r.split(/\s+/);});
  var rows=g.length, cols=g[0].length;
  var H=rows+2, W=cols+2;
  var a=[];
  for(var i=0;i<H;i++){ a.push(new Array(W).fill('□')); }
  for(var r=0;r<rows;r++) for(var c=0;c<cols;c++){ a[r+1][c+1]=g[r][c]; }
  var b=a.map(function(r){return r.slice();});
  for(var r2=0;r2<H;r2++) for(var c2=0;c2<W;c2++){
    if(a[r2][c2]!=='□') continue;
    var near=false;
    for(var dr=-1;dr<=1&&!near;dr++) for(var dc=-1;dc<=1;dc++){
      if(!dr&&!dc) continue;
      var rr=r2+dr, cc=c2+dc;
      if(rr<0||cc<0||rr>=H||cc>=W) continue;
      if(a[rr][cc]==='A'||a[rr][cc]==='B'){ near=true; break; }
    }
    if(near) b[r2][c2]='新';
  }
  return b.map(function(r){return r.join(' ');});
}
function plantView(){
  var top='<div class="chips">'
   + '<button class="chip'+(S.plantcat!=='crop'?' on':'')+'" data-act="plantcat" data-v="">花</button>'
   + '<button class="chip'+(S.plantcat==='crop'?' on':'')+'" data-act="plantcat" data-v="crop">作物</button>'
   + '</div>';
  if(S.plantcat==='crop') return top+plantCropView();
  var G=DATA.guide||{};
  var h='<div class="sec-t"><img class="gem" src="img/ic/ic_leaf.svg">杂交条件</div>';
  (G.rules||[]).forEach(function(r,i){
    h+='<div class="rule"><span class="num">'+(i+1)+'</span><span>'+esc(r)+'</span></div>';
  });
  h+='<div class="sec-t"><img class="gem" src="img/ic/ic_sprout.svg">摆法</div>';
  h+='<p class="muted">规则：同种花相邻、每天浇水，挑一个空着的地格长新花；上下左右斜着挨着亲本的格子都算（图中标 新）。A、B 是同一种花的不同颜色。</p>';
  FLOWER_LAYOUTS.forEach(function(l,i){
    h+='<div class="rule"><span class="num">'+(i+1)+'</span><div class="rbody"><b>'+esc(l.n)+'</b>'
      + pgrid(growGrid(l.grid||[]))
      + '<em>'+esc(l.d)+'</em></div></div>';
  });
  h+='<div class="sec-t"><img class="gem" src="img/ic/ic_sun.svg">品质与采摘</div><div class="grade">';
  (G.grades||[]).forEach(function(g){
    h+='<div>'+esc(g.n)+(g.pick?' · 采 '+esc(g.pick)+' 次退化':' · 不退化')+'</div>';
  });
  h+='</div>';
  if(G.note) h+='<p class="muted" style="margin-top:10px">'+esc(G.note)+'</p>';
  return top+h;
}

function getAuto(){
  try{
    if(window.Android && Android.getAuto) return !!Android.getAuto();
    return true;
  }catch(e){return true}
}

var FAVCATS=[['flower','鲜花'],['crop','作物'],['seed','种子'],['creature','生物'],['friend','岛民'],['cloth','服装'],['furniture','家具'],['dish','食谱'],['material','材料'],['envplant','环境植物']];
function favCatOf(o){ return (o._k||'').split(':')[0]; }
function favView(){
  var all=FAV.map(function(k){return BYK[k]}).filter(Boolean);
  var list=all.filter(function(x){
    if(S.favcat && favCatOf(x)!==S.favcat) return false;
    if(S.qual && String(x.r)!==S.qual) return false;
    if(!ownMatch(x)) return false;
    return true;
  });
  var qopts=[{v:'',t:'全部'},{v:'1',t:'普通'},{v:'3',t:'优质'},{v:'4',t:'珍稀'},{v:'5',t:'特等'},{v:'6',t:'典藏'}];
  var h='<div class="chips">'
   + '<button class="chip'+(!S.favcat?' on':'')+'" data-act="favcat" data-v="">全部</button>';
  FAVCATS.forEach(function(c){
    h+='<button class="chip'+(S.favcat===c[0]?' on':'')+'" data-act="favcat" data-v="'+c[0]+'">'+c[1]+'</button>';
  });
  h+='</div>';
  h+='<div class="filters">'+fbox('qual','品质',qopts,S.qual)+fbox('ownf','收集',OWN_OPTS,S.ownf)+'</div>';
  h+='<div class="sec-t">我的收藏 <small>'+list.length+' / '+all.length+'</small></div>';
  if(!all.length){
    h+='<p class="muted">还没有收藏。在任意详情页点“加入我的收藏”就会出现在这里。</p>';
  } else if(!list.length){
    h+='<p class="muted">这个筛选下没有收藏的条目。</p>';
  } else {
    h+='<div class="grid">'+list.map(card).join('')+'</div>';
  }
  return h;
}

function toolIng(q){
  q=(q||'').trim();
  if(!q) return '<p class="muted">输入食材看看能做哪些菜。</p>';
  var terms=q.split(/[\s,，、]+/).filter(Boolean);
  var list=DATA.dishes.filter(function(d){
    var ing=d.ing||'';
    return terms.every(function(t){return ing.indexOf(t)>=0});
  });
  if(!list.length) return '<p class="muted">没有找到用这些食材的菜。</p>';
  return '<div class="sec-t">可做 <small>'+list.length+' 道</small></div><div class="grid">'+list.map(card).join('')+'</div>';
}
function toolFriend(q){
  q=(q||'').trim();
  if(!q) return '<p class="muted">输入岛民名字或礼物名字。</p>';
  var list=DATA.friends.filter(function(f){
    return (f.n+' '+(f.like||'')+' '+(f.fav||'')+' '+(f.hate||'')+' '+(f.job||'')).indexOf(q)>=0;
  });
  if(!list.length) return '<p class="muted">没找到。</p>';
  var h='<div class="sec-t">相关岛民 <small>'+list.length+' 位</small></div>';
  list.forEach(function(f){
    var rel=[];
    if((f.like||'').indexOf(q)>=0) rel.push('喜爱');
    if((f.fav||'').indexOf(q)>=0) rel.push('好感');
    if((f.hate||'').indexOf(q)>=0) rel.push('反感');
    h+='<div class="trow" data-act="item" data-n="'+esc(f.n)+'">'+imgTag(f.n)+
       '<div class="tt"><b>'+esc(f.n)+'</b><span>'+esc(f.job)+(rel.length?' · '+rel.join('、'):'')+'</span></div></div>';
  });
  return h;
}
function toolMix(q1,q2){
  q1=(q1||'').trim(); q2=(q2||'').trim();
  if(!q1 && !q2) return '<p class="muted">输入两朵花的名字，看看能配出什么。</p>';
  var list=DATA.recipes.filter(function(r){
    if(q1 && q2) return (r.a.indexOf(q1)>=0&&r.b.indexOf(q2)>=0)||(r.a.indexOf(q2)>=0&&r.b.indexOf(q1)>=0);
    var t=q1||q2;
    return r.a.indexOf(t)>=0||r.b.indexOf(t)>=0;
  });
  if(!list.length) return '<p class="muted">没有匹配的配方。</p>';
  var h='<div class="sec-t">能配出 <small>'+list.length+' 条</small></div><div class="rl">';
  list.forEach(function(r){
    var od=byName(r.o), qr=od?RAR[od.r]:null;
    h+='<div class="recipe">'
      +'<span class="rn" data-act="item" data-n="'+esc(r.a)+'">'+imgTag(r.a)+'<span>'+esc(r.a)+'</span></span>'
      +'<span class="ar">+</span>'
      +'<span class="rn" data-act="item" data-n="'+esc(r.b)+'">'+imgTag(r.b)+'<span>'+esc(r.b)+'</span></span>'
      +'<span class="ar">→</span>'
      +'<span class="rn out" data-act="item" data-n="'+esc(r.o)+'">'+imgTag(r.o)+'<span>'+esc(r.o)+'</span>'+(qr?'<i class="qbadge '+qr[1]+'">'+qr[0]+'</i>':'')+'</span>'
      +'</div>';
  });
  return h+'</div>';
}
function toolRoute(q){
  q=(q||'').trim();
  if(!q) return '<p class="muted">输入目标花的名字。</p>';
  var target=null, hits=[];
  DATA.flowers.forEach(function(f){ if(f.n===q) target=f; else if(f.n.indexOf(q)>=0) hits.push(f); });
  if(!target){
    if(hits.length===1) target=hits[0];
    else if(hits.length>1) return '<p class="muted">找到多朵：'+hits.slice(0,10).map(function(h){return esc(h.n)}).join('、')+'。写全名再试。</p>';
    else return '<p class="muted">没找到这朵花。</p>';
  }
  if(!target.p || !target.p.length) return '<p class="muted">'+esc(target.n)+' 是基础色，不用配。</p>';
  var steps=[], seen={};
  function rec(n){
    if(seen[n]) return; seen[n]=1;
    var r=RMAP[n]; if(!r) return;
    rec(r.a); rec(r.b); steps.push(r);
  }
  rec(target.n);
  if(!steps.length) return '<p class="muted">没有找到这朵花的配方。</p>';
  var h='<div class="sec-t">配出 '+esc(target.n)+' <small>'+steps.length+' 步</small></div><div class="rl">';
  steps.forEach(function(r){
    h+='<div class="recipe">'
      +'<span class="rn" data-act="item" data-n="'+esc(r.a)+'">'+imgTag(r.a)+'<span>'+esc(r.a)+'</span></span>'
      +'<span class="ar">+</span>'
      +'<span class="rn" data-act="item" data-n="'+esc(r.b)+'">'+imgTag(r.b)+'<span>'+esc(r.b)+'</span></span>'
      +'<span class="ar">→</span>'
      +'<span class="rn out" data-act="item" data-n="'+esc(r.o)+'">'+imgTag(r.o)+'<span>'+esc(r.o)+'</span></span>'
      +'</div>';
  });
  return h+'</div>';
}
function toolMat(q){
  q=(q||'').trim();
  if(!q) return '<p class="muted">输入材料或物品的名字。</p>';
  var list=DATA.materials.filter(function(x){ return x.n.indexOf(q)>=0; });
  if(!list.length) return '<p class="muted">没找到这个材料。</p>';
  var h='';
  list.slice(0,8).forEach(function(m){
    h+='<div class="trow" data-act="item" data-n="'+esc(m.n)+'">'+imgTag(m.n)+
       '<div class="tt"><b>'+esc(m.n)+'</b><span>'+esc(m.t||m.cat)+(m.ob?' · '+esc(m.ob):'')+(m.isles?' · '+esc(m.isles):'')+'</span></div></div>';
    var uses=[];
    DATA.dishes.forEach(function(d){ if((d.ing||'').indexOf(m.n)>=0) uses.push(d.n); });
    if(uses.length) h+='<p class="muted">用来做菜：'+uses.slice(0,10).map(function(x){return esc(x)}).join('、')+'</p>';
    var likers=[];
    DATA.friends.forEach(function(f){ if(((f.like||'')+' '+(f.fav||'')).indexOf(m.n)>=0) likers.push(f.n); });
    if(likers.length) h+='<p class="muted">岛民喜欢：'+likers.map(function(x){return esc(x)}).join('、')+'</p>';
  });
  return h;
}
function toolView(){
  return '<div class="sec-t">食材查菜</div>'
   + '<p class="muted" style="margin:0 0 6px">输入你有的食材（多个用空格隔开），看看能做什么菜。</p>'
   + '<input id="tool-ing" class="sinput" placeholder="比如：菠萝 谷物" value="'+esc(S.ti||'')+'">'
   + '<div id="tool-ing-res">'+toolIng(S.ti)+'</div>'
   + '<div class="sec-t">岛民礼物</div>'
   + '<p class="muted" style="margin:0 0 6px">输入岛民名字或礼物名字，看谁喜欢。</p>'
   + '<input id="tool-friend" class="sinput" placeholder="比如：鹤玉 / 地三鲜" value="'+esc(S.tf||'')+'">'
   + '<div id="tool-friend-res">'+toolFriend(S.tf)+'</div>'
   + '<div class="sec-t">两朵花配什么</div>'
   + '<p class="muted" style="margin:0 0 6px">输入两朵花的名字，看能配出什么；只填一朵也可以。</p>'
   + '<div class="twoin"><input id="tool-f1" class="sinput" placeholder="第一朵花" value="'+esc(S.tm1||'')+'"><input id="tool-f2" class="sinput" placeholder="第二朵花" value="'+esc(S.tm2||'')+'"></div>'
   + '<div id="tool-mix-res">'+toolMix(S.tm1,S.tm2)+'</div>'
   + '<div class="sec-t">配花路线</div>'
   + '<p class="muted" style="margin:0 0 6px">输入目标花的名字，看从基础色要几步配出来。</p>'
   + '<input id="tool-route" class="sinput" placeholder="比如：寒霜冰凌花" value="'+esc(S.tr||'')+'">'
   + '<div id="tool-route-res">'+toolRoute(S.tr)+'</div>'
   + '<div class="sec-t">材料查用途</div>'
   + '<p class="muted" style="margin:0 0 6px">输入材料名，看怎么获得、能做什么菜、谁喜欢。</p>'
   + '<input id="tool-mat" class="sinput" placeholder="比如：寒松木" value="'+esc(S.tmat||'')+'">'
   + '<div id="tool-mat-res">'+toolMat(S.tmat)+'</div>';
}

function setView(){
  var auto=getAuto();
  var h='<div class="setbox"><h3><img class="hic" src="img/ic/ic_flower.svg">当前数据</h3>'
   + '<p>版本 '+esc(DATA.ver)+'</p>'
   + '<p>'+DATA.flowers.length+' 种花 · '+DATA.crops.length+' 种作物 · '+DATA.recipes.length+' 条配方</p></div>';
  h+='<div class="setbox"><h3><img class="hic" src="img/ic/ic_cloud.svg">自动更新</h3>'
   + '<label class="switchrow"><span>打开 App 时自动检查</span><input type="checkbox" id="autochk"'+(auto?' checked':'')+'></label>'
   + '<button class="btn" data-act="checkupdate">立即检查</button>'
   + '</div>';
  var appv=(window.Android&&Android.getAppVersion)?Android.getAppVersion():'';
  h+='<div class="setbox"><h3><img class="hic" src="img/ic/ic_cloud.svg">软件更新</h3>'
   + '<p>当前版本 v'+esc(appv||'—')+'</p>'
   + '<button class="btn" data-act="checkapp">检查软件更新</button>'
   + '<button class="btn sec" data-act="changelog">更新记录</button>'
   + '<p>发现新版本会提示你，可以先不更新。</p></div>';
  h+='<div class="setbox"><h3>外观</h3>'
   + '<label class="switchrow"><span>深色模式</span><input type="checkbox" id="darkchk"'+(document.body.classList.contains('dark')?' checked':'')+'></label>'
   + '<label class="switchrow"><span>分享图用简洁版（只显示名字）</span><input type="checkbox" id="sharechk"'+(localStorage.getItem('xbgd_share')==='1'?' checked':'')+'></label>'
   + '<div class="btnrow"><button class="btn sec" data-act="font" data-v="s">小字</button><button class="btn sec" data-act="font" data-v="m">中字</button><button class="btn sec" data-act="font" data-v="l">大字</button></div>'
   + '</div>';
  h+='<div class="setbox"><h3>收集记录备份</h3>'
   + '<p>收集和收藏只存在本机，换手机前可以备份一下。</p>'
   + '<button class="btn" data-act="exportdata">导出（复制到剪贴板）</button>'
   + '<textarea id="impbox" class="sinput" rows="3" placeholder="把导出内容粘贴到这里，再点导入"></textarea>'
   + '<button class="btn sec" data-act="importdata">导入备份</button>'
   + '</div>';
  return h;
}

function render(){
  var v=$('view');
  if(!DATA){ v.innerHTML='<p class="muted">加载中…</p>'; return; }
  if(S.tab==='home') v.innerHTML=homeView();
  else if(S.tab==='dex') v.innerHTML=dexView()+(S.batch?batchBarHtml():'');
  else if(S.tab==='mix'){ v.innerHTML=mixView(); var ml=$('mixlist'); if(ml) ml.innerHTML=mixListHtml(); }
  else if(S.tab==='plant') v.innerHTML=plantView();
  else if(S.tab==='fav') v.innerHTML=favView();
  else if(S.tab==='tool') v.innerHTML=toolView();
  else v.innerHTML=setView();
  var bs=document.querySelectorAll('#tabs button');
  for(var i=0;i<bs.length;i++) bs[i].classList.toggle('on', bs[i].dataset.tab===S.tab);
  document.body.classList.toggle('batching', S.tab==='dex' && !!S.batch);
}

function loadData(){
  return new Promise(function(res,rej){
    var x=new XMLHttpRequest();
    x.open('GET','data.json?t='+Date.now(),true);
    x.onload=function(){ try{ DATA=JSON.parse(x.responseText); initMaps(); res(); }catch(e){ rej(e); } };
    x.onerror=function(){ rej(new Error('读取失败')); };
    x.send();
  });
}

document.body.addEventListener('click', function(e){
  var el=e.target.closest? e.target.closest('[data-act]') : null;
  if(!el) return;
  var a=el.dataset.act;
  if(a==='tab'){
    push();
    S.tab=el.dataset.tab; S.item=null; S.group=null; S.q=''; S.region=''; S.qual=''; S.seedcat=''; S.gx=''; S.sex=''; S.subcat=''; S.place=''; S.season=''; S.time=''; S.weather=''; S.color=''; S.style=''; S.set=''; S.ti=''; S.tf=''; S.tm1=''; S.tm2=''; S.batch=false; S.sel=[]; S.ownf=''; S.favcat=''; S.tr=''; S.tmat=''; S.gsmode=false; S.mixcat=''; S.hcq=''; S.plantcat='';
    var q=$('q'); if(q) q.value='';
    render();
  } else if(a==='type'){
    push(); S.type=el.dataset.type; S.group=null; S.item=null; S.region=''; S.qual=''; S.seedcat=''; S.gx=''; S.sex=''; S.subcat=''; S.place=''; S.season=''; S.time=''; S.weather=''; S.color=''; S.style=''; S.set=''; S.ti=''; S.tf=''; S.tm1=''; S.tm2=''; S.batch=false; S.sel=[]; S.ownf=''; S.favcat=''; S.tr=''; S.tmat=''; S.gsmode=false; S.mixcat=''; S.hcq=''; S.plantcat=''; render();
  } else if(a==='fset'){
    S[el.dataset.key]=el.dataset.val; render();
  } else if(a==='group'){
    push(); S.group=el.dataset.g; S.item=null; render();
  } else if(a==='item'){
    if(S.tab==='dex' && S.batch){
      var kk=(el.dataset.k||'');
      if(kk){
        var ii=S.sel.indexOf(kk);
        if(ii>=0){
          S.sel.splice(ii,1);
          el.classList.remove('seld');
          var sm=el.querySelector('.selmark'); if(sm) sm.parentNode.removeChild(sm);
        } else {
          S.sel.push(kk);
          el.classList.add('seld');
          if(!el.querySelector('.selmark')){
            var sp=document.createElement('span'); sp.className='selmark'; sp.textContent='✓';
            el.appendChild(sp);
          }
        }
        var bi=document.querySelector('.binfo b'); if(bi) bi.textContent=S.sel.length;
      }
      return;
    }
    push(); S.item=el.dataset.n; S.tab='dex'; S.q=''; var q2=$('q'); if(q2) q2.value=''; render(); window.scrollTo(0,0);
  } else if(a==='back'){
    goBack();
  } else if(a==='go'){
    push(); S.tab='dex'; S.type=el.dataset.to; S.group=null; S.item=null; S.q=''; render();
  } else if(a==='checkupdate'){
    if(window.Android && window.Android.checkUpdate){ toast('正在检查更新…'); window.Android.checkUpdate(); }
    else toast('手机上才能检查更新');
  } else if(a==='favcat'){
    S.favcat=el.dataset.v||''; render();
  } else if(a==='batch'){
    S.batch=!S.batch; S.sel=[]; render();
  } else if(a==='bselall'){
    S.sel=itemsOfType(S.type).map(function(x){return x._k}).filter(Boolean); render();
  } else if(a==='bselnone'){
    S.sel=[]; render();
  } else if(a==='bact'){
    var op=el.dataset.op;
    S.sel.forEach(function(k){
      var oo=BYK[k]; if(!oo) return;
      if(op==='own'){ if(OWN.indexOf(k)<0) OWN.push(k); }
      else if(op==='unown'){ var i1=OWN.indexOf(k); if(i1>=0) OWN.splice(i1,1); }
      else if(op==='fav'){ if(FAV.indexOf(k)<0) FAV.push(k); }
      else if(op==='unfav'){ var i2=FAV.indexOf(k); if(i2>=0) FAV.splice(i2,1); }
    });
    lsSave(OWNK,OWN); lsSave(FAVK,FAV);
    toast('已处理 '+S.sel.length+' 项');
    S.sel=[]; render();
  } else if(a==='dark'){
    var on2=localStorage.getItem('xbgd_dark')==='1';
    localStorage.setItem('xbgd_dark', on2?'0':'1');
    document.body.classList.toggle('dark', !on2);
    render();
  } else if(a==='font'){
    localStorage.setItem('xbgd_font', el.dataset.v||'m');
    applyFont();
    toast('字号已改');
  } else if(a==='exportdata'){
    var payload=JSON.stringify({own:OWN, fav:FAV});
    if(window.Android && Android.copyText) Android.copyText(payload);
    else toast('手机上才能复制');
  } else if(a==='importdata'){
    var box=$('impbox'); var txt=(box?box.value:'').trim();
    if(!txt) toast('先把备份内容粘进去');
    else {
      try{
        var oo2=JSON.parse(txt);
        var add=0;
        (oo2.own||[]).forEach(function(k){ if(OWN.indexOf(k)<0){ OWN.push(k); add++; } });
        (oo2.fav||[]).forEach(function(k){ if(FAV.indexOf(k)<0){ FAV.push(k); add++; } });
        lsSave(OWNK,OWN); lsSave(FAVK,FAV);
        if(box) box.value='';
        toast('已导入，新增 '+add+' 条');
        render();
      }catch(e){ toast('备份内容格式不对'); }
    }
  } else if(a==='gsmode'){
    S.gsmode=!S.gsmode; render();
  } else if(a==='plantcat'){
    S.plantcat=(el.dataset.v==='crop')?'crop':''; render();
  } else if(a==='mixcat'){
    S.mixcat=(el.dataset.v==='crop')?'crop':''; render();
  } else if(a==='feedback'){
    openFeedback(el.dataset.k);
  } else if(a==='random'){
    var rarr=[].concat(DATA.flowers,DATA.crops,DATA.seeds,DATA.creatures,DATA.friends,DATA.cloths,DATA.furniture,DATA.dishes,DATA.materials,DATA.envplants);
    var pick=rarr[Math.floor(Math.random()*rarr.length)];
    if(pick){ push(); S.tab='dex'; S.item=pick.n; S.q=''; S.batch=false; S.ownf=''; S.gsmode=false; var qq=$('q'); if(qq) qq.value=''; render(); window.scrollTo(0,0); }
  } else if(a==='changelog'){
    showChangelog();
  } else if(a==='shareimg'){
    var so=BYK[el.dataset.k]; if(so) shareImage(so.n);
  } else if(a==='checkapp'){
    if(window.Android && window.Android.checkAppUpdate){ toast('正在检查软件更新…'); window.Android.checkAppUpdate(); }
    else toast('手机上才能检查');
  } else if(a==='own'){
    var oo=BYK[el.dataset.k]; if(oo){ toggleOwn(oo); render(); }
  } else if(a==='fav'){
    var fv=BYK[el.dataset.k]; if(fv){ toggleFav(fv); render(); }
  }
});

document.body.addEventListener('change', function(e){
  if(e.target && e.target.id==='darkchk'){
    localStorage.setItem('xbgd_dark', e.target.checked?'1':'0');
    document.body.classList.toggle('dark', e.target.checked);
    return;
  }
  if(e.target && e.target.id==='sharechk'){
    localStorage.setItem('xbgd_share', e.target.checked?'1':'0');
    return;
  }
  if(e.target && e.target.id==='autochk'){
    try{
      if(window.Android && Android.setAuto) Android.setAuto(e.target.checked);
      else localStorage.setItem('xbgd_auto', e.target.checked?'1':'0');
    }catch(err){}
    toast(e.target.checked?'已开启自动检查':'已关闭自动检查');
  }
});

var qEl=$('q');
if(qEl) qEl.addEventListener('input', function(){
  var v=qEl.value.trim();
  if(v && !S.q) push();
  S.q=v;
  if(S.q){ S.tab='dex'; S.group=null; S.item=null; }
  if(S.tab==='dex') render();
});

document.body.addEventListener('input', function(e){
  if(e.target && e.target.id==='mixq'){
    S.mixQ=e.target.value.trim();
    var l=$('mixlist'); if(l) l.innerHTML=mixListHtml();
  } else if(e.target && e.target.id==='tool-ing'){
    S.ti=e.target.value;
    var r1=$('tool-ing-res'); if(r1) r1.innerHTML=toolIng(e.target.value);
  } else if(e.target && e.target.id==='tool-friend'){
    S.tf=e.target.value;
    var r2=$('tool-friend-res'); if(r2) r2.innerHTML=toolFriend(e.target.value);
  } else if(e.target && (e.target.id==='tool-f1'||e.target.id==='tool-f2')){
    S.tm1=($('tool-f1')||{}).value||''; S.tm2=($('tool-f2')||{}).value||'';
    var r3=$('tool-mix-res');
    if(r3) r3.innerHTML=toolMix(S.tm1,S.tm2);
  } else if(e.target && e.target.id==='tool-route'){
    S.tr=e.target.value;
    var r4=$('tool-route-res'); if(r4) r4.innerHTML=toolRoute(e.target.value);
  } else if(e.target && e.target.id==='tool-mat'){
    S.tmat=e.target.value;
    var r5=$('tool-mat-res'); if(r5) r5.innerHTML=toolMat(e.target.value);
  } else if(e.target && e.target.id==='hcq'){
    S.hcq=e.target.value;
    var hcl=$('hclist'); if(hcl) hcl.innerHTML=hclistHtml();
  }
});

window.__onUpdate=function(type,msg){
  if(type==='updated'){
    loadData().then(function(){ render(); toast(msg||'更新成功'); })
      .catch(function(){ toast('更新了，但读取失败'); });
  } else if(type==='uptodate'){
    toast(msg||'已是最新版本');
  } else {
    toast('更新失败：'+(msg||'未知错误'));
  }
};

loadData().then(render).catch(function(){ $('view').innerHTML='<p class="muted">加载数据失败，请重试。</p>'; });

function applyFont(){
  var f=localStorage.getItem('xbgd_font')||'m';
  var v=({s:90,m:100,l:115})[f]||100;
  if(window.Android && Android.setTextZoom) Android.setTextZoom(v);
  else {
    document.body.classList.toggle('font-l', f==='l');
    document.body.classList.toggle('font-s', f==='s');
  }
}
function shareLines(o){
  var L=[];
  function add(k,v){ if(v) L.push(k+'：'+v); }
  add('品质',(RAR[o.r]||[''])[0]);
  add('分组',o.g);
  add('颜色',o.c);
  add('变体',o.ft);
  add('类型',o.t);
  add('细分',o.sub);
  add('售价',o.s?o.s+' 碎钱':'');
  add('成熟',o.m);
  add('原产',o.o);
  add('获得',o.ob);
  add('出没地',o.pl);
  add('季节',o.sz);
  add('时间',o.tm);
  add('天气',o.w);
  add('职业',o.job);
  add('星系',o.gx);
  add('类别',o.cat);
  add('套组',o.gs);
  add('材质',o.mat);
  add('风格',o.sty);
  add('食材',o.ing);
  add('难度',o.diff);
  add('厨具',o.tool);
  add('星屿',o.isles);
  var fl=null;
  for(var i=0;i<DATA.flowers.length;i++){ if(DATA.flowers[i].n===o.n){ fl=DATA.flowers[i]; break; } }
  if(fl){
    var steps=[], seen={};
    (function rec(n){ if(seen[n]) return; seen[n]=1; var r=RMAP[n]; if(!r) return; rec(r.a); rec(r.b); steps.push(r); })(fl.n);
    if(steps.length){
      L.push('杂交路径：');
      steps.forEach(function(st){ L.push('  '+st.a+' + '+st.b+' → '+st.o); });
    }
  }
  return L;
}
function shareImage(name){
  var o=byName(name); if(!o) return;
  var lines=shareLines(o);
  if(localStorage.getItem('xbgd_share')==='1') lines=[];
  if(lines.length>18) lines=lines.slice(0,18);
  var W=760, LH=36, startY=650;
  var H=Math.max(900, startY + lines.length*LH + 100);
  var c=document.createElement('canvas'); c.width=W; c.height=H;
  var g=c.getContext('2d');
  g.fillStyle='#f6f3ea'; g.fillRect(0,0,W,H);
  g.fillStyle='#e7f2ea'; g.beginPath(); g.arc(W/2, 270, 200, 0, Math.PI*2); g.fill();
  var img=new Image();
  img.onload=function(){ g.drawImage(img, W/2-155, 115, 310, 310); drawText(); };
  img.onerror=function(){ drawText(); };
  img.src=imgOf(name);
  function drawText(){
    g.textAlign='center';
    g.fillStyle='#243029'; g.font='bold 46px sans-serif'; g.fillText(o.n, W/2, 560);
    var tag=[]; if(o.g) tag.push(o.g); if(o.c||o.ft||o.sub) tag.push(o.c||o.ft||o.sub);
    g.font='26px sans-serif'; g.fillStyle='#7a8a7e'; g.fillText(tag.join(' · '), W/2, 608);
    g.font='24px sans-serif'; g.fillStyle='#4b5a50';
    for(var i=0;i<lines.length;i++) g.fillText(lines[i], W/2, startY + i*LH);
    g.font='24px sans-serif'; g.fillStyle='#2f6b4f'; g.fillText('星布谷Wiki', W/2, H-40);
    var data=c.toDataURL('image/jpeg', 0.88);
    if(window.Android && Android.saveImage) Android.saveImage(data, o.n);
    else { var a=document.createElement('a'); a.href=data; a.download=o.n+'.jpg'; a.click(); }
  }
}

window.__onAppUpdate=function(type,ver,url,note){
  if(type==='found'){
    window.__upVer=ver;
    var uarr=[];
    try{
      var tmp=JSON.parse(url);
      if(Array.isArray(tmp)) uarr=tmp;
      else if(typeof tmp==='string'&&tmp) uarr=[tmp];
    }catch(e){ if(url) uarr=[url]; }
    window.__upUrls=uarr; window.__upUrl=uarr[0]||'';
    var m=$('upmodal');
    if(m){
      var v=$('upver'); if(v) v.textContent='v'+ver;
      var n=$('upnote'); if(n) n.textContent=note||'';
      m.classList.add('on');
    }
  } else if(type==='latest'){
    toast('软件已是最新版本 v'+ver);
  } else {
    toast('软件更新检查失败：'+(ver||''));
  }
};
(function(){
  var later=$('uplater'), now=$('upnow');
  if(later) later.addEventListener('click', function(){
    var m=$('upmodal'); if(m) m.classList.remove('on');
    if(window.Android && Android.appPrompted) Android.appPrompted(window.__upVer||'');
  });
  if(now) now.addEventListener('click', function(){
    var m=$('upmodal'); if(m) m.classList.remove('on');
    if(window.Android && Android.appPrompted) Android.appPrompted(window.__upVer||'');
    if(window.Android && Android.downloadAppUpdate){
      var fl=$('dlfloat'); if(fl) fl.classList.add('on');
      var fb=$('dlfbar'); if(fb) fb.style.width='0%';
      var ft=$('dlftext'); if(ft) ft.textContent='准备下载…';
      Android.downloadAppUpdate(JSON.stringify(window.__upUrls||[window.__upUrl||'']), window.__upVer||'');
    } else toast('手机上才能更新');
  });
})();

function fmtSize(b){
  if(!b||b<0) return '';
  if(b>=1048576) return (b/1048576).toFixed(1)+'MB';
  return Math.round(b/1024)+'KB';
}
window.__onAppDownloadProgress=function(pct,got,total){
  var m=$('dlfloat'); if(m) m.classList.add('on');
  var bar=$('dlfbar'); if(bar) bar.style.width=(pct||0)+'%';
  var t=$('dlftext');
  if(t) t.textContent='下载新版本 '+(pct||0)+'%'+(total>0?(' · '+fmtSize(got)+' / '+fmtSize(total)):'');
};
window.__onAppDownloadDone=function(ok,msg){
  var m=$('dlfloat'); if(m) m.classList.remove('on');
  if(msg) toast(msg);
};
(function(){
  var c=$('dlcancel');
  if(c) c.addEventListener('click', function(){
    if(window.Android && Android.cancelAppDownload) Android.cancelAppDownload();
    else { var m=$('dlmodal'); if(m) m.classList.remove('on'); }
  });
})();

document.body.classList.toggle('dark', localStorage.getItem('xbgd_dark')==='1');
applyFont();

var CHANGELOG=[
 ['3.35','返回时回到进入前的位置，不再回到顶部'],
 ['3.34','花摆法按相邻规则补全新花生长位置'],
 ['3.33','花摆法补更多布局并标出新花可能生长的位置'],
 ['3.32','修复下载提示条一直显示在每页左下角'],
 ['3.31','花的摆法去掉方框；软件更新改成后台下载，继续用 App，底部显示进度'],
 ['3.30','作物种植方法移到种植页（分花/作物）；杂交页只保留焕彩果王条件与示例'],
 ['3.29','修复焕彩卡片展开时被拉伸；首页、图鉴、详情、收藏、种植、更新加装饰并收紧留白'],
 ['3.28','焕彩果王卡片可展开、彩虹特效、支持搜索；示例中间改成普通梦幻果王'],
 ['3.27','焕彩果王改成图文示例；补上天气影响的说明'],
 ['3.26','杂交页新增花/作物切换；作物变异、丰硕、果王、焕彩果王的种植方法与条件'],
 ['3.25','作物新增焕彩品质筛选；典藏改用彩虹特效'],
 ['3.23','详情页按一次返回就回到筛选后的列表'],
 ['3.22','返回时清掉收集筛选'],
 ['3.21','更新记录补上 3.19、3.20'],
 ['3.20','修复更新记录弹窗关不掉'],
 ['3.19','反馈入口、更新记录、随机看看、简洁分享图'],
 ['3.18','分享图加入详细信息和杂交路径'],
 ['3.17','配花路线、材料查询、拼音搜索、套装总览、收藏备份、深色模式、分享图'],
 ['3.16','批量操作栏不再遮住内容'],
 ['3.15','首页去掉版本与日期显示'],
 ['3.14','新增已收集/未收集筛选、收藏页'],
 ['3.13','批量选择不再整页刷新'],
 ['3.12','图鉴批量选择、多个下载源'],
 ['3.11','支持多个软件更新地址'],
 ['3.10','更新地址切到 Gitee'],
 ['3.9','修复应用内更新、下载进度条、清理旧包'],
 ['3.8','软件更新支持多地址'],
 ['3.6','软件更新、自动检查、后台下载安装']
];
function openFeedback(k){
  var o=BYK[k]; if(!o) return;
  var t=$('fbtext');
  if(t) t.value='【纠错】'+o.n+'\n哪里不对：\n（比如：售价应该是 15 / 配方写错了 / 图片不对）\n';
  var m=$('fbmodal'); if(m) m.classList.add('on');
}
function showChangelog(){
  var b=$('clbody');
  if(b) b.innerHTML=CHANGELOG.map(function(c){ return '<div class="clrow"><b>v'+c[0]+'</b><span>'+esc(c[1])+'</span></div>'; }).join('');
  var m=$('clmodal'); if(m) m.classList.add('on');
}
(function(){
  var fbClose=$('fbclose');
  if(fbClose) fbClose.addEventListener('click', function(){ var m=$('fbmodal'); if(m) m.classList.remove('on'); });
  var fc=$('fbcopy');
  if(fc) fc.addEventListener('click', function(){
    var t=($('fbtext')||{}).value||'';
    if(window.Android && Android.copyText) Android.copyText(t); else toast('手机上才能复制');
  });
  var fg=$('fbgh');
  if(fg) fg.addEventListener('click', function(){
    var t=($('fbtext')||{}).value||'';
    var u='https://github.com/darling-taofu/xbgd-wiki/issues/new?title='+encodeURIComponent('纠错')+'&body='+encodeURIComponent(t);
    if(window.Android && Android.openUrl) Android.openUrl(u); else window.open(u,'_blank');
  });
  var fe=$('fbgitee');
  if(fe) fe.addEventListener('click', function(){
    var t=($('fbtext')||{}).value||'';
    if(window.Android && Android.copyText) Android.copyText(t);
    if(window.Android && Android.openUrl) Android.openUrl('https://gitee.com/xxy_xyx_io/xbgd-wiki-release/issues/new');
    else window.open('https://gitee.com/xxy_xyx_io/xbgd-wiki-release/issues/new','_blank');
    toast('已复制内容，粘贴过去就行');
  });
  var cc=$('clclose');
  if(cc) cc.addEventListener('click', function(){ var m=$('clmodal'); if(m) m.classList.remove('on'); });
})();

(function(){
  var dc=$('dlfcancel');
  if(dc) dc.addEventListener('click', function(){
    if(window.Android && Android.cancelAppDownload) Android.cancelAppDownload();
    else { var m=$('dlfloat'); if(m) m.classList.remove('on'); }
  });
})();
