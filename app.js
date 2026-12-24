'use strict';
/* 易經占卜核心邏輯：金錢卦（六爻納甲）、梅花易數、時間取卦。三套分開不混。 */
const TRIGRAMS = {
  '乾':{bits:[1,1,1],num:1,element:'金',nature:'天'},
  '兌':{bits:[1,1,0],num:2,element:'金',nature:'澤'},
  '離':{bits:[1,0,1],num:3,element:'火',nature:'火'},
  '震':{bits:[1,0,0],num:4,element:'木',nature:'雷'},
  '巽':{bits:[0,1,1],num:5,element:'木',nature:'風'},
  '坎':{bits:[0,1,0],num:6,element:'水',nature:'水'},
  '艮':{bits:[0,0,1],num:7,element:'土',nature:'山'},
  '坤':{bits:[0,0,0],num:8,element:'土',nature:'地'}
};
const BY_NUM = {}; const BY_BITS = {};
for (const [name,t] of Object.entries(TRIGRAMS)){ BY_NUM[t.num]=name; BY_BITS[t.bits.join('')]=name; }
/* 64卦：[卦序,卦名,上卦,下卦,卦辭白話一句] */
const HEXAGRAMS = [
[1,'乾為天','乾','乾','剛健進取，宜主動但忌過亢。'],[2,'坤為地','坤','坤','柔順承載，宜守成配合、厚積薄發。'],
[3,'水雷屯','坎','震','初生艱難，宜先立根基、尋求助力。'],[4,'山水蒙','艮','坎','蒙昧待啟，宜虛心學習、先問清楚。'],
[5,'水天需','坎','乾','等待時機，宜養精蓄銳、不躁進。'],[6,'天水訟','乾','坎','爭訟分歧，宜退一步、避免正面衝突。'],
[7,'地水師','坤','坎','統率眾人，宜紀律分明、名正言順。'],[8,'水地比','坎','坤','親近比附，宜結盟合作、擇善而從。'],
[9,'風天小畜','巽','乾','小有積蓄，力量未足，宜密雲待雨。'],[10,'天澤履','乾','兌','如履虎尾，宜謹慎守禮、步步為營。'],
[11,'地天泰','坤','乾','上下交泰，通達順遂，宜把握時機。'],[12,'天地否','乾','坤','上下不交，閉塞不通，宜守不宜進。'],
[13,'天火同人','乾','離','與人同心，宜公開合作、廣結善緣。'],[14,'火天大有','離','乾','大有收穫，宜謙遜守成、分享成果。'],
[15,'地山謙','坤','艮','謙遜受益，宜低調踏實、讓功於人。'],[16,'雷地豫','震','坤','預備和樂，宜先備後動、順勢而為。'],
[17,'澤雷隨','兌','震','隨順時勢，宜跟隨正確方向、靈活調整。'],[18,'山風蠱','艮','巽','積弊待治，宜整頓改革、除舊布新。'],
[19,'地澤臨','坤','兌','臨近督導，宜親力親為、把握上升期。'],[20,'風地觀','巽','坤','觀察省思，宜先看清全局再行動。'],
[21,'火雷噬嗑','離','震','咬合除障，宜果斷處理卡住的問題。'],[22,'山火賁','艮','離','文飾之美，宜重形式也不可忘實質。'],
[23,'山地剝','艮','坤','剝落衰退，宜守成止損、不宜擴張。'],[24,'地雷復','坤','震','一陽來復，轉機初現，宜重新出發。'],
[25,'天雷无妄','乾','震','真實無妄，宜守正不投機。'],[26,'山天大畜','艮','乾','大有蓄積，宜厚積實力、待時而動。'],
[27,'山雷頤','艮','震','頤養之道，宜慎言節食、養正身心。'],[28,'澤風大過','兌','巽','負荷過重，宜加固支撐、非常手段。'],
[29,'坎為水','坎','坎','重險之中，宜誠信堅持、步步小心。'],[30,'離為火','離','離','光明附麗，宜依附正道、照亮他人。'],
[31,'澤山咸','兌','艮','感應相通，宜真誠互動、虛心接受。'],[32,'雷風恆','震','巽','恆久之道，宜持之以恆、不輕言放棄。'],
[33,'天山遯','乾','艮','退避保全，宜適時退讓、以退為進。'],[34,'雷天大壯','震','乾','聲勢壯大，宜守正用壯、忌恃強。'],
[35,'火地晉','離','坤','進展上升，宜積極表現、把握機會。'],[36,'地火明夷','坤','離','光明受傷，宜韜光養晦、內明外柔。'],
[37,'風火家人','巽','離','家人之道，宜各守本分、言行有物。'],[38,'火澤睽','離','兌','乖離分歧，宜求同存異、小事可成。'],
[39,'水山蹇','坎','艮','前路艱難，宜停下尋求助力、換路而行。'],[40,'雷水解','震','坎','解除困頓，宜把握時機、寬以待人。'],
[41,'山澤損','艮','兌','損下益上，宜節制付出、損而有度。'],[42,'風雷益','巽','震','增益之時，宜積極進取、惠及他人。'],
[43,'澤天夬','兌','乾','決斷去除，宜果斷但忌用強。'],[44,'天風姤','乾','巽','不期而遇，宜謹慎應對新出現的因素。'],
[45,'澤地萃','兌','坤','聚集匯合，宜聚人聚力、預備周全。'],[46,'地風升','坤','巽','上升進展，宜循序漸進、積小成大。'],
[47,'澤水困','兌','坎','困頓受限，宜守志待時、少言多行。'],[48,'水風井','坎','巽','井養不窮，宜修德自持、惠澤他人。'],
[49,'澤火革','兌','離','變革更新，宜順天應人、時機成熟再改。'],[50,'火風鼎','離','巽','鼎新之象，宜穩重持正、培養人才。'],
[51,'震為雷','震','震','震動警醒，宜臨危不亂、反躬自省。'],[52,'艮為山','艮','艮','止其所止，宜知止不殆、靜定身心。'],
[53,'風山漸','巽','艮','循序漸進，宜按部就班、不躁進。'],[54,'雷澤歸妹','震','兌','歸妹之象，宜守正位、慎始慎終。'],
[55,'雷火豐','震','離','豐大光明，宜把握盛時、居安思危。'],[56,'火山旅','離','艮','旅途在外，宜謹慎低調、柔順待人。'],
[57,'巽為風','巽','巽','柔順滲透，宜反覆申明、順勢而入。'],[58,'兌為澤','兌','兌','喜悅和樂，宜真誠交流、講習相長。'],
[59,'風水渙','巽','坎','渙散化解，宜凝聚人心、化解隔閡。'],[60,'水澤節','坎','兌','節制有度，宜訂立規矩、適可而止。'],
[61,'風澤中孚','巽','兌','誠信中孚，宜以誠待人、感化人心。'],[62,'雷山小過','震','艮','小有過越，宜小事謹慎、大事守常。'],
[63,'水火既濟','坎','離','事已成就，宜守成防變、居安思危。'],[64,'火水未濟','離','坎','事未完成，宜謹慎收尾、辨明方向。']
];
function linesOf(upper,lower){ return [...TRIGRAMS[lower].bits, ...TRIGRAMS[upper].bits]; }
function hexByLines(lines){
  const lower=BY_BITS[lines.slice(0,3).join('')], upper=BY_BITS[lines.slice(3,6).join('')];
  const h=HEXAGRAMS.find(x=>x[2]===upper&&x[3]===lower);
  return {number:h[0],name:h[1],upper,lower,meaning:h[4],lines:[...lines]};
}
function changedLines(lines,moving){ const l=[...lines]; for(const i of moving) l[i-1]=l[i-1]?0:1; return l; }
function mutualHex(lines){ return hexByLines([lines[1],lines[2],lines[3],lines[2],lines[3],lines[4]]); }
/* 八宮 */
const PALACE_ORDER=['乾','兌','離','震','巽','坎','艮','坤'];
const STAGE_NAMES=['本宮','一世','二世','三世','四世','五世','遊魂','歸魂'];
const SHI=[6,1,2,3,4,5,4,3];
function palaceInfo(lines){
  for(const p of PALACE_ORDER){
    let l=linesOf(p,p); const seq=[[...l]];
    for(let i=0;i<5;i++){ l=[...l]; l[i]=l[i]?0:1; seq.push([...l]); }
    l=[...l]; l[3]=l[3]?0:1; seq.push([...l]); /* 遊魂 */
    l=[...l]; for(let i=0;i<3;i++) l[i]=TRIGRAMS[p].bits[i]; seq.push([...l]); /* 歸魂 */
    for(let s=0;s<8;s++) if(seq[s].join('')===lines.join('')){
      const shi=SHI[s]; return {palace:p,stage:STAGE_NAMES[s],shi,ying:((shi+2)%6)+1,element:TRIGRAMS[p].element};
    }
  }
  throw new Error('八宮判定失敗');
}
/* 納甲 */
const NAJIA={
 '乾':{inner:['甲','子','寅','辰'],outer:['壬','午','申','戌']},
 '坤':{inner:['乙','未','巳','卯'],outer:['癸','丑','亥','酉']},
 '震':{inner:['庚','子','寅','辰'],outer:['庚','午','申','戌']},
 '巽':{inner:['辛','丑','亥','酉'],outer:['辛','未','巳','卯']},
 '坎':{inner:['戊','寅','辰','午'],outer:['戊','申','戌','子']},
 '離':{inner:['己','卯','丑','亥'],outer:['己','酉','未','巳']},
 '艮':{inner:['丙','辰','午','申'],outer:['丙','戌','子','寅']},
 '兌':{inner:['丁','巳','卯','丑'],outer:['丁','亥','酉','未']}
};
const BRANCH_ELEMENT={'子':'水','亥':'水','寅':'木','卯':'木','巳':'火','午':'火','申':'金','酉':'金','辰':'土','戌':'土','丑':'土','未':'土'};
const STEMS='甲乙丙丁戊己庚辛壬癸', BRANCHES='子丑寅卯辰巳午未申酉戌亥';
const GEN={'木':'火','火':'土','土':'金','金':'水','水':'木'};
const CTRL={'木':'土','土':'水','水':'火','火':'金','金':'木'};
function relative(palaceEl,lineEl){
  if(palaceEl===lineEl) return '兄弟';
  if(GEN[palaceEl]===lineEl) return '子孫';
  if(GEN[lineEl]===palaceEl) return '父母';
  if(CTRL[palaceEl]===lineEl) return '妻財';
  return '官鬼';
}
const SPIRITS=['青龍','朱雀','勾陳','螣蛇','白虎','玄武'];
function spiritStart(dayStem){
  if('甲乙'.includes(dayStem)) return 0; if('丙丁'.includes(dayStem)) return 1;
  if(dayStem==='戊') return 2; if(dayStem==='己') return 3;
  if('庚辛'.includes(dayStem)) return 4; return 5;
}
function najiaLines(hex,palaceEl){
  const out=[];
  const parts=[['inner',hex.lower,0],['outer',hex.upper,3]];
  for(const [kind,tri,base] of parts){
    const n=NAJIA[tri];
    for(let i=0;i<3;i++){
      const branch=n[kind][i+1];
      out[base+i]={pos:base+i+1,yang:hex.lines[base+i]===1,stem:n[kind][0],branch,
        element:BRANCH_ELEMENT[branch],relative:relative(palaceEl,BRANCH_ELEMENT[branch])};
    }
  }
  return out;
}
function voidBranches(dayStem,dayBranch){
  const si=STEMS.indexOf(dayStem), bi=BRANCHES.indexOf(dayBranch);
  const start=((bi-si)%12+12)%12; /* 旬首地支 */
  return [BRANCHES[(start+10)%12],BRANCHES[(start+11)%12]];
}
function opposite(branch){ return BRANCHES[(BRANCHES.indexOf(branch)+6)%12]; }
/* 日干支：以 2026-12-24 壬申（序8）為錨點 */
function dayGanzhi(date){
  const anchor=Date.UTC(2026,11,24);
  const cur=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  const diff=Math.round((cur-anchor)/86400000);
  const idx=((8+diff)%60+60)%60;
  return {stem:STEMS[idx%10],branch:BRANCHES[idx%12],index:idx};
}
/* 月建（節氣近似，可修正） */
function monthBranch(date){
  const md=(date.getMonth()+1)*100+date.getDate();
  const bounds=[[106,'丑'],[204,'寅'],[306,'卯'],[405,'辰'],[506,'巳'],[606,'午'],[707,'未'],[808,'申'],[908,'酉'],[1008,'戌'],[1107,'亥'],[1207,'子']];
  let cur='子';
  for(const [b,br] of bounds) if(md>=b) cur=br;
  if(md<106) cur='子';
  return cur;
}
function lunarInfo(date){
  try{
    const parts=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric',year:'numeric'}).formatToParts(date);
    const get=t=>parts.find(p=>p.type===t)?.value;
    const y=parseInt(get('relatedYear')||get('year'),10);
    /* 年支：2026 丙午，午序6 */
    const branchIdx=((6+(y-2026))%12+12)%12;
    return {year:y,month:parseInt(get('month'),10),day:parseInt(get('day'),10),
      yearBranch:BRANCHES[branchIdx],yearBranchNum:branchIdx+1};
  }catch(e){ return null; }
}
function hourBranchNum(h){ return Math.floor(((h+1)%24)/2)+1; } /* 子1丑2…亥12 */
/* 五行旺衰（依月令） */
function strength(el,monthBr){
  const mEl=BRANCH_ELEMENT[monthBr];
  if(el===mEl) return '旺';
  if(GEN[mEl]===el) return '相';
  if(GEN[el]===mEl) return '休';
  if(CTRL[el]===mEl) return '囚';
  return '死';
}
/* ===== 三套起卦 ===== */
function meihuaFromNumbers(nums){
  let upperNum,lowerNum,moving,calc;
  const mod8=n=>{const r=((n%8)+8)%8; return r===0?8:r;};
  const mod6=n=>{const r=((n%6)+6)%6; return r===0?6:r;};
  if(nums.length===2){
    upperNum=mod8(nums[0]); lowerNum=mod8(nums[1]); moving=mod6(nums[0]+nums[1]);
    calc=`上卦 ${nums[0]}÷8 餘 ${upperNum}；下卦 ${nums[1]}÷8 餘 ${lowerNum}；動爻 (${nums[0]}+${nums[1]})÷6 餘 ${moving}`;
  }else{
    upperNum=mod8(nums[0]); lowerNum=mod8(nums[1]); moving=mod6(nums[2]);
    calc=`上卦 ${nums[0]}÷8 餘 ${upperNum}；下卦 ${nums[1]}÷8 餘 ${lowerNum}；動爻 ${nums[2]}÷6 餘 ${moving}`;
  }
  const upper=BY_NUM[upperNum],lower=BY_NUM[lowerNum];
  const lines=linesOf(upper,lower);
  return {system:'梅花易數',calc,upper,lower,moving:[moving],hex:hexByLines(lines),
    changed:hexByLines(changedLines(lines,[moving])),mutual:mutualHex(lines)};
}
function meihuaFromTime(date){
  const lu=lunarInfo(date);
  if(!lu) throw new Error('此瀏覽器無法計算農曆，請改用數字起卦');
  const hNum=hourBranchNum(date.getHours());
  const upSum=lu.yearBranchNum+lu.month+lu.day;
  const lowSum=upSum+hNum;
  const mod8=n=>{const r=n%8;return r===0?8:r;};
  const mod6=n=>{const r=n%6;return r===0?6:r;};
  const upper=BY_NUM[mod8(upSum)],lower=BY_NUM[mod8(lowSum)],moving=mod6(lowSum);
  const lines=linesOf(upper,lower);
  return {system:'梅花易數',upper,lower,moving:[moving],hex:hexByLines(lines),
    changed:hexByLines(changedLines(lines,[moving])),mutual:mutualHex(lines),
    calc:`農曆 ${lu.yearBranch}年${lu.month}月${lu.day}日 ${BRANCHES[hNum-1]}時；上卦 (${lu.yearBranchNum}+${lu.month}+${lu.day})=${upSum}÷8 餘 ${mod8(upSum)}；下卦 (${upSum}+${hNum})=${lowSum}÷8 餘 ${mod8(lowSum)}；動爻 ${lowSum}÷6 餘 ${moving}`};
}
function timeCasting(date){
  const h=date.getHours(),m=date.getMinutes(),s=date.getSeconds();
  const mod8=n=>{const r=n%8;return r===0?8:r;};
  const mod6=n=>{const r=n%6;return r===0?6:r;};
  const upper=BY_NUM[mod8(h)],lower=BY_NUM[mod8(m)],moving=mod6(h+m+s);
  const lines=linesOf(upper,lower);
  return {system:'時間取卦',upper,lower,moving:[moving],hex:hexByLines(lines),
    changed:hexByLines(changedLines(lines,[moving])),mutual:mutualHex(lines),
    calc:`${h}點${m}分${s}秒；上卦 ${h}÷8 餘 ${mod8(h)}；下卦 ${m}÷8 餘 ${mod8(m)}；變爻 (${h}+${m}+${s})÷6 餘 ${moving}`};
}
/* 金錢卦：values 由初爻到上爻，6老陰 7少陽 8少陰 9老陽 */
function coinCasting(values,opts){
  const lines=values.map(v=>(v===7||v===9)?1:0);
  const moving=values.map((v,i)=>(v===6||v===9)?i+1:null).filter(Boolean);
  const hex=hexByLines(lines);
  const pal=palaceInfo(lines);
  const rows=najiaLines(hex,pal.element);
  const changed=hexByLines(changedLines(lines,moving));
  const changedRows=najiaLines(changed,pal.element);
  const voids=voidBranches(opts.dayStem,opts.dayBranch);
  const sStart=spiritStart(opts.dayStem);
  rows.forEach((r,i)=>{
    r.spirit=SPIRITS[(sStart+i)%6];
    r.moving=moving.includes(i+1);
    r.changedTo=moving.includes(i+1)?changedRows[i]:null;
    r.isShi=pal.shi===i+1; r.isYing=pal.ying===i+1;
    r.void=voids.includes(r.branch);
    r.monthBreak=r.branch===opposite(opts.monthBranch);
    r.dayClash=r.branch===opposite(opts.dayBranch);
    r.strength=strength(r.element,opts.monthBranch);
  });
  /* 伏神：本卦缺的六親，取本宮首卦同爻位 */
  const present=new Set(rows.map(r=>r.relative));
  const pure=hexByLines(linesOf(pal.palace,pal.palace));
  const pureRows=najiaLines(pure,pal.element);
  const hidden=[];
  for(const rel of ['父母','兄弟','子孫','妻財','官鬼']){
    if(!present.has(rel)){
      const src=pureRows.find(r=>r.relative===rel);
      if(src) hidden.push({relative:rel,stem:src.stem,branch:src.branch,element:src.element,underPos:src.pos});
    }
  }
  return {system:'金錢卦',values,hex,changed,mutual:mutualHex(lines),palace:pal,rows,hidden,voids,moving,
    calc:'逐爻擲三枚銅錢（初爻至上爻）：'+values.map(v=>({6:'三反·老陰',7:'一正兩反·少陽',8:'兩正一反·少陰',9:'三正·老陽'})[v]).join('、')};
}
const USE_GOD={'財運運勢':'妻財','投資':'妻財','工作':'官鬼','考試求學':'父母','家宅':'父母','失物':'妻財','身體健康':'官鬼'};
function useGodFor(category,gender){
  if(category==='感情婚姻') return gender==='女'?'官鬼':'妻財';
  return USE_GOD[category]||null;
}
/* ===== 複製給 AI 解析：結構化文字（不含個人資料、拜請文） ===== */
const YAO_NAMES=['初爻','二爻','三爻','四爻','五爻','上爻'];
function hexText(h,moving){
  const rows=[];
  for(let i=5;i>=0;i--) rows.push(`${YAO_NAMES[i]} ${h.lines[i]?'⚊ 陽':'⚋ 陰'}${moving&&moving.includes(i+1)?'（動）':''}`);
  return `${h.name}（第 ${h.number} 卦，上${h.upper}下${h.lower}）\n${rows.join('\n')}`;
}
function buildAiCopyText(r,opts){
  const o=opts||{}, interp=o.interp||{};
  const L=[];
  L.push(`請用「${r.system}」這一套系統解析以下卦象，不要混用其他占卜系統。`);
  L.push('請依該系統規則分析用神或體用的旺衰、生剋與動爻變化，給出吉凶判斷、趨吉避凶建議與應期推估，並標示這是象徵性詮釋、非事實或預測。重大醫療、投資、法律決定請提醒另尋專業意見。');
  L.push('');
  L.push(`【系統】${r.system}`);
  L.push(`【問事類別】${o.category||''}`);
  if(o.question) L.push(`【所問之事】${o.question}`);
  if(o.category==='感情婚姻'&&o.gender) L.push(`【問卦者性別（定用神）】${o.gender}`);
  if(o.datetime) L.push(`【起卦時間】${o.datetime}`);
  if(r.system==='金錢卦'){
    L.push(`【月建】${o.monthBranch||''}月　【日干支】${o.dayStem||''}${o.dayBranch||''}　【旬空】${(r.voids||[]).join('')}`);
  }else if(o.monthBranch){
    L.push(`【月建（卦氣參考）】${o.monthBranch}月`);
  }
  L.push(`【起卦過程】${r.calc}`);
  L.push('');
  L.push('【本卦】'); L.push(hexText(r.hex,r.moving));
  if(r.mutual){ L.push(''); L.push('【互卦】'); L.push(hexText(r.mutual,[])); }
  L.push(''); L.push('【變卦】'); L.push(hexText(r.changed,[]));
  L.push(`【動爻】${r.moving&&r.moving.length?r.moving.map(p=>YAO_NAMES[p-1]).join('、'):'無動爻（靜卦）'}`);
  if(r.system==='金錢卦'&&r.rows){
    L.push('');
    L.push(`【裝卦】${r.palace.palace}宮${r.palace.stage}，世爻${YAO_NAMES[r.palace.shi-1]}、應爻${YAO_NAMES[r.palace.ying-1]}，旬空${r.voids.join('')}`);
    L.push('爻位｜爻象｜六神｜六親｜干支｜五行｜旺衰｜標記｜變爻');
    for(const x of [...r.rows].reverse()){
      const marks=[x.isShi?'世':'',x.isYing?'應':'',x.moving?'動':'',x.void?'旬空':'',x.monthBreak?'月破':'',x.dayClash?'日沖':''].filter(Boolean).join(' ');
      L.push(`${YAO_NAMES[x.pos-1]}｜${x.yang?'⚊':'⚋'}｜${x.spirit}｜${x.relative}｜${x.stem}${x.branch}｜${x.element}｜${x.strength}｜${marks||'—'}｜${x.changedTo?x.changedTo.relative+x.changedTo.stem+x.changedTo.branch+'（'+x.changedTo.element+'）':'—'}`);
    }
    if(r.hidden&&r.hidden.length)
      L.push(`伏神：${r.hidden.map(h=>`${h.relative}${h.stem}${h.branch}（${h.element}，伏於${YAO_NAMES[h.underPos-1]}下）`).join('、')}`);
    const rel=o.useGod||useGodFor(o.category,o.gender);
    if(rel) L.push(`【用神】${rel}`);
  }else{
    const movingPos=r.moving[0];
    const bodyIsUpper=movingPos<=3;
    const body=bodyIsUpper?r.upper:r.lower, use=bodyIsUpper?r.lower:r.upper;
    const bEl=TRIGRAMS[body].element,uEl=TRIGRAMS[use].element;
    const rel=bEl===uEl?'體用比和':GEN[uEl]===bEl?'用生體':GEN[bEl]===uEl?'體生用':CTRL[bEl]===uEl?'體剋用':'用剋體';
    L.push('');
    L.push(`【體用】動爻在${movingPos<=3?'下':'上'}卦；體卦${body}（${bEl}${o.monthBranch?'，卦氣'+strength(bEl,o.monthBranch):''}）、用卦${use}（${uEl}），${rel}。互卦${r.mutual.name}看過程，變卦${r.changed.name}看結果。`);
  }
  if(interp.analysis){ L.push(''); L.push(`【軟體初步分析】${interp.analysis}`); }
  if(interp.judge) L.push(`【軟體初步判讀】${interp.judge}`);
  if(interp.timing) L.push(`【軟體應期推估】${interp.timing}`);
  if(interp.summary) L.push(`【軟體一句總結】${interp.summary}`);
  L.push('');
  L.push('請在此基礎上深入解析，不要只重述軟體判讀；指出關鍵爻位與生剋關係，給現代白話建議，不要用恐嚇字眼。');
  return L.join('\n');
}
if(typeof module!=='undefined') module.exports={TRIGRAMS,HEXAGRAMS,hexByLines,linesOf,palaceInfo,meihuaFromNumbers,meihuaFromTime,timeCasting,coinCasting,dayGanzhi,monthBranch,voidBranches,useGodFor,strength,GEN,CTRL,buildAiCopyText};
