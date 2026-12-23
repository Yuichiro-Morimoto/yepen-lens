/* ================= Hangul decomposition (Unicode formula) =================
   Syllable code = 0xAC00 + (cho * 588) + (jung * 28) + jong
   cho 0-18, jung 0-20, jong 0-27 (0 = no final) */
var CHO = [
  ['ㄱ','g','キヨク — 口の奥で g/k'],['ㄲ','kk','濃音 — つめて強く kk'],['ㄴ','n','ニウン — n'],
  ['ㄷ','d','ティグッ — d/t'],['ㄸ','tt','濃音 — つめて強く tt'],['ㄹ','r / l','リウル — r/l'],
  ['ㅁ','m','ミウム — m'],['ㅂ','b','ピウプ — b/p'],['ㅃ','pp','濃音 — つめて強く pp'],
  ['ㅅ','s','シオッ — s'],['ㅆ','ss','濃音 — つめて強く ss'],['ㅇ','—（無音）','イウン — 音なし。母音だけの音節の頭に立つ'],
  ['ㅈ','j','チウッ — j'],['ㅉ','jj','濃音 — つめて強く jj'],['ㅊ','ch','チウッ（有気）— ch'],
  ['ㅋ','k','キウク — k'],['ㅌ','t','ティウッ — t'],['ㅍ','p','ピウプ（有気）— p'],['ㅎ','h','ヒウッ — h']
];
var JUNG = [
  ['ㅏ','a','ア'],['ㅐ','ae','エに近い ae'],['ㅑ','ya','ヤ'],['ㅒ','yae','イェに近い yae'],
  ['ㅓ','eo','口を大きく開ける オ（eo）'],['ㅔ','e','エ'],['ㅕ','yeo','ヨ（yeo）'],['ㅖ','ye','イェ'],
  ['ㅗ','o','オ'],['ㅘ','wa','ワ'],['ㅙ','wae','ウェ'],['ㅚ','oe','ウェに近い oe'],
  ['ㅛ','yo','ヨ'],['ㅜ','u','ウ'],['ㅝ','wo','ウォ'],['ㅞ','we','ウェ'],
  ['ㅟ','wi','ウィ'],['ㅠ','yu','ユ'],['ㅡ','eu','口を横に引く ウ（eu）'],['ㅢ','ui','ウィに近い ui'],['ㅣ','i','イ']
];
var JONG = [
  null,
  ['ㄱ','k','[k] で止める'],['ㄲ','k','[k] で止める'],['ㄳ','k','[k] で止める'],
  ['ㄴ','n','[n]'],['ㄵ','n','[n]'],['ㄶ','n','[n]'],
  ['ㄷ','t','[t] で止める'],['ㄹ','l','[l]'],
  ['ㄺ','k','[k]'],['ㄻ','m','[m]'],['ㄼ','l','[l]'],['ㄽ','l','[l]'],['ㄾ','l','[l]'],['ㄿ','p','[p]'],['ㅀ','l','[l]'],
  ['ㅁ','m','[m]'],['ㅂ','p','[p] で止める'],['ㅄ','p','[p] で止める'],
  ['ㅅ','t','[t] で止める'],['ㅆ','t','[t] で止める'],['ㅇ','ng','[ng] — 鼻に抜ける'],
  ['ㅈ','t','[t] で止める'],['ㅊ','t','[t] で止める'],['ㅋ','k','[k]'],['ㅌ','t','[t] で止める'],['ㅍ','p','[p] で止める'],['ㅎ','t','[t] で止める']
];
function decomposeChar(ch){
  var code = ch.charCodeAt(0);
  if (code < 0xAC00 || code > 0xD7A3) return null;
  var n = code - 0xAC00;
  var jong = n % 28;
  var jung = Math.floor((n - jong) / 28) % 21;
  var cho = Math.floor(n / 588);
  return {cho:cho, jung:jung, jong:jong};
}
/* DOM helpers: user input / OCR text is only ever rendered via textContent */
function el(tag, cls, text){
  var e=document.createElement(tag);
  if(cls) e.className=cls;
  if(text!=null) e.textContent=text;
  return e;
}
function krSpan(cls, text){ var e=el('span', cls, text); e.setAttribute('lang','ko'); return e; }
/* 「ㄱ=g」の形でジャモにアルファベット読みを添える（ㅇ初声は無音なので注記のみ） */
function jamoEqLabel(ro){ return ro.charAt(0)==='—' ? '（無音）' : '='+ro; }
function jamoChip(cls, c, t, sub){
  var chip=el('span','chip '+cls);
  chip.appendChild(el('span','c',c));
  chip.appendChild(el('span','t',t));
  chip.appendChild(el('span','s',sub));
  return chip;
}
function jamoChipsForChar(ch){
  var frag=document.createDocumentFragment();
  var d = decomposeChar(ch);
  if(!d){
    if(/\s/.test(ch)) return frag;
    frag.appendChild(jamoChip('other', ch, '記号など', '—'));
    return frag;
  }
  frag.appendChild(jamoChip('cho', CHO[d.cho][0], '初声', jamoEqLabel(CHO[d.cho][1])));
  frag.appendChild(jamoChip('jung', JUNG[d.jung][0], '中声', jamoEqLabel(JUNG[d.jung][1])));
  if(d.jong>0 && JONG[d.jong]) frag.appendChild(jamoChip('jong', JONG[d.jong][0], '終声', jamoEqLabel(JONG[d.jong][1])));
  else frag.appendChild(jamoChip('other', '—', '終声', 'なし'));
  return frag;
}
function syllableCard(ch){
  var d = decomposeChar(ch);
  if(!d) return null;
  var ro = (d.cho===11 ? '' : CHO[d.cho][1].split(' ')[0]) + JUNG[d.jung][1] + (d.jong>0 ? JONG[d.jong][1] : '');
  if(d.cho===11) ro = JUNG[d.jung][1] + (d.jong>0 ? JONG[d.jong][1] : '');
  var jamo = CHO[d.cho][0] + jamoEqLabel(CHO[d.cho][1].split(' ')[0]) + ' ＋ ' + JUNG[d.jung][0] + '=' + JUNG[d.jung][1] + (d.jong>0 ? ' ＋ ' + JONG[d.jong][0] + '=' + JONG[d.jong][1] + '（パッチム）' : '（パッチムなし）');
  var card=el('div','sylcard');
  card.appendChild(el('div','sb-kr',ch));
  card.appendChild(el('div','sb-ro',ro));
  card.appendChild(el('div','sb-jamo',jamo));
  return card;
}
(function(){
  var hero=document.getElementById('heroSyls');
  Array.from('안녕하세요').forEach(function(ch){ var c=syllableCard(ch); if(c) hero.appendChild(c); });
})();

/* ================= Word data ================= */
var SCENES = [
  {id:'food', name:'食堂・メニュー', kr:'식당', cls:'scene-food', title:'ソウルの食堂 — メニュー看板'},
  {id:'subway', name:'地下鉄・駅', kr:'지하철', cls:'scene-subway', title:'地下鉄の案内板 — 駅・のりかえ'},
  {id:'market', name:'市場', kr:'시장', cls:'scene-market', title:'市場 — 店先の表示'},
  {id:'street', name:'街の看板', kr:'거리', cls:'scene-street', title:'街角の看板 — 店と注意書き'}
];
var WORDS = [
 {id:'kimchi', scene:'food', kr:'김치찌개', ro:'gimchi-jjigae（キムチチゲ）', imi:'キムチチゲ（キムチの鍋）', tag:'定番',
  syl:[['김치','gimchi','キムチ'],['찌개','jjigae','チゲ（鍋・汁物）']],
  note:'찌개 は「チゲ」。食堂の鍋・汁物の総称です。찌 の ㅉ は濃音（つめて強く）。김치＋料理名 の型は 된장찌개（味噌チゲ）などにも広がります。'},
 {id:'bulgogi', scene:'food', kr:'불고기', ro:'bulgogi（プルゴギ）', imi:'プルゴギ（焼肉）', tag:'定番',
  syl:[['불','bul','火'],['고기','gogi','肉']],
  note:'直訳は「火の肉」。불（火）＋고기（肉）の合成語。고기 は 소고기（牛肉）・돼지고기（豚肉）・닭고기（鶏肉）の核になる単語です。'},
 {id:'bibimbap', scene:'food', kr:'비빔밥', ro:'bibimbap（ピビンパッ）', imi:'ビビンバ（混ぜごはん）', tag:'ごはん',
  syl:[['비빔','bibim','混ぜること'],['밥','bap','ごはん']],
  note:'밥 は「ごはん・食事」の最重要語。末尾 ㅂ のパッチムは [p] で止めます。비빔국수（混ぜ麺）・비빔냉면 の 비빔 も同じ部品。'},
 {id:'naengmyeon', scene:'food', kr:'냉면', ro:'naengmyeon（ネンミョン）', imi:'冷麺', tag:'麺',
  syl:[['냉','naeng','冷たい'],['면','myeon','麺']],
  note:'냉 の ㅇ パッチムは [ng]。면（麺）は 라면（ラーメン）・국수 と並ぶ麺の語。물냉면（水冷麺）／비빔냉면（混ぜ冷麺）の2択が定番です。'},
 {id:'subway', scene:'subway', kr:'지하철', ro:'jihacheol（チハチョル）', imi:'地下鉄', tag:'案内',
  syl:[['지하','jiha','地下'],['철','cheol','鉄・レール']],
  note:'지하（地下）＋철（鉄）。漢字語なので、部品ごとに漢字の音が対応します。역（駅）と合わせて 지하철역 で「地下鉄の駅」。'},
 {id:'exit', scene:'subway', kr:'출구', ro:'chulgu（チュルグ）', imi:'出口', tag:'案内',
  syl:[['출','chul','出る'],['구','gu','口']],
  note:'「出る口」で出口。逆の入口は 입구（イプク）。출 の ㄹ パッチムは次の 구 とつながって聞こえることがあります（連音）。まず探すのはこの2つ。'},
 {id:'toilet', scene:'subway', kr:'화장실', ro:'hwajangsil（ファジャンシル）', imi:'トイレ・化粧室', tag:'案内',
  syl:[['화장','hwajang','化粧'],['실','sil','室・部屋']],
  note:'直訳は「化粧室」。실（室）は 教室・사무실（事務所）にも付きます。「화장실 어디예요?（トイレはどこですか？）」は旅の必須フレーズ。'},
 {id:'transfer', scene:'subway', kr:'환승', ro:'hwanseung（ファンスン）', imi:'乗り換え・乗り換え口', tag:'案内',
  syl:[['환','hwan','換える'],['승','seung','乗る']],
  note:'ソウルの地下鉄は路線が多く、환승 案内を追えるかどうかで移動が決まります。환승역 が乗り換え駅。'},
 {id:'market', scene:'market', kr:'시장', ro:'sijang（シジャン）', imi:'市場・マーケット', tag:'場所',
  syl:[['시','si','市'],['장','jang','場']],
  note:'「市場の場」。전통시장（伝統市場）・야시장（夜市場）の看板で見かけます。장 は 市場以外に「場」を表す漢字語の部品。'},
 {id:'sale', scene:'market', kr:'할인', ro:'harin（ハリン）', imi:'割引・セール', tag:'買い物',
  syl:[['할','hal','割る'],['인','in','引く']],
  note:'日本語の「割引」と同じ漢字語。할인 の ㄹ は次の 인 と連音して [하린] と聞こえます。値段を聞くときは 얼마예요?（いくらですか？）。'},
 {id:'open', scene:'market', kr:'영업중', ro:'yeongeopjung（ヨンオプチュン）', imi:'営業中', tag:'営業',
  syl:[['영업','yeongeop','営業'],['중','jung','〜中']],
  note:'중 は「〜中」。영업 の ㅂ パッチム＋중 で、実際の発音は [영엄중] に近くなります（パッチムの音の変化）。看板では緑や青で表示されることが多い表示。'},
 {id:'closed', scene:'market', kr:'휴무', ro:'hyumu（ヒュム）', imi:'休業・定休日', tag:'営業',
  syl:[['휴','hyu','休む'],['무','mu','休み（語尾）']],
  note:'영업중 と対になる表示。정기휴무 は「定休日」。曜日とセットで書かれていることが多いので、数字と曜日も一緒に確認を。'},
 {id:'restaurant', scene:'street', kr:'식당', ro:'sikdang（シクタン）', imi:'食堂・レストラン', tag:'店',
  syl:[['식','sik','食'],['당','dang','堂']],
  note:'「食堂」そのもの。한식당（韓食堂）・분식당（粉食店）のように前に種類が付きます。街を歩くとき一番頼りになる看板。'},
 {id:'hotel', scene:'street', kr:'호텔', ro:'hotel（ホテル）', imi:'ホテル', tag:'店',
  syl:[['호','ho','ホ'],['텔','tel','テル']],
  note:'英語 hotel の音をそのままハングルにした外来語。텔 の ㄹ がパッチム。外来語はカタカナ感覚で読めるものが多く、ハングル入門の近道です。'},
 {id:'danger', scene:'street', kr:'위험', ro:'wiheom（ウィホム）', imi:'危険', tag:'注意',
  syl:[['위','wi','危'],['험','heom','険しい']],
  note:'日本語の「危険」と同じ漢字語。赤や黄色の看板でこの形を見たら近づかない。形で覚えておく価値のある単語の筆頭です。'},
 {id:'noentry', scene:'street', kr:'출입금지', ro:'churip-geumji（チュリプクムジ）', imi:'立入禁止・出入禁止', tag:'注意',
  syl:[['출입','churip','出入り'],['금지','geumji','禁止']],
  note:'금지（禁止）＋対象 の型は 사진촬영금지（撮影禁止）・흡연금지（喫煙禁止）にも。撮影で旅する人ほど先に覚えたい型です。実際の発音では 출입 の ㅂ が次の ㄱ につられて強くなります。'}
];
var PHRASES = {
 '안녕하세요':['annyeonghaseyo（アンニョンハセヨ）','こんにちは'],
 '감사합니다':['gamsahamnida（カムサハムニダ）','ありがとうございます'],
 '김치찌개 주세요':['gimchi-jjigae juseyo','キムチチゲをください'],
 '계산서 주세요':['gyesanseo juseyo（ケサンソ ジュセヨ）','お会計をお願いします'],
 '얼마예요':['eolmayeyo（オルマエヨ）','いくらですか？'],
 '맛있어요':['masisseoyo（マシッソヨ）','おいしいです'],
 '화장실 어디예요':['hwajangsil eodiyeyo','トイレはどこですか？'],
 '주세요':['juseyo（ジュセヨ）','〜をください'],
 '불고기':['bulgogi（プルゴギ）','プルゴギ'],
 '지하철':['jihacheol（チハチョル）','地下鉄'],
 '출구':['chulgu（チュルグ）','出口'],
 '입구':['ipgu（イプク）','入口']
};

