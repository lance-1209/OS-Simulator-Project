const $=id=>document.getElementById(id)
document.querySelector('main').innerHTML=`<section class="row"><label>同步模式<select id="mode" onchange="reset()"><option>無鎖</option><option>Mutex</option></select></label><button onclick="reset()">重設</button><button class="primary" onclick="demo()">示範交錯執行</button></section>
<div id="state"></div><section><h2>執行紀錄</h2><p>LOAD 讀入共享值 → ADD 暫存值加一 → STORE 寫回共享值。試著讓 A、B 輪流操作。</p><ol id="log"></ol></section>`
let counter,step,reg,owner,lock
const op=['LOAD','ADD','STORE','完成']
function reset(){
 counter=0;step=[0,0];reg=['—','—'];owner=-1;lock=$('mode').selectedIndex===1
 $('log').innerHTML=''
 render()
}
function render(){
 const done=step.every(x=>x===3)
 $('state').innerHTML=`<section class="${done&&counter===1?'fault':'hit'}"><strong>counter = ${counter}</strong>　${lock?'鎖持有者 '+(['A','B'][owner]||'無'):'未啟用鎖'}
 <div>${done?(counter===1?'Lost Update！兩者都讀到 0，後一次寫入的 1 蓋掉了前一次的 1。':'兩次加一都成功寫回。'):'目標值為 2'}</div></section><div class="grid">`+
 step.map((s,i)=>`<section><small>THREAD ${'AB'[i]}</small><h2>暫存值　${reg[i]}</h2><button class="primary" onclick="advance(${i})" ${s===3?'disabled':''}>${'AB'[i]} · ${op[s]}</button> ${owner===1-i&&s<3?'等待鎖':''}</section>`).join('')+'</div>'
}
function advance(i){
 let msg='Thread '+'AB'[i]+'　',s=step[i]
 if(s===3)return
 if(owner===1-i)msg+='等待鎖，暫停執行'
 else{
  if(lock)owner=i
  if(s===0)reg[i]=counter
  if(s===1)reg[i]++
  if(s===2){counter=reg[i];owner=-1}
  step[i]++
  msg+=op[s]+'　暫存值 '+reg[i]+'　counter = '+counter
 }
 $('log').innerHTML+='<li>'+msg+'</li>'
 $('log').scrollTop=$('log').scrollHeight
 render()
}
function demo(){reset();[0,1,0,1,0,1,1,1].forEach(advance)}
reset()
