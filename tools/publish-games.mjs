import {readFileSync,writeFileSync} from 'node:fs';
function build(read,write){
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const home=read('games/index.html');
 const games=JSON.parse(home.split('games=[[')[1].split(',images=')[0].replace(/^/,'[['));
 const cards=[],articles=[],urls=['/games/','/about','/privacy','/contact','/game-guide'];
 const ad='ca-pub-5427367819792800';
 for(const [id,,[name,desc]] of games){
   if(!/^[a-z0-9-]+$/.test(id))throw Error(id);
   const url=home.split("id==='"+id+"'?'")[1]?.split("'")[0]||'/'+id+'/';
   const file=url.slice(1)+(url.endsWith('/')?'index.html':'');
   const guide='guides/'+id+'.html';
   let page=read(file),g=read(guide);
   if(!g.includes('href="'+url+'"'))throw Error('Missing play link '+id);
   // Keep game-specific examples and interactive questions.
   g=g.replace(/<h2>練習課題　([^<]*)<\/h2><p>[^<]*<\/p><h3>一回目　基準を作る<\/h3><p>最初は「(.*?)」という方針.*?<\/p><h3>二回目　違いを確かめる<\/h3><p>今度は「(.*?)」に切り替えます。<\/p>/g,'<h2>$1</h2><p>「$2」と「$3」の違いを比べてみましょう。</p>')
    .replace(/<h3>三回目　結果に合わせて選ぶ<\/h3><p>余裕が出てきたら「(.*?)」に挑戦します。まだ難しければ「(.*?)」.*?<\/p>/g,'<p>難しいときは「$2」、慣れたら「$1」を試してください。</p>');
   const p=[...g.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>m[1].replace(/<[^>]+>/g,'').trim());
   let [goal,op,tip]=p;
   if(g.includes('<h2>判定と目標</h2>')){goal+=p[2];tip=p[3]}
   if(id==='kakizome'){op=p[2];tip=p[3]}
   if(id==='gestalt'){goal='同じ言葉の説明が、会話を重ねるうちにどれだけ変わるかを試します。'+p[1];op=p[0];tip='最初の言葉と違う場面でも使える単語を選んで、説明がどちらに変わるか比べましょう。'+p[2]}
   if(id==='nigeru-omikuji'){op=p[2];tip=p[1]}
   if(id==='mochi-yakidoki')op+=p[3];
   if(id==='ironing-day')op+=p[3];
   if(id==='kendama')op+=p[3];
   if(id==='hado-clash')op+=p[3];
   if(id==='uwaki-check')tip='一度目は普段の行動で答え、二度目は迷った質問だけ答えを変えて判定を比べてください。'+p[2];
   if(!goal||!op||!tip||[goal,op,tip].join('').includes('undefined'))throw Error('Guide incomplete: '+id);
   const info='<gco-help lang="ja" hidden data-title="'+esc(name)+'"><h2>遊び方</h2><p>'+goal+'</p><h2>操作</h2><p>'+op+'</p><h2>コツ</h2><p>'+tip+'</p><a href="/guides/'+id+'">詳しい遊び方・攻略</a><a href="/games/">ゲーム一覧</a></gco-help><script src="/game-help.js"></script>';
   const meta='<meta name="description" content="'+esc(name+'。'+desc)+'">';
   page=page.replace(/<meta\b(?=[^>]*\bname=["']?description\b)[^>]*>/ig,'')
    .replace(/<meta\b[^>]*charset=[^>]*>/i,m=>m+meta)
    .replace(/<gco-help [\s\S]*?<\/gco-help><script src="\/game-help.js"><\/script>/,'')
    .replace(/<\/body>(?![\s\S]*<\/body>)|<\/html>\s*$/i,m=>info+m);
   if(!page.includes(info)||!page.includes(meta)||page.split('adsbygoogle.js?client='+ad).length!==2||page.split('adsbygoogle.js?client=').length!==2)throw Error('HTML or ad tag: '+id);
   write(file,page);write(guide,g);
   const link='<a class="guide-link" href="/guides/'+id+'">遊び方・攻略</a>';
   const title='<h3>'+esc(name)+'</h3><p class="desc">'+esc(desc)+'</p>';
   cards.push('<article class="game"><div class="game-body">'+title+link+'<div class="game-bottom"><a class="play" href="'+url+'">プレイ ↗</a></div></div></article>');
   articles.push('<article id="'+id+'"><h2><a href="/guides/'+id+'">'+esc(name)+'</a></h2><p>'+esc(desc)+'</p><div class="links">'+link+'<a class="action" href="'+url+'">プレイする</a></div></article>');
   urls.push(url.replace(/\.html$/,''),'/guides/'+id);
 }
 if(new Set(urls).size!==urls.length)throw Error('Duplicate URLs');
 const count=games.length;
 const index=home.replace(/(<b id="total">)\d+/,(_,m)=>m+count)
  .replace(/(<div id="grid"[^>]*>)[\s\S]*?(?=<\/div><p class="hint">)/,(_,m)=>m+cards.join('\n'));
 if(!index.includes(cards.join('\n')))throw Error('Grid missing');
 write('games/index.html',index);
 const guides=read('game-guide.html').replace(/\d+作品/g,count+'作品').replace(/<div class="guide-list">[\s\S]*?<\/div><\/main>/,()=>'<div class="guide-list">'+articles.join('\n')+'</div></main>');
 if(!guides.includes(articles.join('\n')))throw Error('Guide list missing');
 write('game-guide.html',guides);
 write('contact.html',read('contact.html').replace(/(<select name="game"><option value="">[^<]*<\/option>)[\s\S]*?<\/select>/,(_,m)=>m+games.map(x=>'<option>'+esc(x[2][0])+'</option>').join('')+'</select>'));
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(x=>'  <url><loc>https://game-center-o.pages.dev'+x+'</loc></url>').join('\n')+'\n</urlset>\n');
}
const pending = new Map();
build(path => readFileSync(path,'utf8'),(path,content)=>pending.set(path,content));
for(const [path,content] of pending)if(readFileSync(path,'utf8')!==content)writeFileSync(path,content);