/* ================= Lens ================= */
var curScene='food', curWord=null, layerRo=true, layerImi=true;
var tabsEl=document.getElementById('sceneTabs'), signsEl=document.getElementById('signs'),
    frameEl=document.getElementById('lensFrame'), titleEl=document.getElementById('sceneTitle'),
    decompEl=document.getElementById('decomp');

SCENES.forEach(function(sc){
  var b=document.createElement('button');
  b.className='scene-tab'; b.setAttribute('role','tab'); b.dataset.id=sc.id;
  b.setAttribute('aria-selected', sc.id===curScene ? 'true':'false');
  b.textContent=sc.name; b.appendChild(krSpan('kr', sc.kr));
  b.addEventListener('click',function(){ selectScene(sc.id); });
  tabsEl.appendChild(b);
});
function selectScene(id){
  curScene=id;
  Array.prototype.forEach.call(tabsEl.children,function(t){ t.setAttribute('aria-selected', t.dataset.id===id?'true':'false'); });
  renderSigns();
}
function renderSigns(){
  var sc=SCENES.filter(function(s){return s.id===curScene;})[0];
  frameEl.className='lensframe '+sc.cls;
  titleEl.textContent=sc.title+' ';
  titleEl.appendChild(krSpan('kr', sc.kr));
  signsEl.textContent='';
  WORDS.filter(function(w){return w.scene===curScene;}).forEach(function(w){
    var b=document.createElement('button');
    b.className='sign'; b.dataset.id=w.id; b.setAttribute('aria-pressed', curWord===w.id?'true':'false');
    b.appendChild(el('span','s-tag',w.tag));
    b.appendChild(krSpan('s-kr', w.kr));
    b.appendChild(el('span','s-ro'+(layerRo?'':' layer-off'), w.ro));
    b.appendChild(el('span','s-imi'+(layerImi?'':' layer-off'), w.imi));
    b.addEventListener('click',function(){ showWord(w.id, true); });
    signsEl.appendChild(b);
  });
}
function speak(text){
  /* Called only from click handlers (user gesture), so speech can start on iOS too */
  try{
    if(!('speechSynthesis' in window)) return;
    var u=new SpeechSynthesisUtterance(text); u.lang='ko-KR'; u.rate=0.82;
    window.speechSynthesis.cancel();
    if(window.speechSynthesis.paused) window.speechSynthesis.resume();
    window.speechSynthesis.speak(u);
  }catch(e){}
}
function appendWordJamo(parent, word){
  Array.from(word).forEach(function(ch){
    if(/\s/.test(ch)) return;
    var label;
    if(!decomposeChar(ch)){
      label=el('div','dc-sec-label','「'+ch+'」');
    } else {
      label=el('div','dc-sec-label');
      label.appendChild(document.createTextNode('「'));
      label.appendChild(krSpan('kr', ch));
      label.appendChild(document.createTextNode('」の部品'));
    }
    parent.appendChild(label);
    var row=el('div','charrow');
    row.appendChild(jamoChipsForChar(ch));
    parent.appendChild(row);
  });
}
function sylPartsEl(parts){
  var wrap=el('div','syls');
  parts.forEach(function(s,i){
    if(i>0) wrap.appendChild(el('span','syl-join','＋'));
    var syl=el('span','syl');
    syl.appendChild(krSpan('st', s[0]));
    syl.appendChild(el('span','sr', s[1]));
    if(s[2]) syl.appendChild(el('span','sg', s[2]));
    wrap.appendChild(syl);
  });
  return wrap;
}
function showWord(id, scroll){
  curWord=id;
  var w=WORDS.filter(function(x){return x.id===id;})[0]; if(!w) return;
  if (w.scene!==curScene) selectScene(w.scene);
  Array.prototype.forEach.call(signsEl.children,function(s){ s.setAttribute('aria-pressed', s.dataset.id===id?'true':'false'); });
  decompEl.textContent='';
  var top=el('div','dc-top');
  var wordEl=el('div','dc-word kr', w.kr); wordEl.setAttribute('lang','ko');
  top.appendChild(wordEl);
  var meta=el('div','dc-meta');
  meta.appendChild(el('div','dc-ro', w.ro));
  var imi=el('div','dc-imi'); imi.appendChild(el('b',null,w.imi));
  meta.appendChild(imi);
  top.appendChild(meta);
  var speakBtn=el('button','speak-btn','音を聞く'); speakBtn.id='dcSpeak';
  speakBtn.addEventListener('click',function(){ speak(w.kr); });
  top.appendChild(speakBtn);
  decompEl.appendChild(top);
  decompEl.appendChild(el('div','dc-sec-label','ことばの部品 — 意味のまとまりで割る'));
  decompEl.appendChild(sylPartsEl(w.syl));
  decompEl.appendChild(el('div','dc-sec-label','文字の部品 — 初声・中声・終声（パッチム）'));
  appendWordJamo(decompEl, w.kr);
  var note=el('p','dc-note');
  note.appendChild(el('b',null,'旅メモ：'));
  note.appendChild(document.createTextNode(w.note));
  decompEl.appendChild(note);
  if (scroll) decompEl.scrollIntoView({behavior:'smooth', block:'nearest'});
}
function bindLayer(id, key){
  var btn=document.getElementById(id);
  btn.addEventListener('click',function(){
    var on=btn.getAttribute('aria-pressed')!=='true';
    btn.setAttribute('aria-pressed', on?'true':'false');
    if(key==='ro') layerRo=on; else layerImi=on;
    renderSigns();
    if(curWord){ Array.prototype.forEach.call(signsEl.children,function(s){ s.setAttribute('aria-pressed', s.dataset.id===curWord?'true':'false'); }); }
  });
}
bindLayer('layerRo','ro'); bindLayer('layerImi','imi');
renderSigns(); showWord('kimchi', false);

/* ================= Lab ================= */
var labInput=document.getElementById('labInput'), labResult=document.getElementById('labResult'),
    phraseHit=document.getElementById('phraseHit');
/* ---- Meaning dictionary: sign/wordbook data + known phrases + travel vocabulary
   (basics / food / transport / shopping / hotel / signs / emergency, ~600 words).
   No guessed meanings: unknown words are labelled as not in the dictionary. ---- */
