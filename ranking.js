'use strict';
const ranking=(()=>{
 const get=id=>document.getElementById(id);
 // Set the public HTTPS API URL here when the front end is hosted on GitHub Pages.
 const api=location.protocol==='file:'?'http://127.0.0.1:8770/api/scores':'https://amime-potato-kitchen.takahashi763.chatgpt.site/api/scores';
 let result;
 async function load(){
  const list=get('scores');list.replaceChildren();get('boardNote').textContent='読み込み中…';
  try{
   const response=await fetch(api,{cache:'no-store'});
   if(!response.ok)throw Error();
   const rows=await response.json();
   for(const row of rows){
    const item=document.createElement('li'),score=document.createElement('strong');
    item.append(document.createTextNode(row.name));score.textContent=row.score+' 回';item.append(score);list.append(item);
   }
   get('boardNote').textContent=rows.length?'カット回数 上位100件':'まだ登録がありません。';
  }catch{get('boardNote').textContent='ランキングに接続できません。時間をおいてもう一度お試しください。';}
 }
 get('rank').onclick=()=>{get('board').showModal();load();};
 get('closeBoard').onclick=()=>get('board').close();
 get('registration').onsubmit=async event=>{
  event.preventDefault();
  const name=get('nickname').value.trim(),entry=result;
  if(!name){get('notice').textContent='名前を入力してください。';return;}
  if(!entry||get('send').disabled)return;
  get('send').disabled=true;
  try{
   const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...entry,name})});
   if(!response.ok)throw Error();
   await response.json();
   if(entry===result){get('notice').textContent='登録しました。';get('nickname').disabled=true;}
  }catch{if(entry===result){get('notice').textContent='送信できませんでした。もう一度お試しください。';get('send').disabled=false;}}
 };
 return {finish(score){
  const post=new URL('https://twitter.com/intent/tweet');
  post.searchParams.set('text','網目ポテトシミュレーターで'+score+'回カットしました！');
  post.searchParams.set('url','https://o-ooo763.github.io/');
  get('share').href=post.href;
  result={score,id:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')};
  get('registration').hidden=false;get('send').disabled=false;get('nickname').disabled=false;get('notice').textContent='';
 }};
})();


