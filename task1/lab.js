const $=id=>document.getElementById(id)
document.querySelector('main').innerHTML=`<section>
<div class="row"><button onclick="example(0)">範例 A</button><button onclick="example(1)">範例 B</button></div>
<label class="wide">每組填「到達時間,執行時間」，用空格分隔<input id="jobs"></label>
<div class="row"><label>排程方式<select id="mode"><option>FCFS</option><option>SJF</option><option>RR</option></select></label><label>RR 時間片<input id="q" type="number" value="2"></label><button class="primary" onclick="run()">重新計算</button></div></section><div id="result"></div>`
function example(i){
 $('jobs').value=['0,5 1,3 2,1','2,4 2,2 10,1'][i]
 $('q').value=2
 run()
}
function simulate(mode,jobs,q){
 let time=0, segments=[],ready=[],pending=jobs.map(([start,burst],i)=>({i,start,burst,left:burst})).sort((a,b)=>a.start-b.start)
 let wait=[]
 function admit(){while(pending.length && pending[0].start<=time)ready.push(pending.shift())}
 while(pending.length||ready.length){
  if(!ready.length&&pending[0].start>time){
   segments.push([time,pending[0].start,-1])
   time=pending[0].start
  }
  admit()
  if(mode==='SJF')ready.sort((a,b)=>a.burst-b.burst||a.start-b.start||a.i-b.i)
  const p=ready.shift(),duration=mode==='RR'?Math.min(q,p.left):p.left
  segments.push([time,time+duration,p.i])
  time+=duration
  p.left-=duration
  admit()
  if(p.left)ready.push(p)
  else wait[p.i]=time-p.start-p.burst
 }
 return {segments,wait,avg:(wait.reduce((a,b)=>a+b)/jobs.length).toFixed(2)}
}
function run(){
 const raw=$('jobs').value.trim().split(/\s+/),q=Number($('q').value)
 if(raw.length>12||raw.some(s=>!/^\d{1,3},\d{1,2}$/.test(s)||+s.split(',')[1]<1)||!Number.isInteger(q)||q<1||q>99){
 $('result').textContent='請填 1–12 組，例 0,5 1,3。到達時間 0–999，執行時間與時間片 1–99，皆為整數。';return}
 const jobs=raw.map(s=>s.split(',').map(Number)),mode=$('mode').value
 let html=''
 for(const name of ['FCFS','SJF','RR']){
  const {segments,wait,avg}=simulate(name,jobs,q)
  html+='<tr class="'+(name===mode?'chosen':'')+'"><td>'+name+'</td><td>'+wait.join(' / ')+'</td><td>'+avg+'</td></tr>'
  if(name===mode){
   $('result').innerHTML='<section><h2>'+name+' 甘特圖</h2><strong>平均等待 '+avg+'</strong><div class="scroll"><div class="track">'+segments.map(([a,b,i])=>`<div class="block" style="width:${(b-a)*48}px;background:${i<0?'#ddd':['#ace9cd','#ffc799','#b8d5fa','#e2cffd'][i%4]}">${i<0?'閒置':'P'+(i+1)}<span>${a}</span></div>`).join('')+'<div class="block" style="width:44px"><span>'+segments.at(-1)[1]+'</span></div></div></div><p>每格時間長度相同。等待時間 ＝ 完成時間 − 到達時間 − 執行時間。</p></section>'
  }
 }
 $('result').innerHTML+='<section><h2>同一組程序，三種結果</h2><div class="scroll"><table><tr><th>演算法</th><th>等待時間（依 P1 起排列）</th><th>平均</th></tr>'+html+'</table></div>非搶先式 SJF 只從已到達的程序挑最短者。RR 時間片結束時，先加入剛到達的程序，再把未完成者排到隊尾。</section>'
}
document.querySelectorAll('input,select').forEach(el=>el.onchange=run)
example(0)