var DICT={};
WORDS.forEach(function(w){ DICT[w.kr]={ro:w.ro, imi:w.imi, parts:w.syl, note:w.note}; });
Object.keys(PHRASES).forEach(function(p){
  if(p.indexOf(' ')===-1 && !DICT[p]) DICT[p]={ro:PHRASES[p][0], imi:PHRASES[p][1], parts:null, note:null};
});
var DICT_FOOD=[
['김치','gimchi','キムチ'],['찌개','jjigae','チゲ（鍋・汁物）'],['된장찌개','doenjang-jjigae','テンジャンチゲ（味噌チゲ）'],
['순두부찌개','sundubu-jjigae','スンドゥブチゲ（豆腐チゲ）'],['부대찌개','budae-jjigae','プデチゲ'],
['고기','gogi','肉'],['소고기','sogogi','牛肉'],['돼지고기','dwaejigogi','豚肉'],['닭고기','dakgogi','鶏肉'],['양고기','yanggogi','羊肉'],
['해산물','haesanmul','海産物・シーフード'],['생선','saengseon','魚'],['새우','saeu','エビ'],['오징어','ojingeo','イカ'],['조개','jogae','貝'],
['밥','bap','ごはん・食事'],['국수','guksu','麺類'],['라면','ramyeon','ラーメン'],['우동','udong','うどん'],
['떡','tteok','トック（餅）'],['떡볶이','tteokbokki','トッポッキ'],['만두','mandu','マンドゥ（餃子）'],['김밥','gimbap','キンパ（のり巻き）'],
['삼겹살','samgyeopsal','サムギョプサル'],['갈비','galbi','カルビ'],['닭갈비','dakgalbi','タッカルビ'],['족발','jokbal','チョッパル（豚足）'],['보쌈','bossam','ポッサム（ゆで豚）'],
['치킨','chikin','チキン（フライドチキン）'],['피자','pija','ピザ'],['햄버거','haembeogeo','ハンバーガー'],['샌드위치','saendeuwichi','サンドイッチ'],
['빵','ppang','パン'],['케이크','keikeu','ケーキ'],['과자','gwaja','お菓子'],['아이스크림','aiseukeurim','アイスクリーム'],
['국','guk','汁・スープ'],['탕','tang','スープ（湯）'],['삼계탕','samgyetang','サムゲタン'],['설렁탕','seolleongtang','ソルロンタン'],
['갈비탕','galbitang','カルビタン'],['미역국','miyeokguk','ワカメスープ'],
['된장','doenjang','テンジャン（味噌）'],['간장','ganjang','醤油'],['고추장','gochujang','コチュジャン'],
['소금','sogeum','塩'],['설탕','seoltang','砂糖'],['후추','huchu','こしょう'],['기름','gireum','油'],
['물','mul','水'],['우유','uyu','牛乳'],['커피','keopi','コーヒー'],['차','cha','車・お茶'],['녹차','nokcha','緑茶'],['홍차','hongcha','紅茶'],
['주스','juseu','ジュース'],['콜라','kolla','コーラ'],['사이다','saida','サイダー'],['맥주','maekju','ビール'],['소주','soju','ソジュ（焼酎）'],
['막걸리','makgeolli','マッコリ'],['와인','wain','ワイン'],['술','sul','お酒'],['음료','eumnyo','飲み物'],
['메뉴','menyu','メニュー'],['주문','jumun','注文'],['계산','gyesan','お会計'],['계산서','gyesanseo','お会計の伝票'],['영수증','yeongsujeung','レシート'],
['반찬','banchan','おかず'],['김','gim','のり'],['계란','gyeran','卵'],['달걀','dalgyal','卵'],['치즈','chijeu','チーズ'],['버터','beoteo','バター'],
['야채','yachae','野菜'],['채소','chaeso','野菜'],['과일','gwail','果物'],['사과','sagwa','りんご'],['배','bae','梨（お腹・船の意味も）'],
['포도','podo','ぶどう'],['딸기','ttalgi','いちご'],['수박','subak','すいか'],['복숭아','boksunga','桃'],['바나나','banana','バナナ'],
['오렌지','orenji','オレンジ'],['레몬','remon','レモン'],['감자','gamja','じゃがいも'],['고구마','goguma','さつまいも'],
['양파','yangpa','玉ねぎ'],['마늘','maneul','にんにく'],['고추','gochu','唐辛子'],['오이','oi','きゅうり'],['당근','danggeun','にんじん'],
['토마토','tomato','トマト'],['상추','sangchu','サンチュ（レタス）'],['깻잎','kkaennip','エゴマの葉'],['버섯','beoseot','きのこ'],
['두부','dubu','豆腐'],['콩','kong','豆'],['쌀','ssal','米'],['맛','mat','味'],['매운','maeun','辛い'],
['포장','pojang','持ち帰り（包装）'],['배달','baedal','出前・デリバリー'],['예약','yeyak','予約'],['자리','jari','席'],
['일인분','irinbun','1人前'],['이인분','iinbun','2人前'],['공기밥','gonggibap','ごはん1杯（お茶碗）'],
['숟가락','sutgarak','スプーン'],['젓가락','jeotgarak','箸'],['그릇','geureut','器・お椀'],['컵','keop','カップ'],
['병','byeong','瓶'],['잔','jan','グラス・杯'],['휴지','hyuji','ティッシュ'],['물티슈','multisyu','ウェットティッシュ']
];
var DICT_TRANS=[
['역','yeok','駅'],['기차','gicha','列車'],['열차','yeolcha','列車'],['버스','beoseu','バス'],['택시','taeksi','タクシー'],
['비행기','bihaenggi','飛行機'],['공항','gonghang','空港'],['자전거','jajeongeo','自転車'],['오토바이','otobai','バイク'],['자동차','jadongcha','自動車・車'],
['길','gil','道'],['거리','geori','通り・距離'],['다리','dari','橋（脚の意味も）'],['터널','teoneol','トンネル'],['사거리','sageori','交差点'],
['횡단보도','hoengdanbodo','横断歩道'],['신호등','sinhodung','信号'],['왼쪽','oenjjok','左'],['오른쪽','oreunjjok','右'],
['앞','ap','前'],['뒤','dwi','後ろ'],['옆','yeop','横・となり'],['위','wi','上'],['아래','arae','下'],['안','an','中・内側（否定の「〜ない」も）'],['밖','bak','外'],
['근처','geuncheo','近く・付近'],['맞은편','majeunpyeon','向かい側'],['직진','jikjin','直進'],['우회전','uhoejeon','右折'],['좌회전','jwahoejeon','左折'],
['정류장','jeongnyujang','バス停・停留所'],['승강장','seunggangjang','乗り場・ホーム'],['개찰구','gaechalgu','改札口'],['매표소','maepyoso','切符売り場'],
['표','pyo','切符・表'],['승차권','seungchagwon','乗車券'],['환승역','hwanseungyeok','乗り換え駅'],['종점','jongjeom','終点'],
['방면','bangmyeon','〜方面'],['호선','hoseon','〜号線'],['급행','geuphaeng','急行'],['완행','wanhaeng','各駅停車'],
['첫차','cheotcha','始発'],['막차','makcha','終電・最終便'],['시간표','siganpyo','時刻表'],['노선도','noseondo','路線図'],
['교통카드','gyotongkadeu','交通カード'],['충전','chungjeon','チャージ・充電'],['잔액','janaek','残高'],['요금','yogeum','料金'],['운임','unim','運賃'],
['도착','dochak','到着'],['출발','chulbal','出発'],['지연','jiyeon','遅延'],['운행','unhaeng','運行'],['정차','jeongcha','停車'],
['문','mun','ドア・門'],['창문','changmun','窓'],['좌석','jwaseok','座席'],['빈자리','binjari','空席'],['손잡이','sonjabi','つり革・取っ手'],
['엘리베이터','ellibeiteo','エレベーター'],['에스컬레이터','eseukeolleiteo','エスカレーター'],['계단','gyedan','階段'],
['주차장','juchajang','駐車場'],['주차','jucha','駐車'],['주유소','juyuso','ガソリンスタンド'],['고속도로','gosokdoro','高速道路'],
['지도','jido','地図'],['방향','banghyang','方向'],['차도','chado','車道'],['인도','indo','歩道'],['건널목','geonneolmok','踏切'],
['터미널','teomineol','ターミナル'],['고속버스','gosokbeoseu','高速バス'],['시내버스','sinaebeoseu','市内バス'],['공항버스','gonghangbeoseu','空港バス（リムジン）'],
['렌터카','renteoka','レンタカー'],['운전','unjeon','運転'],['면허','myeonheo','免許'],['톨게이트','tolgeiteu','料金所']
];
var DICT_SHOP=[
['가게','gage','店'],['상점','sangjeom','商店'],['백화점','baekhwajeom','デパート'],['마트','mateu','マート・スーパー'],['슈퍼','syupeo','スーパー'],
['편의점','pyeonuijeom','コンビニ'],['약국','yakguk','薬局'],['서점','seojeom','書店'],['옷가게','otgage','洋服店'],
['신발','sinbal','靴'],['옷','ot','服'],['바지','baji','ズボン'],['치마','chima','スカート'],['원피스','wonpiseu','ワンピース'],
['셔츠','syeocheu','シャツ'],['티셔츠','tisyeocheu','Tシャツ'],['코트','koteu','コート'],['모자','moja','帽子'],['가방','gabang','かばん・バッグ'],
['지갑','jigap','財布'],['시계','sigye','時計'],['안경','angyeong','メガネ'],['우산','usan','傘'],['장갑','janggap','手袋'],['목도리','mokdori','マフラー'],
['화장품','hwajangpum','化粧品'],['향수','hyangsu','香水'],['비누','binu','石けん'],['샴푸','syampu','シャンプー'],
['칫솔','chitsol','歯ブラシ'],['치약','chiyak','歯みがき粉'],['수건','sugeon','タオル'],['기념품','ginyeompum','お土産・記念品'],['선물','seonmul','プレゼント・贈り物'],
['가격','gagyeok','価格'],['값','gap','値段'],['세일','seil','セール'],['무료','muryo','無料'],['유료','yuryo','有料'],
['현금','hyeongeum','現金'],['카드','kadeu','カード'],['신용카드','sinyongkadeu','クレジットカード'],['동전','dongjeon','小銭'],['지폐','jipye','紙幣'],
['거스름돈','geoseureumdon','おつり'],['교환','gyohwan','交換'],['환불','hwanbul','返金'],['반품','banpum','返品'],
['사이즈','saijeu','サイズ'],['색상','saeksang','色'],['색','saek','色'],
['빨간색','ppalgansaek','赤'],['파란색','paransaek','青'],['노란색','noransaek','黄色'],['검은색','geomeunsaek','黒'],['흰색','huinsaek','白'],
['초록색','choroksaek','緑'],['분홍색','bunhongsaek','ピンク'],['보라색','borasaek','紫'],['회색','hoesaek','グレー'],['갈색','galsaek','茶色'],['주황색','juhwangsaek','オレンジ色'],
['큰','keun','大きい'],['작은','jageun','小さい'],['긴','gin','長い'],['짧은','jjalbeun','短い'],['무거운','mugeoun','重い'],['가벼운','gabyeoun','軽い'],
['새것','saegeot','新品'],['중고','junggo','中古'],['품질','pumjil','品質'],['인기','ingi','人気'],['추천','chucheon','おすすめ'],
['봉투','bongtu','袋・封筒'],['계산대','gyesandae','レジ'],['직원','jigwon','店員・スタッフ'],['손님','sonnim','お客さん'],
['영업시간','yeongeopsigan','営業時間'],['오픈','opeun','オープン・開店'],['면세','myeonse','免税'],['면세점','myeonsejeom','免税店'],
['비싼','bissan','高い（値段）'],['싼','ssan','安い'],['쇼핑','syoping','買い物・ショッピング'],['장바구니','jangbaguni','買い物かご'],['카트','kateu','カート']
];
var DICT_HOTEL=[
['숙소','sukso','宿泊施設・宿'],['모텔','motel','モーテル'],['게스트하우스','geseuteuhauseu','ゲストハウス'],['호스텔','hoseutel','ホステル'],
['펜션','pensyeon','ペンション'],['민박','minbak','民泊'],['여관','yeogwan','旅館'],['방','bang','部屋'],['객실','gaeksil','客室'],
['싱글룸','singgeullum','シングルルーム'],['더블룸','deobeullum','ダブルルーム'],['트윈룸','teuwillum','ツインルーム'],['스위트','seuwiteu','スイートルーム'],
['침대','chimdae','ベッド'],['이불','ibul','掛け布団'],['베개','begae','枕'],['욕실','yoksil','浴室'],['샤워','syawo','シャワー'],['욕조','yokjo','浴槽'],
['변기','byeongi','便器'],['세면대','semyeondae','洗面台'],['거울','geoul','鏡'],['드라이어','deuraieo','ドライヤー'],
['에어컨','eeokeon','エアコン'],['난방','nanbang','暖房'],['히터','hiteo','ヒーター'],['텔레비전','tellebijeon','テレビ'],['냉장고','naengjanggo','冷蔵庫'],
['와이파이','waipai','Wi-Fi'],['비밀번호','bimilbeonho','暗証番号'],['열쇠','yeolsoe','鍵'],['카드키','kadeuki','カードキー'],
['프런트','peureonteu','フロント'],['로비','robi','ロビー'],['체크인','chekeuin','チェックイン'],['체크아웃','chekeuaut','チェックアウト'],
['숙박','sukbak','宿泊'],['박','bak','〜泊'],['연박','yeonbak','連泊'],['조식','josik','朝食'],['석식','seoksik','夕食'],
['룸서비스','rumseobiseu','ルームサービス'],['세탁','setak','洗濯'],['청소','cheongso','掃除・清掃'],['금고','geumgo','金庫'],
['짐','jim','荷物'],['캐리어','kaerieo','スーツケース'],['보관','bogwan','保管'],['전망','jeonmang','眺め・展望'],
['금연','geumyeon','禁煙'],['흡연','heubyeon','喫煙'],['흡연실','heubyeonsil','喫煙室'],['주차가능','juchaganeung','駐車可能'],
['온수','onsu','お湯'],['냉수','naengsu','冷水'],['슬리퍼','seullipeo','スリッパ'],['가운','gaun','ガウン'],['어메니티','eomeniti','アメニティ']
];
var DICT_SIGNS=[
['안내','annae','案内'],['표지판','pyojipan','標識・案内板'],['주의','juui','注意'],['경고','gyeonggo','警告'],['금지','geumji','禁止'],
['촬영','chwallyeong','撮影'],['사진','sajin','写真'],['사진촬영금지','sajinchwallyeong-geumji','写真撮影禁止'],
['흡연금지','heubyeon-geumji','喫煙禁止'],['주차금지','jucha-geumji','駐車禁止'],['정차금지','jeongcha-geumji','停車禁止'],['통행금지','tonghaeng-geumji','通行禁止'],
['통행','tonghaeng','通行'],['보행자','bohaengja','歩行者'],['공사중','gongsajung','工事中'],['공사','gongsa','工事'],['우회','uhoe','迂回'],
['막다른길','makdareungil','行き止まり'],['일방통행','ilbangtonghaeng','一方通行'],['서행','seohaeng','徐行'],['조심','josim','気をつけて'],['미끄럼','mikkeureom','滑ります（注意）'],
['비상구','bisanggu','非常口'],['비상','bisang','非常・緊急'],['소화기','sohwagi','消火器'],['화재','hwajae','火災'],['대피소','daepiso','避難所'],['피난','pinan','避難'],
['남자','namja','男性'],['여자','yeoja','女性'],['장애인','jangaein','障害のある方'],['노약자','noyakja','お年寄り・体の弱い方'],['임산부','imsanbu','妊婦'],
['유아','yua','幼児'],['어린이','eorini','子ども'],['성인','seongin','成人'],['청소년','cheongsonyeon','青少年'],
['출입','churip','出入り'],['개방','gaebang','開放'],['폐쇄','pyeswae','閉鎖'],['안전','anjeon','安全'],['환영','hwanyeong','歓迎'],['어서오세요','eoseo-oseyo','いらっしゃいませ'],
['정기휴무','jeonggihyumu','定休日'],['휴일','hyuil','休日'],['공휴일','gonghyuil','祝日'],['연중무휴','yeonjungmuhyu','年中無休'],
['무료주차','muryojucha','無料駐車'],['유료주차','yuryojucha','有料駐車'],['만차','mancha','満車'],['빈차','bincha','空車'],
['지하도','jihado','地下道'],['육교','yukgyo','歩道橋'],['공원','gongwon','公園'],['광장','gwangjang','広場'],['해변','haebyeon','海辺・ビーチ'],
['바다','bada','海'],['강','gang','川'],['산','san','山'],['섬','seom','島'],['동네','dongne','町・近所'],
['시청','sicheong','市庁'],['구청','gucheong','区庁'],['경찰서','gyeongchalseo','警察署'],['소방서','sobangseo','消防署'],['우체국','ucheguk','郵便局'],
['은행','eunhaeng','銀行'],['병원','byeongwon','病院'],['학교','hakgyo','学校'],['대학교','daehakgyo','大学'],
['박물관','bangmulgwan','博物館'],['미술관','misulgwan','美術館'],['도서관','doseogwan','図書館'],['영화관','yeonghwagwan','映画館'],['극장','geukjang','劇場'],['경기장','gyeonggijang','スタジアム'],
['관광안내소','gwangwang-annaeso','観光案内所'],['관광','gwangwang','観光'],['명소','myeongso','名所'],['유적지','yujeokji','史跡'],
['궁','gung','宮殿'],['절','jeol','お寺'],['교회','gyohoe','教会'],['성당','seongdang','聖堂'],['24시간','isipsa sigan','24時間']
];
var DICT_EMERG=[
['도와주세요','dowajuseyo','助けてください'],['도움','doum','助け'],['긴급','gingeup','緊急'],['응급','eunggeup','救急・応急'],['구급차','gugeupcha','救急車'],
['경찰','gyeongchal','警察'],['소방','sobang','消防'],['신고','singo','通報・届出'],['사고','sago','事故'],['부상','busang','けが'],
['아프다','apeuda','痛い・具合が悪い'],['아파요','apayo','痛いです・具合が悪いです'],
['머리','meori','頭'],['등','deung','背中'],['어깨','eokkae','肩'],['손','son','手'],['발','bal','足'],['눈','nun','目（雪の意味も）'],
['코','ko','鼻'],['입','ip','口'],['귀','gwi','耳'],['목','mok','首・のど'],['치아','chia','歯'],['가슴','gaseum','胸'],['심장','simjang','心臓'],
['기침','gichim','咳'],['콧물','konmul','鼻水'],['재채기','jaechaegi','くしゃみ'],['감기','gamgi','風邪'],['독감','dokgam','インフルエンザ'],
['설사','seolsa','下痢'],['변비','byeonbi','便秘'],['구토','guto','嘔吐'],['어지러움','eojireoum','めまい'],
['두통','dutong','頭痛'],['복통','boktong','腹痛'],['치통','chitong','歯痛'],['생리통','saengritong','生理痛'],
['알레르기','allereugi','アレルギー'],['천식','cheonsik','喘息'],['당뇨','dangnyo','糖尿病'],['고혈압','gohyeorap','高血圧'],
['약','yak','薬'],['처방','cheobang','処方'],['처방전','cheobangjeon','処方箋'],['진통제','jintongje','鎮痛剤'],['감기약','gamgiyak','風邪薬'],
['소화제','sohwaje','消化剤'],['연고','yeongo','軟膏'],['반창고','banchanggo','絆創膏'],['마스크','maseukeu','マスク'],['체온계','cheongye','体温計'],
['의원','uiwon','医院・クリニック'],['치과','chigwa','歯科'],['안과','angwa','眼科'],['내과','naegwa','内科'],['외과','oegwa','外科'],
['소아과','soagwa','小児科'],['산부인과','sanbuingwa','産婦人科'],['피부과','pibugwa','皮膚科'],['응급실','eunggeupsil','救急室'],
['진료','jinryo','診療'],['접수','jeopsu','受付'],['대기','daegi','待ち・待機'],['보험','boheom','保険'],
['여권','yeogwon','パスポート'],['분실','bunsil','紛失'],['도난','donan','盗難'],['휴대폰','hyudaepon','携帯電話'],['충전기','chungjeongi','充電器'],
['번역','beonyeok','翻訳'],['통역','tongyeok','通訳'],['일본어','ilboneo','日本語'],['한국어','hangugeo','韓国語'],['영어','yeongeo','英語'],
['일본','ilbon','日本'],['한국','hanguk','韓国']
];
var DICT_BASICS=[
['네','ne','はい'],['아니요','aniyo','いいえ'],['안녕','annyeong','こんにちは（親しい間柄）'],['감사','gamsa','感謝'],
['죄송합니다','joesonghamnida','申し訳ありません'],['미안합니다','mianhamnida','ごめんなさい'],['실례합니다','sillyehamnida','失礼します'],
['저','jeo','私（丁寧な言い方）'],['나','na','私（親しい言い方）'],['우리','uri','私たち'],
['이것','igeot','これ'],['그것','geugeot','それ'],['저것','jeogeot','あれ'],
['여기','yeogi','ここ'],['거기','geogi','そこ'],['저기','jeogi','あそこ'],
['오늘','oneul','今日'],['내일','naeil','明日'],['어제','eoje','昨日'],['지금','jigeum','今'],['나중','najung','あとで'],
['먼저','meonjeo','先に'],['같이','gachi','一緒に'],['혼자','honja','ひとりで'],['모두','modu','全部・みんな'],
['조금','jogeum','少し'],['많이','mani','たくさん'],['빨리','ppalli','早く・急いで'],['천천히','cheoncheonhi','ゆっくり'],
['정말','jeongmal','本当に'],['진짜','jinjja','本当に（くだけた言い方）'],['아마','ama','たぶん'],
['그리고','geurigo','そして'],['하지만','hajiman','しかし'],['그래서','geuraeseo','だから'],
['왜','wae','なぜ'],['뭐','mwo','何'],['누구','nugu','誰'],['어디','eodi','どこ'],['언제','eonje','いつ'],
['어떻게','eotteoke','どうやって・どのように'],['얼마','eolma','いくら（金額・量）'],['몇','myeot','いくつ・何〜'],
['하나','hana','1（固有数詞）'],['둘','dul','2（固有数詞）'],['셋','set','3（固有数詞）'],['넷','net','4（固有数詞）'],['다섯','daseot','5（固有数詞）'],
['여섯','yeoseot','6（固有数詞）'],['일곱','ilgop','7（固有数詞）'],['여덟','yeodeol','8（固有数詞）'],['아홉','ahop','9（固有数詞）'],['열','yeol','10（固有数詞）／熱'],
['일','il','1（漢数詞）'],['이','i','2（漢数詞）'],['삼','sam','3（漢数詞）'],['사','sa','4（漢数詞）'],['오','o','5（漢数詞）'],
['육','yuk','6（漢数詞）'],['칠','chil','7（漢数詞）'],['팔','pal','8（漢数詞）'],['구','gu','9（漢数詞）'],['십','sip','10（漢数詞）'],
['백','baek','100'],['천','cheon','1000'],['만','man','1万'],['원','won','ウォン（韓国の通貨）'],
['시','si','〜時'],['분','bun','〜分'],['시간','sigan','時間'],['하루','haru','1日'],['주','ju','〜週'],['달','dal','〜月（期間）'],['년','nyeon','〜年'],['요일','yoil','曜日'],
['월요일','woryoil','月曜日'],['화요일','hwayoil','火曜日'],['수요일','suyoil','水曜日'],['목요일','mogyoil','木曜日'],
['금요일','geumyoil','金曜日'],['토요일','toyoil','土曜日'],['일요일','iryoil','日曜日'],
['아침','achim','朝・朝食'],['점심','jeomsim','昼・昼食'],['저녁','jeonyeok','夕方・夕食'],['밤','bam','夜'],
['오전','ojeon','午前'],['오후','ohu','午後'],['주말','jumal','週末'],['평일','pyeongil','平日'],['매일','maeil','毎日'],
['작년','jangnyeon','去年'],['올해','olhae','今年'],['내년','naenyeon','来年']
];
var DICT_EXPANSION=[
['골목','golmok','路地'],['건물','geonmul','建物'],['층','cheung','階'],
['책','chaek','本'],['카페','kape','カフェ'],['달콤한','dalkomhan','甘い'],
['짠','jjan','塩辛い'],['뜨거운','tteugeoun','熱い'],['차가운','chagaun','冷たい'],
['맛있다','masitda','美味しい'],['열림','yeolrim','開いている'],['닫힘','dathim','閉まっている'],
['정보','jeongbo','情報'],['문의','munui','問い合わせ'],['전화','jeonhwa','電話'],
['번호','beonho','番号'],['주소','juso','住所'],['가까운','gakkaun','近い'],
['먼','meon','遠い'],['사람','saram','人'],['아이','ai','子ども'],
['친구','chingu','友達'],['가족','gajok','家族'],['선생님','seonsaengnim','先生'],
['학생','haksaeng','学生'],['의사','uisa','医師'],['이름','ireum','名前'],
['나이','nai','年齢'],['나라','nara','国'],['서울','seoul','ソウル'],
['부산','busan','釜山'],['제주','jeju','済州'],['언어','eoneo','言語'],
['말','mal','言葉'],['글자','geulja','文字'],['음악','eumak','音楽'],
['영화','yeonghwa','映画'],['노래','norae','歌'],['여행','yeohaeng','旅行'],
['돈','don','お金'],['새로운','saeroun','新しい'],['오래된','oraedoen','古い・長年続く（老舗の）'],
['좋은','joeun','良い'],['나쁜','nappeun','悪い'],['빠른','ppareun','速い・早い'],
['느린','neurin','遅い'],['쉬운','swiun','易しい'],['어려운','eoryeoun','難しい'],
['재미있는','jaemiinneun','面白い'],['예쁜','yeppeun','きれいな・可愛い'],['깨끗한','kkaekkeuthan','きれいな・清潔な'],
['조용한','joyonghan','静かな'],['시끄러운','sikkeureoun','うるさい'],['바쁜','bappeun','忙しい'],
['피곤한','pigonhan','疲れた'],['아픈','apeun','痛い・病気の'],['배고픈','baegopeun','お腹が空いた'],
['목마른','mokmareun','喉が渇いた'],['가다','gada','行く'],['오다','oda','来る'],
['먹다','meokda','食べる'],['마시다','masida','飲む'],['보다','boda','見る'],
['듣다','deutda','聞く'],['말하다','malhada','話す'],['읽다','ikda','読む'],
['쓰다','sseuda','書く・使う・苦い・かぶる／かける'],['사다','sada','買う'],['팔다','palda','売る'],
['만나다','mannada','会う'],['기다리다','gidarida','待つ'],['앉다','anda','座る'],
['서다','seoda','立つ・止まる'],['걷다','geotda','歩く'],['뛰다','ttwida','走る・跳ぶ'],
['자다','jada','寝る'],['일어나다','ireonada','起きる'],['일하다','ilhada','働く'],
['공부하다','gongbuhada','勉強する'],['운동하다','undonghada','運動する'],['사랑하다','saranghada','愛する'],
['좋아하다','joahada','好きだ'],['싫어하다','sireohada','嫌いだ'],['알다','alda','知っている'],
['모르다','moreuda','知らない'],['있다','itda','ある・いる'],['없다','eopda','ない・いない'],
['하다','hada','する'],['되다','doeda','なる・できる・よい']
];
[DICT_BASICS,DICT_FOOD,DICT_TRANS,DICT_SHOP,DICT_HOTEL,DICT_SIGNS,DICT_EMERG,DICT_EXPANSION].forEach(function(list){
  list.forEach(function(e){ if(!DICT[e[0]]) DICT[e[0]]={ro:e[1], imi:e[2], parts:null, note:null}; });
});
function cleanToken(t){ return String(t||'').replace(/^[.,!?。？！·:;()"“”'']+|[.,!?。？！·:;()"“”'']+$/g,''); }
function romanizeWord(word){
  var out='';
  Array.from(word).forEach(function(ch){
    var d=decomposeChar(ch);
    if(!d){ return; }
    var ro=(d.cho===11 ? '' : CHO[d.cho][1].split(' ')[0]) + JUNG[d.jung][1] + (d.jong>0 ? JONG[d.jong][1] : '');
    if(d.cho===11) ro=JUNG[d.jung][1] + (d.jong>0 ? JONG[d.jong][1] : '');
    out+=ro;
  });
  return out;
}
/* Trailing particles stripped to reach the dictionary stem (longest first).
   A hit is only returned when the remaining stem itself is in DICT, and
   stripping is repeated so stacked particles (에서는 等) also resolve. */
