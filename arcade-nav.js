(()=>{
const id=Number(document.currentScript.dataset.game);
const games=[["/games/holy-nights/","puzzle",["ホーリーナイツ","Holy Nights","圣夜","聖夜","홀리 나이츠","Holy Nights","Holy Nights","Holy Nights","Holy Nights"]],["/games/shinsou/","casual",["深層性癖診断","Hidden Desires","深层性癖测试","深層性癖測試","심층 취향 진단","Deseos secretos","Desejos secretos","Désirs cachés","Geheime Wünsche"]],["/games/ideal-lover/","action",["理想の恋人製造機","Ideal Lover Lab","理想恋人制造机","理想戀人製造機","이상형 제조기","Amor ideal","Amor ideal","Amour idéal","Traumliebe"]],["/games/ghost-selfie/","action",["もう少し寄ってください。","A little closer.","请再靠近一点。","請再靠近一點。","조금만 더 가까이","Un poco más cerca","Mais perto, por favor","Encore un peu plus près","Noch etwas näher"]],["/kawara/","action",["瓦割チキン破壊","Tile Breaker","劈瓦王","劈瓦王","기와 격파","Rompetejas","Quebra-telhas","Casse-tuiles","Ziegelbrecher"]],["/matta/","action",["ちょっと待ったシミュレータ","I Object!","我反对！","我反對！","잠깐만요!","¡Me opongo!","Eu me oponho!","Je m’oppose !","Einspruch!"]],["/suika-ware/","action",["スイカ割られ","Melon Escape","西瓜逃生","西瓜逃生","수박 탈출","Sandía en fuga","Melancia em fuga","Pastèque en fuite","Melone auf der Flucht"]],["/flight382/","action",["お客様の中にお医者様は","Doctor on Board?","有医生吗？","有醫生嗎？","의사 계세요?","¿Hay un médico?","Tem médico a bordo?","Un médecin à bord ?","Ein Arzt an Bord?"]],["/hanabi/","casual",["花火大会で屁をこく","Firework Farts","烟花大会","煙火大會","불꽃놀이","Pedos y cohetes","Fogos e gases","Pets d’artifice","Feuerwerk"]],["/chahan-breaker/","action",["炒飯ブレイカー","Fried Rice Breaker","炒饭弹球","炒飯彈球","볶음밥 브레이커","Arroz al vuelo","Arroz no ar","Riz sauté","Reisbrecher"]],["/ippon/","action",["一本背負いボウリング","Judo Bowling","柔道保龄球","柔道保齡球","유도 볼링","Bolos de judo","Boliche de judô","Bowling judo","Judo-Bowling"]],["/hankaku/","action",["半額シール防衛戦","Half-Price Defense","半价防卫战","半價防衛戰","반값 방어전","A mitad de precio","Pela metade","Demi-tarif","Halber Preis"]],["/elevator/","puzzle",["限界エレベーター","Elevator Crush","极限电梯","極限電梯","한계 엘리베이터","Ascensor al límite","Elevador lotado","Ascenseur bondé","Voller Aufzug"]],["/zaisan/","puzzle",["財産分与","Split the Assets","财产分割","財產分割","재산 분할","Reparto de bienes","Partilha de bens","Partage des biens","Güterteilung"]],["/tower-one-hit/","action",["タワマン一撃崩し","Tower Smash","高楼粉碎","高樓粉碎","타워 격파","Demolición","Demolição","Démolition","Turmsturz"]],["/daikon-downhill/","action",["大根おろしダウンヒル","Daikon Downhill","萝卜速降","蘿蔔速降","무 내리막길","Rábano cuesta abajo","Rabanete na descida","Radis en descente","Rettich-Abfahrt"]],["/salon/","sim",["Salon\"second\"","Salon \"second\"","秒速发廊","秒速髮廊","초고속 미용실","Salón exprés","Salão expresso","Salon express","Blitzsalon"]],["/plug-socket/","puzzle",["コンセント","Plug It In","插座","插座","콘센트","Enchufe","Tomada","Prise","Steckdose"]],["/giriwani/","action",["ギリワニ","Croc Snap","鳄口脱险","鱷口脫險","악어 탈출","Cocodrilo","Crocodilo","Crocodile","Krokodil"]],["/hummingbird/","sim",["ハチドリシミュレータ","Hummingbird","蜂鸟","蜂鳥","벌새","Colibrí","Beija-flor","Colibri","Kolibri"]],["/rouba-no-touge/","action",["老婆の峠","Downhill Granny","奶奶下山","奶奶下山","할머니의 고갯길","Abuela a toda velocidad","Vovó na ladeira","Mamie en roue libre","Omas Talfahrt"]],["/mirror-apple/","sim",["鏡面リンゴ","Mirror Apple","镜面苹果","鏡面蘋果","거울 사과","Manzana espejo","Maçã espelhada","Pomme miroir","Spiegelapfel"]],["/scallop/","sim",["貝柱回収","Scallop Scoop","取贝柱","取貝柱","관자 떼기","Vieiras","Vieiras","Saint-Jacques","Jakobsmuschel"]],["/kabu/","casual",["カブ出荷","Turnip Sort","萝卜出货","蘿蔔出貨","순무 출하","Nabos","Nabos","Tri de navets","Rübensortierung"]],["/kezuribana/","sim",["削り華","Wood Shavings","刨花","刨花","대팻밥","Virutas","Maravalhas","Copeaux","Holzspäne"]],["/tsubazeriai/","action",["鍔迫り合い","Blade Clash","刀剑对决","刀劍對決","검 대결","Duelo de espadas","Duelo de espadas","Duel de sabres","Klingenduell"]],["/ikemen-alpaca/","sim",["イケメンアルパカ","Alpaca Barber","帅气羊驼","帥氣羊駝","멋쟁이 알파카","Alpaca con estilo","Alpaca estilosa","Alpaga chic","Alpaka-Friseur"]],["/kakiyuki/","casual",["かきゆき","Snow Dash","扫雪","掃雪","눈 치우기","Quitanieves","Tira-neve","Déneigement","Schneeräumen"]],["/otoya/","sim",["音屋","Foley Artist","拟音师","擬音師","음향 기사","Efectos sonoros","Sonoplastia","Bruitage","Geräuschemacher"]],["/paint-strip/","sim",["塗装剥がし","Paint Stripper","去车漆","去車漆","도색 제거","Decapado","Remoção de tinta","Décapage","Entlacken"]],["/penguin-curling/","casual",["ペンギンカーリング","Penguin Curling","企鹅冰壶","企鵝冰壺","펭귄 컬링","Curling de pingüinos","Curling de pinguins","Curling manchot","Pinguin-Curling"]],["/suppon/","casual",["すっぽん抜き","Pop It Off","拔吸盘","拔吸盤","흡착판 뽑기","Ventosa","Ventosa","Ventouse","Saugnapf"]],["/teppen-soft/","casual",["てっぺんソフト","Soft Serve Tower","冰淇淋塔","冰淇淋塔","아이스크림 탑","Torre de helado","Torre de sorvete","Tour de glace","Softeis-Turm"]],["/toilet-paper/","casual",["トイレットペーパー巻き取り","Toilet Roll","卷纸挑战","捲紙挑戰","두루마리 휴지","Papel higiénico","Papel higiênico","Papier toilette","Klopapier"]],["/fudepen-shodo/","sim",["筆ペン書道","Brush Calligraphy","毛笔书法","毛筆書法","붓글씨","Caligrafía","Caligrafia","Calligraphie","Kalligrafie"]],["/manga-girl/","action",["漫画少女","Manga Girl","漫画少女","漫畫少女","만화 소녀","Chica de manga","Garota de mangá","Héroïne de manga","Manga-Mädchen"]],["/denki/","puzzle",["電気消した？","Lights Off?","关灯了吗？","關燈了嗎？","불 껐어?","¿Apagaste la luz?","Apagou a luz?","Lumière éteinte ?","Licht aus?"]],["/tofu/","sim",["豆腐細切り","Tofu Slicer","切豆腐","切豆腐","두부 채썰기","Corta tofu","Corte de tofu","Découpe de tofu","Tofu schneiden"]],["/dragonfly/","sim",["トンボシミュレータ","Dragonfly","蜻蜓","蜻蜓","잠자리","Libélula","Libélula","Libellule","Libelle"]],["/taipan/","sim",["台パンの極意","Machine Slam","拍机高手","拍機高手","기계 치기","Golpe maestro","Golpe de mestre","Coup de poing","Faustschlag"]],["/chabudai/","sim",["ちゃぶ台返し","Table Flip","掀桌子","掀桌子","밥상 뒤집기","Vuelca la mesa","Vire a mesa","Table renversée","Tischwurf"]],["/clay-shooting/","action",["クレー射撃","Clay Shooting","飞碟射击","飛碟射擊","클레이 사격","Tiro al plato","Tiro ao prato","Ball-trap","Tontauben"]],["/himana-shigoto/","casual",["暇な仕事","Slow Shift","无聊的工作","無聊的工作","한가한 일","Turno lento","Turno parado","Service calme","Ruhige Schicht"]],["/tsukkomi/","casual",["突っ込みの極意","Perfect Comeback","吐槽高手","吐槽高手","태클의 달인","Réplica perfecta","Resposta perfeita","Répartie","Schlagfertig"]],["/hysteric-eraser/","casual",["ヒステリックイレイザー","Hysteric Eraser","疯狂橡皮擦","瘋狂橡皮擦","분노의 지우개","Goma frenética","Borracha frenética","Gomme en folie","Radierwut"]],["/ore-laser/","action",["俺と滑車とレーザービーム","Laser Defense","激光防御","雷射防禦","레이저 방어","Defensa láser","Defesa a laser","Défense laser","Laserabwehr"]],["/potato.html","sim",["網目ポテトシミュレーター","Waffle Fries","网格薯条","網格薯條","벌집 감자","Patatas rejilla","Batata rendada","Frites gaufrées","Gitterkartoffel"]]];
const labels=[
['ゲーム一覧','ゲーム一覧へ戻る','ほかのゲームで遊ぶ','おすすめ','閉じる'],
['Games','All games','More games','Recommended','Close'],
['游戏列表','返回游戏列表','玩其他游戏','推荐','关闭'],
['遊戲列表','返回遊戲列表','玩其他遊戲','推薦','關閉'],
['게임 목록','목록으로','다른 게임','추천','닫기'],
['Juegos','Ver juegos','Más juegos','Recomendados','Cerrar'],
['Jogos','Todos os jogos','Mais jogos','Sugestões','Fechar'],
['Jeux','Tous les jeux','Autres jeux','À découvrir','Fermer'],
['Spiele','Alle Spiele','Weitere Spiele','Empfohlen','Schließen']];
const host=document.createElement('aside');
host.style.cssText='all:initial;position:fixed!important;left:env(safe-area-inset-left,0px)!important;top:36%!important;z-index:2147483646!important;width:max-content!important;height:auto!important;pointer-events:auto!important;display:block!important';
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box;font:600 13px/1.35 system-ui,sans-serif;color:white;letter-spacing:normal;text-align:left}
nav,dialog{background:#142521f5;border:1px solid #ffffff47;box-shadow:0 2px 12px #0003}
nav{display:flex;align-items:center;border-left:none;border-radius:0 12px 12px 0;overflow:hidden}
a,button{display:flex;align-items:center;min-height:36px;padding:6px 10px;text-decoration:none;border:0;background:none;cursor:pointer;touch-action:manipulation}
button{color:#aef6ce;font-size:19px}nav button{border-left:1px solid #ffffff40}
nav.compact a{display:none}nav.compact button{border:0;padding:5px 7px}
a:hover,button:hover,:focus-visible{background:#34554b}dialog{width:min(330px,91vw);max-height:85dvh;margin:auto;padding:14px;border-radius:18px;overscroll-behavior:contain}
dialog::backdrop{background:#0008}header{display:flex;justify-content:space-between;align-items:center;padding-left:10px}dialog a{border-radius:8px;min-height:44px;border-top:1px solid #ffffff24;justify-content:space-between}dialog a:after{content:'↗';padding-left:8px}dialog a:first-child{background:#acf3c8;color:#11291e}h2{color:#b9d1c8;margin:16px 10px 6px}
</style><nav><a href="/games/#games"></a><button type="button" aria-haspopup="dialog">☰</button></nav><dialog><header>GAME CENTER-O<button type="button">×</button></header><section><a href="/games/#games"></a><h2></h2></section></dialog>`;
const q=s=>root.querySelector(s),dialog=q('dialog'),nav=q('nav');
const picks=games.filter(g=>g!==games[id]).sort((a,b)=>Number(b[1]===games[id][1])-Number(a[1]===games[id][1])).slice(0,3);
const links=picks.map(g=>{const a=document.createElement('a');a.href=g[0];q('section').append(a);return a});
let playing=false,last='',choice='';
function visible(e){if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;if(!e.getClientRects().length)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.opacity!=='0'}
function update(){
 const result=[...document.querySelectorAll('#result,.result,#over,#resultScreen,#resultActions,#retry,#replay,#resultbtns,.result-actions,#shareResult,#resultRank,#resulttitle,#resultText,#resultLabel,#resultScore,.resultlist,.result-actions')].some(visible)||[...document.querySelectorAll('button')].some(e=>/もう一度|もう一回|再挑戦|リトライ|Play again|Try again|Retry/i.test(e.textContent)&&visible(e));
 const home=!result&&[...document.querySelectorAll('#home,#titleScreen,#startScreen,#cover,#intro,#start,#startBtn,#introStart,button#go')].some(visible);
 const lang=(choice||document.documentElement.lang||navigator.language).toLowerCase().replace(/^jp$/,'ja').replace(/^kr$/,'ko').replace(/^cn$/,'zh');
 const n=/^zh.*(tw|hant|hk)|^tw/.test(lang)?3:Math.max(0,['ja','en','zh','zh-hant','ko','es','pt','fr','de'].indexOf(lang.split('-')[0]));
 const mode=result?2:home||!playing?0:1;
 if(last===n+':'+mode)return;
 last=n+':'+mode;
 const l=labels[n];
 nav.classList.toggle('compact',mode===1);
 q('nav a').textContent=l[mode];q('nav button').setAttribute('aria-label',l[3]+' · '+l[1]);
 q('dialog button').setAttribute('aria-label',l[4]);q('section a').textContent=l[1];q('h2').textContent=l[3];
 links.forEach((a,k)=>a.textContent=picks[k][2][n]);
 const controls=[...document.querySelectorAll('button,a,select,input,[role=button]')].filter(visible).map(e=>e.getBoundingClientRect());
 for(const y of [36,46,56,26,66,19,73]){
   host.style.setProperty('top',y+'%','important');
   const r=host.getBoundingClientRect();
   if(!controls.some(b=>b.left<r.right+4&&b.right>r.left&&b.top<r.bottom+4&&b.bottom>r.top-4))break;
 }
}
document.body.append(host);
for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','touchmove','click','keydown','keyup'])host.addEventListener(type,e=>e.stopPropagation());
q('nav button').onclick=()=>{update();dialog.showModal()};
q('dialog button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('change',e=>{if(e.target.matches('select')&&/lang|言語/i.test(e.target.outerHTML.slice(0,120))){choice=e.target.value;update()}},true);
document.addEventListener('click',e=>{if(e.target!==host){playing=true;setTimeout(update,120)}},true);
update();setInterval(()=>{if(!document.hidden)update()},900);
})();