/* Particles are shown as their own items: reading + role in Japanese.
   Sentence translation is not the goal; word-by-word and particle-by-particle
   reading + meaning is (2026-12-24). */
var PARTICLE_INFO={
 '에서는':['eseoneun','助詞：〜では（場所・場面＋主題）'],
 '에게서':['egeseo','助詞：〜から（人）'],
 '한테서':['hanteseo','助詞：〜から（人・くだけた言い方）'],
 '에서':['eseo','助詞：〜で／〜から（場所・起点）'],
 '에게':['ege','助詞：〜に（人）'],
 '한테':['hante','助詞：〜に（人・くだけた言い方）'],
 '으로':['euro','助詞：〜へ／〜で（方向・手段）'],
 '부터':['buteo','助詞：〜から（起点）'],
 '까지':['kkaji','助詞：〜まで'],
 '이랑':['irang','助詞：〜と（くだけた言い方）'],
 '이나':['ina','助詞：〜や／〜でも'],
 '은':['eun','助詞：〜は（主題）'],
 '는':['neun','助詞：〜は（主題）'],
 '이':['i','助詞：〜が（主語）'],
 '가':['ga','助詞：〜が（主語）'],
 '을':['eul','助詞：〜を（目的語）'],
 '를':['reul','助詞：〜を（目的語）'],
 '에':['e','助詞：〜に／〜へ（場所・時間）'],
 '로':['ro','助詞：〜へ／〜で（方向・手段）'],
 '와':['wa','助詞：〜と'],
 '과':['gwa','助詞：〜と'],
 '도':['do','助詞：〜も'],
 '만':['man','助詞：〜だけ'],
 '의':['ui','助詞：〜の'],
 '랑':['rang','助詞：〜と（くだけた言い方）'],
 '나':['na','助詞：〜や／〜でも']
};
var PARTICLES=Object.keys(PARTICLE_INFO);
function particleParts(list){
  return (list||[]).map(function(p){ return [p, PARTICLE_INFO[p][0], PARTICLE_INFO[p][1]]; });
}
function stripParticleLookup(t){
  var cur=t, found=[];
  for(var iter=0; iter<3; iter++){
    var stripped=false;
    for(var i=0;i<PARTICLES.length;i++){
      var p=PARTICLES[i];
      if(cur.length>p.length && cur.slice(cur.length-p.length)===p){
        var stem=cur.slice(0, cur.length-p.length);
        found.unshift(p);
        if(DICT[stem]) return {key:stem, entry:DICT[stem], via:'particle', particles:found};
        cur=stem; stripped=true; break;
      }
    }
    if(!stripped) return null;
  }
  return null;
}
function lookupWord(token){
  var t=cleanToken(token);
  if(!t) return null;
  if(PARTICLE_INFO[t] && !DICT[t]) return {key:t, entry:{ro:PARTICLE_INFO[t][0], imi:PARTICLE_INFO[t][1], parts:null, note:null}, via:'particle-only', particles:[]};
  if(DICT[t]) return {key:t, entry:DICT[t], via:'exact', particles:[]};
  var sp=stripParticleLookup(t);
  if(sp) return sp;
  /* longest known word contained at the start of the token (e.g. followed by a particle/ending) */
  var best=null;
  Object.keys(DICT).forEach(function(k){ if(t.indexOf(k)===0 && t.length>k.length && (!best || k.length>best.length)) best=k; });
  if(best){
    var rest=t.slice(best.length);
    var restParts=PARTICLE_INFO[rest] ? [rest] : [];
    return {key:best, entry:DICT[best], via:'prefix', particles:restParts, rest:restParts.length?'':rest};
  }
  return null;
}
function overallBox(label, text, note, small){
  var box=el('div','overall-box');
  box.appendChild(el('div','ob-label',label));
  var t=el('div','ob-text',text);
  if(small) t.style.fontSize='15px';
  box.appendChild(t);
  box.appendChild(el('div','ob-note',note));
  return box;
}
function analyze(){
  var text=labInput.value.trim();
  labResult.textContent=''; phraseHit.textContent='';
  if(!text){ return; }
  var key=text.replace(/\s+/g,' ').replace(/[?？!！.。]/g,'');
  var hitKey = PHRASES[key] ? key : (PHRASES[text] ? text : null);
  if(hitKey){
    var hit=el('div','phrase-hit');
    hit.appendChild(el('span','pr',PHRASES[hitKey][0]));
    hit.appendChild(document.createTextNode(' — '+PHRASES[hitKey][1]+' '));
    var phBtn=el('button','speak-btn','音を聞く'); phBtn.id='phSpeak'; phBtn.style.marginLeft='8px';
    phBtn.addEventListener('click',function(){ speak(hitKey); });
    hit.appendChild(phBtn);
    phraseHit.appendChild(hit);
  }
  var words=text.split(/\s+/).filter(Boolean);
  /* ---- Overall meaning ---- */
  if(hitKey){
    labResult.appendChild(overallBox('全体の意味 — 既知のフレーズと一致', PHRASES[hitKey][1],
      'この文はアプリ内の既知フレーズと一致したため、その訳を表示しています。'));
  } else {
    var known=[], unknownCount=0;
    words.forEach(function(wd){
      var lk=lookupWord(wd);
      if(lk) known.push({token:wd, imi:lk.entry.imi + (lk.particles&&lk.particles.length ? ' ＋ '+particleParts(lk.particles).map(function(p){return p[0]+'＝'+p[2];}).join(' ＋ ') : '')});
      else unknownCount++;
    });
    if(known.length && words.length>1){
      labResult.appendChild(overallBox('全体の意味 — 分かった単語からの推定（断定ではありません）',
        known.map(function(k){ return k.token+'＝'+k.imi; }).join(' ／ '),
        '文全体の登録訳はないため、辞書で分かった単語の意味をつないで全体像を示しています。語順や助詞によって実際の意味は変わります'
        + (unknownCount? '。辞書にない単語が '+unknownCount+' 語あり、その部分は推定に含めていません。' : '。')));
    } else if(known.length===1 && words.length===1){
      labResult.appendChild(overallBox('全体の意味', known[0].imi,
        '単語1語の入力のため、その単語の意味が全体の意味です。'));
    } else if(!known.length){
      labResult.appendChild(overallBox('全体の意味', 'アプリ内の辞書で意味が分かる単語がありませんでした',
        '意味は推測で作っていません。下の各単語カードでは、読みと分解だけを表示しています。', true));
    }
  }
  /* ---- Per-word cards: decomposition + reading + meaning ---- */
  words.forEach(function(word){
    var lk=lookupWord(word);
    var ro = lk ? lk.entry.ro : romanizeWord(word);
    var card=el('div','word-card');
    var top=el('div','wc-top');
    top.appendChild(krSpan('wc-kr kr', word));
    top.appendChild(el('span','wc-ro', ro));
    var sBtn=el('button','speak-btn','音を聞く');
    sBtn.addEventListener('click', function(){ speak(word); });
    top.appendChild(sBtn);
    card.appendChild(top);
    if(lk){
      var imiEl=el('div','wc-imi');
      imiEl.appendChild(document.createTextNode('意味：'));
      imiEl.appendChild(el('b',null,lk.entry.imi));
      if(lk.via==='prefix' || lk.via==='particle'){
        var via=el('span',null,' （「'+lk.key+'」として判定）');
        via.style.fontSize='12.5px'; via.style.color='var(--ink2)';
        imiEl.appendChild(via);
      }
      card.appendChild(imiEl);
      if(lk.particles && lk.particles.length){
        card.appendChild(el('div','dc-sec-label','単語＋助詞の分解 — 読み方と和訳'));
        card.appendChild(sylPartsEl([[lk.key, lk.entry.ro, lk.entry.imi]].concat(particleParts(lk.particles))));
      } else if(lk.via==='particle-only'){
        card.appendChild(el('div','dc-sec-label','助詞 — 読み方と役割'));
        card.appendChild(sylPartsEl([[lk.key, lk.entry.ro, lk.entry.imi]]));
      }
      if(lk.entry.parts){
        card.appendChild(el('div','dc-sec-label','ことばの部品 — 意味のまとまり'));
        card.appendChild(sylPartsEl(lk.entry.parts));
      }
      if(lk.entry.note){
        var n=el('p','dc-note');
        n.appendChild(el('b',null,'旅メモ：'));
        n.appendChild(document.createTextNode(lk.entry.note));
        card.appendChild(n);
      }
    } else {
      var unk=el('div','wc-imi unknown');
      unk.appendChild(el('b',null,'辞書にない単語'));
      unk.appendChild(document.createTextNode(' — アプリ内の看板・単語帳辞書に登録がないため、意味は表示していません（推測で意味は作っていません）。読みと分解は下のとおりです。'));
      card.appendChild(unk);
    }
    card.appendChild(el('div','dc-sec-label','文字の分解 — 初声・中声・終声（パッチム）'));
    var cards=Array.from(word).map(syllableCard).filter(Boolean);
    if(cards.length){
      var block=el('div','sylblock');
      cards.forEach(function(c){ block.appendChild(c); });
      card.appendChild(block);
    } else {
      var row=el('div','charrow');
      Array.from(word).forEach(function(ch){ row.appendChild(jamoChipsForChar(ch)); });
      card.appendChild(row);
    }
    Array.from(word).forEach(function(ch){
      var d=decomposeChar(ch);
      if(!d) return;
      var desc = '初声 '+CHO[d.cho][0]+'（'+CHO[d.cho][1]+'）・中声 '+JUNG[d.jung][0]+'（'+JUNG[d.jung][1]+'）'
        + (d.jong>0 ? '・終声 '+JONG[d.jong][0]+'（'+JONG[d.jong][1]+' — '+JONG[d.jong][2]+'）' : '・終声なし');
      var detail=el('p','dc-note');
      detail.style.borderTop='none'; detail.style.paddingTop='4px'; detail.style.marginTop='6px';
      var b=el('b','kr',ch); b.setAttribute('lang','ko');
      detail.appendChild(b);
      detail.appendChild(document.createTextNode('：'+desc+' — '+CHO[d.cho][2]));
      card.appendChild(detail);
    });
    labResult.appendChild(card);
  });
  labResult.appendChild(el('p','dc-note','読み方の第一歩：初声の子音＋中声の母音で音節の核を作り、終声（パッチム）があれば最後に代表音を添えます。パッチムの次に母音が来ると音がつながる（連音）ので、実際の発音は少し変わることがあります。'));
  var book=el('p','dc-note');
  book.style.marginTop='10px';
  book.appendChild(document.createTextNode('広告（アフィリエイト）を含みます。この分解の仕組みは本『'));
  var a=el('a',null,'アルファベットで読むハングル');
  a.href='https://www.amazon.co.jp/dp/B0HSKHJCMD?tag=newplain01-22';
  a.target='_blank'; a.rel='sponsored noopener';
  book.appendChild(a);
  book.appendChild(document.createTextNode('』で体系化されています。'));
  labResult.appendChild(book);
}
document.getElementById('analyzeBtn').addEventListener('click', analyze);
analyze();

/* ---------- Camera + Photo ---------- */
var camStream=null, camObjectUrl=null;
var camVideo=document.getElementById('camVideo'),
    camCanvas=document.getElementById('camCanvas'),
    photoImg=document.getElementById('photoImg'),
    phEmpty=document.getElementById('phEmpty'),
    photoFrame=document.getElementById('photoFrame'),
    camStartBtn=document.getElementById('camStartBtn'),
    camStopBtn=document.getElementById('camStopBtn'),
    camControls=document.getElementById('camControls'),
    camCaptureBtn=document.getElementById('camCaptureBtn'),
    camRetakeBtn=document.getElementById('camRetakeBtn'),
    camStatus=document.getElementById('camStatus'),
    camLive=document.getElementById('camLive'),
    camHint=document.getElementById('camHint');

function setCamStatus(msg, isError){
  camStatus.textContent=msg||'';
  camStatus.className='cam-status dock-status'+(isError?' error':'');
}
function showEmpty(){
  phEmpty.style.display='block';
  camVideo.hidden=true; photoImg.hidden=true; camLive.hidden=true;
  var cb=document.getElementById('cropBox'), ct=document.getElementById('cropTools'), zr=document.getElementById('zoomRow');
  if(cb) cb.hidden=true; if(ct) ct.hidden=true; if(zr) zr.hidden=true;
  var ob=document.getElementById('ocrBtn'); if(ob) ob.hidden=true;
}
function showCapturedImage(url){
  if(camObjectUrl && camObjectUrl!==url){ try{ URL.revokeObjectURL(camObjectUrl); }catch(e){} }
  camObjectUrl=url;
  photoImg.src=url; photoImg.hidden=false;
  camVideo.hidden=true; phEmpty.style.display='none'; camLive.hidden=true;
  var zr=document.getElementById('zoomRow'); if(zr) zr.hidden=true;
  /* 「文字を読み取る」は写真が表示されたこのタイミングで初めて出す */
  var ob=document.getElementById('ocrBtn'); if(ob) ob.hidden=false;
  if(typeof onPhotoShown==='function') onPhotoShown();
}
function stopCamera(silent){
  if(camStream){ camStream.getTracks().forEach(function(t){ t.stop(); }); camStream=null; }
  try{ camVideo.srcObject=null; }catch(e){}
  camVideo.hidden=true; camLive.hidden=true;
  camStopBtn.hidden=true; camStartBtn.hidden=false;
  /* ストリームが無いのに撮影ボタンやズームが残ると押せないボタンになるので必ず畳む */
  camCaptureBtn.hidden=true;
  var zr=document.getElementById('zoomRow'); if(zr) zr.hidden=true;
  window.__camZoom=1; window.__nativeZoomApplied=false; camVideo.style.transform='';
  if(!silent && photoImg.hidden){ showEmpty(); }
  if(!silent) setCamStatus('');
}
async function startCamera(){
  setCamStatus('');
  if(!window.isSecureContext){
    setCamStatus('カメラは安全な接続（https）でのみ起動できます。https のページで開き直すか、「写真を選ぶ」を使ってください。', true);
    return;
  }
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    setCamStatus('このブラウザではカメラ起動に対応していません。LINEやSNSのアプリ内ブラウザでは使えないことがあるので、SafariやChromeで開き直すか、「写真を選ぶ」からお試しください。', true);
    return;
  }
  photoImg.hidden=true; phEmpty.style.display='none';
  /* ライブ映像に戻る間は、前の写真用の枠・OCRボタン・結果を畳む */
  var cb0=document.getElementById('cropBox'), ct0=document.getElementById('cropTools');
  if(cb0) cb0.hidden=true; if(ct0) ct0.hidden=true;
  var ob0=document.getElementById('ocrBtn'); if(ob0) ob0.hidden=true;
  var or0=document.getElementById('ocrResult'); if(or0) or0.hidden=true;
  var op0=document.getElementById('ocrProgressWrap'); if(op0) op0.hidden=true;
  camRetakeBtn.textContent='撮り直す';
  camCaptureBtn.hidden=true; camRetakeBtn.hidden=true;
  setCamStatus('カメラを起動しています…');
  try{
    try{
      camStream=await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ ideal:'environment' } }, audio:false });
    }catch(firstErr){
      camStream=await navigator.mediaDevices.getUserMedia({ video:true, audio:false });
    }
    camVideo.srcObject=camStream;
    camVideo.hidden=false; camLive.hidden=false;
    camStartBtn.hidden=true; camStopBtn.hidden=false; camCaptureBtn.hidden=false;
    if(typeof setupZoom==='function') setupZoom();
    setCamStatus('看板に合わせて「撮影する」を押してください。遠い文字はズームで寄れます。');
    try{ await camVideo.play(); }catch(e){}
    camVideo.scrollIntoView({behavior:'smooth', block:'center'});
  }catch(err){
    camVideo.hidden=true; camLive.hidden=true; camCaptureBtn.hidden=true;
    camStartBtn.hidden=false; camStopBtn.hidden=true;
    if(photoImg.src){ photoImg.hidden=false; if(typeof onPhotoShown==='function') onPhotoShown(); var obF=document.getElementById('ocrBtn'); if(obF) obF.hidden=false; } else { showEmpty(); }
    if(err && (err.name==='NotAllowedError' || err.name==='PermissionDeniedError' || err.name==='SecurityError')){
      setCamStatus('カメラの許可が得られませんでした。iPhoneは「設定＞Safari＞カメラ」、Androidはアドレスバーの鍵マーク＞権限＞カメラで許可してから、ページを再読み込みしてください。許可しない場合は「写真を選ぶ」でも同じ読み取りができます。', true);
    }else if(err && (err.name==='NotFoundError' || err.name==='OverconstrainedError')){
      setCamStatus('使えるカメラが見つかりませんでした。別のアプリがカメラを使っていないか確認するか、「写真を選ぶ」からお試しください。', true);
    }else if(err && err.name==='NotReadableError'){
      setCamStatus('カメラを他のアプリが使用中かもしれません。他のカメラアプリやビデオ通話を閉じてから、もう一度お試しください。「写真を選ぶ」でも読み取れます。', true);
    }else if(err && err.name==='AbortError'){
      setCamStatus('カメラの起動が中断されました。もう一度「カメラを起動」を押すか、「写真を選ぶ」を使ってください。', true);
    }else{
      setCamStatus('カメラを起動できませんでした。ページを再読み込みして再試行するか、「写真を選ぶ」からお試しください。', true);
    }
  }
}
function capturePhoto(){
  if(!camStream || camVideo.hidden) return;
  var w=camVideo.videoWidth, h=camVideo.videoHeight;
  if(!w || !h){ setCamStatus('映像の準備ができていません。少し待ってからもう一度押してください。', true); return; }
  var ctx;
  if(!window.__nativeZoomApplied && window.__camZoom && window.__camZoom>1.01){
    /* CSSズーム時は中央を切り出して撮影する（端末ズーム非対応時の代替） */
    var sw=Math.round(w/window.__camZoom), sh=Math.round(h/window.__camZoom);
    var sx=Math.round((w-sw)/2), sy=Math.round((h-sh)/2);
    camCanvas.width=sw; camCanvas.height=sh;
    ctx=camCanvas.getContext('2d');
    ctx.drawImage(camVideo,sx,sy,sw,sh,0,0,sw,sh);
  } else {
    camCanvas.width=w; camCanvas.height=h;
    ctx=camCanvas.getContext('2d');
    ctx.drawImage(camVideo,0,0,w,h);
  }
  photoFrame.classList.remove('capturing'); void photoFrame.offsetWidth; photoFrame.classList.add('capturing');
  camCanvas.toBlob(function(blob){
    if(!blob){ setCamStatus('撮影に失敗しました。もう一度お試しください。', true); return; }
    var url=URL.createObjectURL(blob);
    showCapturedImage(url);
    camCaptureBtn.hidden=true; camRetakeBtn.hidden=false;
    setCamStatus('撮影しました。「文字を読み取る」を押すと、枠の中の文字を読み取ります。');
    if(typeof notifyPhotoReadyForOcr==='function') notifyPhotoReadyForOcr();
    if(camHint) camHint.textContent='撮影できました。次はすぐ上の「文字を読み取る」を押してください。';
  }, 'image/jpeg', 0.92);
}
camStartBtn.addEventListener('click', startCamera);
camStopBtn.addEventListener('click', function(){
  stopCamera(false);
  if(!photoImg.hidden || photoImg.src){ photoImg.hidden=false; phEmpty.style.display='none'; }
  if(photoImg.src){ camCaptureBtn.hidden=true; camRetakeBtn.hidden=false; setCamStatus('カメラを止めました。撮影した写真はそのまま残っています。'); }
});
camCaptureBtn.addEventListener('click', capturePhoto);
camRetakeBtn.addEventListener('click', function(){
  photoImg.hidden=true; phEmpty.style.display='none';
  var cb=document.getElementById('cropBox'), ct=document.getElementById('cropTools');
  if(cb) cb.hidden=true; if(ct) ct.hidden=true;
  /* 撮り直し中は写真が無いので「文字を読み取る」を一旦隠し、OCR表示も畳む */
  var ob=document.getElementById('ocrBtn'); if(ob) ob.hidden=true;
  var orr=document.getElementById('ocrResult'); if(orr) orr.hidden=true;
  var opw=document.getElementById('ocrProgressWrap'); if(opw) opw.hidden=true;
  var os=document.getElementById('ocrStatus'); if(os) os.textContent='';
  if(camStream){
    camVideo.hidden=false; camLive.hidden=false;
    camCaptureBtn.hidden=false; camRetakeBtn.hidden=true;
    var zr=document.getElementById('zoomRow'); if(zr) zr.hidden=false;
    setCamStatus('看板に合わせて「撮影する」を押してください。遠い文字はズームで寄れます。');
  }else{
    startCamera();
  }
});
document.getElementById('photoPickBtn').addEventListener('click', function(){
  document.getElementById('photoInput').click();
});
document.getElementById('photoInput').addEventListener('change', function(ev){
  var f=ev.target.files && ev.target.files[0]; if(!f) return;
  if(f.type && f.type.indexOf('image/')!==0){
    setCamStatus('画像ファイルを選んでください（JPEGやPNGなど）。', true);
    ev.target.value=''; return;
  }
  if(f.size && f.size>30*1024*1024){
    setCamStatus('写真が大きすぎます（30MBまで）。小さいサイズで撮り直すか、別の写真を選んでください。手入力での分解も使えます。', true);
    ev.target.value=''; return;
  }
  stopCamera(true);
  camStartBtn.hidden=false; camStopBtn.hidden=true;
  var url=URL.createObjectURL(f);
  showCapturedImage(url);
  camCaptureBtn.hidden=true; camRetakeBtn.hidden=false;
  camRetakeBtn.textContent='カメラで撮り直す';
  setCamStatus('写真を表示しました。「文字を読み取る」を押すと、枠の中の文字を読み取ります。');
  if(typeof notifyPhotoReadyForOcr==='function') notifyPhotoReadyForOcr();
});
document.addEventListener('visibilitychange', function(){ if(document.hidden){ stopCamera(true); if(photoImg.hidden) showEmpty(); } });
window.addEventListener('pagehide', function(){ if(camStream){ camStream.getTracks().forEach(function(t){ t.stop(); }); } });

/* ---------- Crop frame (OCR target area) + camera zoom ---------- */
var cropBox=document.getElementById('cropBox'), cropTools=document.getElementById('cropTools'),
    cropResetBtn=document.getElementById('cropResetBtn'),
    zoomRow=document.getElementById('zoomRow'), zoomRange=document.getElementById('zoomRange'),
    zoomStatus=document.getElementById('zoomStatus');
var crop={x:0.06,y:0.14,w:0.88,h:0.56};
window.__camZoom=1; window.__nativeZoomApplied=false; var zoomTrack=null, nativeZoomOk=false;
function getImageContentRect(){
  if(!photoImg || photoImg.hidden || !photoImg.naturalWidth) return null;
  var fr=photoFrame.getBoundingClientRect(), ir=photoImg.getBoundingClientRect();
  var scale=Math.min(ir.width/photoImg.naturalWidth, ir.height/photoImg.naturalHeight);
  var dw=photoImg.naturalWidth*scale, dh=photoImg.naturalHeight*scale;
  return {left:(ir.left-fr.left)+(ir.width-dw)/2, top:(ir.top-fr.top)+(ir.height-dh)/2, width:dw, height:dh};
}
function layoutCrop(){
  if(!cropBox || cropBox.hidden) return;
  var r=getImageContentRect(); if(!r) return;
  cropBox.style.left=(r.left+crop.x*r.width)+'px';
  cropBox.style.top=(r.top+crop.y*r.height)+'px';
  cropBox.style.width=(crop.w*r.width)+'px';
  cropBox.style.height=(crop.h*r.height)+'px';
}
function resetCrop(){ crop={x:0.06,y:0.14,w:0.88,h:0.56}; layoutCrop(); }
function onPhotoShown(){
  resetCrop();
  if(cropTools) cropTools.hidden=false;
  if(cropBox) cropBox.hidden=false;
  var place=function(){ layoutCrop(); };
  if(photoImg.complete && photoImg.naturalWidth){ place(); }
  else { photoImg.addEventListener('load', place, {once:true}); }
  setTimeout(place, 120); setTimeout(place, 450);
}
if(cropResetBtn) cropResetBtn.addEventListener('click', function(){ crop={x:0,y:0,w:1,h:1}; layoutCrop(); });
window.addEventListener('resize', function(){ layoutCrop(); });
if(cropBox){
  var dragState=null;
  cropBox.addEventListener('pointerdown', function(ev){
    var r=getImageContentRect(); if(!r) return;
    var handle=ev.target && ev.target.dataset ? ev.target.dataset.h : null;
    dragState={mode:handle||'move', hx:handle, startX:ev.clientX, startY:ev.clientY, crop0:{x:crop.x,y:crop.y,w:crop.w,h:crop.h}, rect:r};
    try{ cropBox.setPointerCapture(ev.pointerId); }catch(e){}
    ev.preventDefault();
  });
  cropBox.addEventListener('pointermove', function(ev){
    if(!dragState) return;
    var dx=(ev.clientX-dragState.startX)/dragState.rect.width;
    var dy=(ev.clientY-dragState.startY)/dragState.rect.height;
    var c0=dragState.crop0, min=0.12;
    if(dragState.mode==='move'){
      crop.x=Math.max(0, Math.min(1-c0.w, c0.x+dx));
      crop.y=Math.max(0, Math.min(1-c0.h, c0.y+dy));
    } else {
      var x1=c0.x, y1=c0.y, x2=c0.x+c0.w, y2=c0.y+c0.h, h=dragState.hx;
      if(h.indexOf('e')!==-1) x2=Math.max(x1+min, Math.min(1, x2+dx));
      if(h.indexOf('w')!==-1) x1=Math.min(x2-min, Math.max(0, x1+dx));
      if(h.indexOf('s')!==-1) y2=Math.max(y1+min, Math.min(1, y2+dy));
      if(h.indexOf('n')!==-1) y1=Math.min(y2-min, Math.max(0, y1+dy));
      crop.x=x1; crop.y=y1; crop.w=x2-x1; crop.h=y2-y1;
    }
    layoutCrop();
  });
  ['pointerup','pointercancel'].forEach(function(t){ cropBox.addEventListener(t, function(){ dragState=null; }); });
}
function setupZoom(){
  window.__camZoom=1; window.__nativeZoomApplied=false; nativeZoomOk=false; zoomTrack=null;
  if(zoomRange){ zoomRange.value='1'; }
  if(zoomStatus) zoomStatus.textContent='1.0倍';
  camVideo.style.transform='';
  if(zoomRow) zoomRow.hidden=false;
  try{
    if(camStream){
      var tracks=camStream.getVideoTracks();
      if(tracks && tracks[0]){
        zoomTrack=tracks[0];
        var caps=(typeof zoomTrack.getCapabilities==='function') ? zoomTrack.getCapabilities() : null;
        if(caps && caps.zoom && typeof caps.zoom.max==='number'){
          nativeZoomOk=true;
          if(zoomRange){ zoomRange.min=String(caps.zoom.min||1); zoomRange.max=String(Math.min(4, caps.zoom.max)); zoomRange.step=String(caps.zoom.step||0.1); }
        }
      }
    }
  }catch(e){}
  if(zoomStatus) zoomStatus.textContent='1.0倍'+(nativeZoomOk?'（端末ズーム）':'');
}
if(zoomRange){
  zoomRange.addEventListener('input', function(){
    var v=parseFloat(zoomRange.value)||1;
    window.__camZoom=v;
    if(zoomStatus) zoomStatus.textContent=v.toFixed(1)+'倍'+(nativeZoomOk?'（端末ズーム）':'');
    if(nativeZoomOk && zoomTrack && typeof zoomTrack.applyConstraints==='function'){
      zoomTrack.applyConstraints({advanced:[{zoom:v}]}).then(function(){ window.__nativeZoomApplied=true; camVideo.style.transform=''; })
      .catch(function(){ window.__nativeZoomApplied=false; camVideo.style.transform='scale('+v+')'; });
    } else {
      window.__nativeZoomApplied=false;
      camVideo.style.transform='scale('+v+')';
    }
  });
}
function getCroppedOcrCanvas(){
  return new Promise(function(resolve){
    if(!photoImg || !photoImg.naturalWidth){ resolve(null); return; }
    var img=new Image();
    img.onload=function(){
      try{
        var sx=Math.round(crop.x*img.naturalWidth), sy=Math.round(crop.y*img.naturalHeight);
        var sw=Math.max(8, Math.round(crop.w*img.naturalWidth)), sh=Math.max(8, Math.round(crop.h*img.naturalHeight));
        /* Cap the OCR image size so low-memory phones do not run out of memory */
        var maxSide=2000, scale=Math.min(1, maxSide/Math.max(sw,sh));
        var c=document.createElement('canvas');
        c.width=Math.max(8,Math.round(sw*scale)); c.height=Math.max(8,Math.round(sh*scale));
        c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        resolve(c);
      }catch(e){ resolve(null); }
    };
    img.onerror=function(){ resolve(null); };
    img.src=photoImg.src;
  });
}

/* ---------- OCR with Tesseract.js (kor) ---------- */
var ocrBtn=document.getElementById('ocrBtn'),
    ocrStatus=document.getElementById('ocrStatus'),
    ocrProgressWrap=document.getElementById('ocrProgressWrap'),
    ocrProgressBar=document.getElementById('ocrProgressBar'),
    ocrProgressText=document.getElementById('ocrProgressText'),
    ocrResult=document.getElementById('ocrResult');
var ocrBusy=false, ocrWorker=null, ocrWorkerReady=false;
function setOcrStatus(msg, isError){
  if(!ocrStatus) return;
  ocrStatus.textContent=msg||'';
  ocrStatus.className='cam-status dock-status'+(isError?' error':'');
}
function setOcrProgress(pct, label){
  var p=Math.max(0, Math.min(100, Math.round(pct||0)));
  if(ocrProgressBar) ocrProgressBar.style.width=p+'%';
  if(ocrProgressWrap){
    var bar=ocrProgressWrap.querySelector('.ocr-progress-bar');
    if(bar) bar.setAttribute('aria-valuenow', String(p));
  }
  if(ocrProgressText) ocrProgressText.textContent=(label?label+' — ':'')+p+'%';
}
function notifyPhotoReadyForOcr(){
  if(ocrBusy) return;
  if(ocrBtn) ocrBtn.hidden=false;
  setOcrStatus('写真の準備ができました。「文字を読み取る」を押してください。');
  if(ocrResult) ocrResult.hidden=true;
  if(ocrProgressWrap) ocrProgressWrap.hidden=true;
}
function extractHangul(text){
  if(!text) return '';
  var syllablesOnly=String(text).replace(/[^\uAC00-\uD7A3\s]/g,' ').replace(/\s+/g,' ').trim();
  if(syllablesOnly) return syllablesOnly;
  var cleaned=String(text).replace(/[^\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F\s]/g,' ').replace(/\s+/g,' ').trim();
  return cleaned;
}
function ocrStatusJa(status){
  if(!status) return '処理中';
  if(status.indexOf('loading tesseract core')!==-1) return 'OCRエンジンを読み込み中';
  if(status.indexOf('initializing tesseract')!==-1) return 'OCRエンジンを初期化中';
  if(status.indexOf('loading language traineddata')!==-1) return '韓国語データ（kor）を読み込み中（初回は時間がかかります）';
  if(status.indexOf('initializing api')!==-1) return 'OCRの準備中';
  if(status.indexOf('recognizing text')!==-1) return '文字を読み取り中';
  return status;
}
function setOcrMessage(parts){
  /* parts: array of {b:'bold'} / {t:'text'} / {br:true} / {handInput:true} */
  if(!ocrResult) return;
  ocrResult.hidden=false;
  ocrResult.textContent='';
  parts.forEach(function(part){
    if(part.br) ocrResult.appendChild(document.createElement('br'));
    else if(part.b) ocrResult.appendChild(el('b',null,part.b));
    else if(part.t) ocrResult.appendChild(document.createTextNode(part.t));
    else if(part.handInput){
      var btn=el('button','speak-btn','手入力で分解する');
      btn.style.marginTop='8px';
      btn.addEventListener('click',function(){
        labInput.scrollIntoView({behavior:'smooth', block:'center'});
        try{ labInput.focus({preventScroll:true}); }catch(e){ labInput.focus(); }
      });
      ocrResult.appendChild(document.createElement('br'));
      ocrResult.appendChild(btn);
    }
  });
}
async function runOcr(){
  if(ocrBusy) return;
  var src=(photoImg && photoImg.src && !photoImg.hidden) ? photoImg.src : null;
  if(!src){
    setOcrStatus('まず写真を用意してください。', true);
    setOcrMessage([{b:'写真がまだありません'},{br:true},
      {t:'上の「カメラを起動 → 撮影する」か「写真を選ぶ」で写真を用意してから、「文字を読み取る」を押してください。'},{br:true},
      {t:'写真がなくても、下の看板をタップする方法や、手入力での分解はそのまま使えます。'},{handInput:true}]);
    return;
  }
  if(typeof Tesseract==='undefined'){
    setOcrStatus('OCRライブラリを読み込めませんでした。', true);
    setOcrMessage([{b:'OCRライブラリ（Tesseract.js）を読み込めませんでした'},{br:true},
      {t:'通信環境を確認して、ページを再読み込みしてからもう一度お試しください。下の入力欄への手入力でも同じ分解ができます。'},{handInput:true}]);
    return;
  }
  ocrBusy=true;
  if(ocrBtn){ ocrBtn.disabled=true; ocrBtn.textContent='読み取り中…'; }
  if(ocrResult) ocrResult.hidden=true;
  if(ocrProgressWrap) ocrProgressWrap.hidden=false;
  setOcrProgress(0,'準備中');
  setOcrStatus(ocrWorkerReady
    ? '読み取り範囲の枠の中だけを読み取ります。'
    : '読み取り範囲の枠の中だけを読み取ります。初回は韓国語データ（約7MB）のダウンロードで時間がかかります。2回目以降は端末内のキャッシュを使います。');
  try{
    var ocrSource=src;
    if(typeof getCroppedOcrCanvas==='function'){
      var croppedCanvas=await getCroppedOcrCanvas();
      if(croppedCanvas) ocrSource=croppedCanvas;
    }
    var resultText='';
    if(typeof Tesseract.createWorker==='function'){
      if(!ocrWorker){
        var ocrLogger=function(m){
          if(m && typeof m.progress==='number'){
            var pct=m.progress*100;
            var label=ocrStatusJa(m.status||'');
            setOcrProgress(pct, label);
            setOcrStatus(label+'… '+Math.round(pct)+'%');
          } else if(m && m.status){
            setOcrStatus(ocrStatusJa(m.status)+'…');
          }
        };
        /* Pinned versions (SRI covers the main script tag; worker/core/language
           data are loaded by the library, so their URLs are pinned instead) */
        var workerOpts={
          workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
          corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
          langPath:'https://tessdata.projectnaptha.com/4.0.0',
          logger:ocrLogger
        };
        try{
          ocrWorker=await Tesseract.createWorker('kor', 1, workerOpts);
        }catch(firstErr){
          /* A corrupted cached language file can break startup: retry once
             without reading the cache before giving up */
          setOcrStatus('韓国語データを読み直しています…');
          workerOpts.cacheMethod='none';
          ocrWorker=await Tesseract.createWorker('kor', 1, workerOpts);
        }
        ocrWorkerReady=true;
      } else {
        setOcrProgress(25,'文字を読み取り中');
        setOcrStatus('文字を読み取り中…');
      }
      var res=await ocrWorker.recognize(ocrSource);
      resultText=(res && res.data && res.data.text) ? res.data.text : '';
      setOcrProgress(100,'完了');
    } else if(typeof Tesseract.recognize==='function'){
      var res2=await Tesseract.recognize(ocrSource, 'kor', {
        workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
        corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
        langPath:'https://tessdata.projectnaptha.com/4.0.0',
        logger:function(m){
          if(m && typeof m.progress==='number'){
            var pct2=m.progress*100;
            var label2=ocrStatusJa(m.status||'');
            setOcrProgress(pct2, label2);
            setOcrStatus(label2+'… '+Math.round(pct2)+'%');
          }
        }
      });
      resultText=(res2 && res2.data && res2.data.text) ? res2.data.text : '';
      setOcrProgress(100,'完了');
    } else {
      throw new Error('Tesseract API not available');
    }
    var hangul=extractHangul(resultText);
    if(!hangul || hangul.replace(/\s/g,'').length===0){
      setOcrStatus('ハングルが検出できませんでした。', true);
      setOcrProgress(100,'完了（ハングルなし）');
      setOcrMessage([{b:'枠の中からハングルが検出できませんでした'},{br:true},
        {t:'読み取り範囲の枠が読みたい文字にかかっているか確認してください。写真が暗い・文字が小さい・斜め・装飾が強いと、Tesseractでは読み取れないことがあります。枠を文字にぴったり合わせる、明るい場所で文字が大きくまっすぐ写るように撮り直す、ズームで寄る、などで改善することがあります。'},{br:true},
        {b:'手入力でも分解できます：'},{t:'下の入力欄にハングルを打ち込んで「分解する」を押すか、下の「看板と単語帳の早見表」から選んでタップしてください。'},{handInput:true}]);
    } else {
      labInput.value=hangul;
      analyze();
      setOcrStatus('読み取りました。下の分解結果を確認してください。');
      setOcrProgress(100,'完了');
      if(ocrResult){
        ocrResult.hidden=false;
        ocrResult.textContent='';
        var head=el('div',null,'読み取ったハングル（枠の中だけ）— 分解ラボへ自動入力済み');
        head.style.fontSize='12px'; head.style.fontWeight='900'; head.style.letterSpacing='.07em'; head.style.color='var(--ink2)';
        ocrResult.appendChild(head);
        var krEl=el('div','kr',hangul); krEl.setAttribute('lang','ko');
        ocrResult.appendChild(krEl);
        var noteEl=el('div',null,'そのまま下で、単語ごとの分解・読み・意味と全体の意味を表示しました。読み間違いがあれば、入力欄で直して「分解する」を押し直してください。写真は外部に送らず、この端末の中で処理しました。');
        noteEl.style.fontSize='13px'; noteEl.style.color='var(--ink2)'; noteEl.style.marginTop='6px';
        ocrResult.appendChild(noteEl);
      }
      setTimeout(function(){ try{ document.getElementById('labResult').scrollIntoView({behavior:'smooth', block:'nearest'}); }catch(e){} }, 350);
    }
  }catch(err){
    try{ console.error(err); }catch(e){}
    setOcrStatus('読み取りに失敗しました。', true);
    setOcrMessage([{b:'読み取りに失敗しました'},{br:true},
      {t:'通信環境（初回の韓国語データ取得時）、写真の状態、または端末のメモリ不足で失敗することがあります。読み取り範囲の枠を文字だけに小さく絞る、他のタブやアプリを閉じる、撮り直す、のいずれかで改善することがあります。'},{br:true},
      {b:'手入力でも分解できます：'},{t:'下の入力欄にハングルを打ち込んで「分解する」を押してください。OCRが使えない端末でも、分解・読み・意味はそのまま使えます。'},{handInput:true}]);
    /* 次回はワーカーを作り直せるようにリセット */
    if(ocrWorker && !ocrWorkerReady){
      try{ await ocrWorker.terminate(); }catch(e){}
      ocrWorker=null;
    }
  } finally {
    ocrBusy=false;
    if(ocrBtn){ ocrBtn.disabled=false; ocrBtn.textContent='文字を読み取る'; }
  }
}
if(ocrBtn) ocrBtn.addEventListener('click', runOcr);

/* ================= Wordbook ================= */
var wbGrid=document.getElementById('wbGrid');
WORDS.forEach(function(w){
  var b=document.createElement('button');
  b.className='wb';
  b.appendChild(krSpan('w-kr', w.kr));
  b.appendChild(el('span','w-ro',w.ro));
  b.appendChild(el('span','w-imi',w.imi));
  b.addEventListener('click',function(){
    showWord(w.id, false);
    document.getElementById('lens').scrollIntoView({behavior:'smooth'});
    setTimeout(function(){ decompEl.scrollIntoView({behavior:'smooth', block:'nearest'}); }, 350);
  });
  wbGrid.appendChild(b);
});

/* ===== Demo animation: simulated flow (aim -> shoot -> crop -> decompose -> meaning), looping ===== */
(function(){
  var view = document.getElementById('demoView');
  if(!view) return;
  var syls = Array.prototype.slice.call(document.querySelectorAll('#demoDecomp .demo-syl'));
  var meaning = document.getElementById('demoMeaning');
  var steps = Array.prototype.slice.call(document.querySelectorAll('#demoSteps li'));
  var timers = [];
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
  function setStep(n){
    steps.forEach(function(li){ li.classList.toggle('active', Number(li.getAttribute('data-step')) === n); });
  }
  function setFinal(){
    view.setAttribute('data-phase','meaning');
    syls.forEach(function(s){ s.classList.add('show'); });
    meaning.classList.add('show');
    setStep(4);
  }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){ setFinal(); return; }
  function cycle(){
    clearTimers();
    view.setAttribute('data-phase','aim');
    view.classList.remove('flash-on');
    syls.forEach(function(s){ s.classList.remove('show'); });
    meaning.classList.remove('show');
    setStep(1);
    later(function(){
      view.setAttribute('data-phase','shoot');
      view.classList.add('flash-on');
    }, 1900);
    later(function(){ view.classList.remove('flash-on'); }, 2150);
    later(function(){ view.setAttribute('data-phase','crop'); setStep(2); }, 2600);
    later(function(){
      view.setAttribute('data-phase','decomp'); setStep(3);
      syls.forEach(function(s, i){ later(function(){ s.classList.add('show'); }, i * 650); });
    }, 3900);
    later(function(){
      view.setAttribute('data-phase','meaning'); setStep(4);
      meaning.classList.add('show');
    }, 3900 + syls.length * 650 + 450);
    later(cycle, 3900 + syls.length * 650 + 3400);
  }
  var running = false;
  function start(){ if(!running){ running = true; cycle(); } }
  function stop(){ running = false; clearTimers(); }
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting) start(); else stop(); });
    }, {threshold: 0.15});
    io.observe(view);
  } else { start(); }
  document.addEventListener('visibilitychange', function(){ if(document.hidden) stop(); });
})();

/* Offline / repeat-visit cache (app shell + OCR engine & language data).
   Registration failure (file://, unsupported browser) must never break the app. */
try{
  if('serviceWorker' in navigator && window.isSecureContext){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('sw.js').catch(function(){});
    });
  }
}catch(e){}
