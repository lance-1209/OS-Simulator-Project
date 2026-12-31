const $=id=>document.getElementById(id)
document.querySelector('main').innerHTML=`<section><div class="row"><button onclick="example(0)">範例 A</button><button onclick="example(1)">範例 B</button></div><label class="wide">頁面存取序列（以空格或逗號分隔）<input id="refs"></label><div class="row"><label>置換方式<select id="mode"><option>FIFO</option><option>LRU</option></select></label><label>Frame 數量<input id="frames" type="number"></label><button class="primary" onclick="run()">重新計算</button></div></section><div id="output"></div>`
let historyRows,pos
function example(i){
 $("frames").value=i?2:3
 $('refs').value=['1 2 3 1 4 1','1 2 1 3 2'][i]
 run()
}
function simulate(refs,n,mode){
 const slots=Array(n).fill(null),stamp=[],rows=[]
 let faults=0
 refs.forEach((page,t)=>{
  let k=slots.indexOf(page),hit=k>=0,reason='已在記憶體中'
  if(!hit){
   faults++
   k=slots.indexOf(null)
   reason='放入空位'
   if(k<0){
    k=stamp.indexOf(Math.min(...stamp))
    reason='換出 '+slots[k]+(mode==='FIFO'?'（最早進入）':'（最久沒用）')
   }
   slots[k]=page
  }
  if(!hit||mode==='LRU')stamp[k]=t
  rows.push({page,k,hit,reason,slots:slots.slice(),faults})
 })
 return rows
}
function run(){
 const raw=$('refs').value.trim().split(/[\s,，]+/),n=+$('frames').value
 if(raw.length>100||raw.some(x=>!/^\d{1,4}$/.test(x))||!Number.isInteger(n)||n<1||n>10){
 $('output').textContent='請輸入 1–100 個頁碼（0–9999），Frame 數量為 1–10 的整數。';return}
 const refs=raw.map(Number)
 historyRows=simulate(refs,n,$('mode').value)
 $('output').innerHTML='<section><h2>完整序列比較</h2>'+['FIFO','LRU'].map(m=>m+' 缺頁 '+simulate(refs,n,m).at(-1).faults+' 次').join('　／　')+'</section><section><div class="row"><button onclick="show(1)">第一步</button><button onclick="show(pos-1)">上一步</button><button onclick="show(pos+1)">下一步</button><button onclick="show(historyRows.length)">全部</button></div><div id="detail"></div></section>'
 show(refs.length)
}
function show(i){
 pos=Math.min(historyRows.length,Math.max(1,i))
 const r=historyRows[pos-1]
 $('detail').innerHTML=`<h2>第 ${pos} / ${historyRows.length} 步　Hit ${pos-r.faults}　Fault ${r.faults}</h2><p>存取 ${r.page} → ${r.reason}</p><div class="scroll"><table><tr><th>步驟</th><th>頁碼</th>${r.slots.map((_,k)=>'<th>F'+(k+1)+'</th>').join('')}<th>結果</th><th>原因</th></tr>`+
 historyRows.slice(0,pos).map((a,j)=>`<tr><td>${j+1}</td><td>${a.page}</td>${a.slots.map((v,k)=>'<td class="'+(a.k===k?'chosen':'')+'">'+(v??'—')+'</td>').join('')}<td class="${a.hit?'hit':'fault'}">${a.hit?'Hit':'Fault'}</td><td>${a.reason}</td></tr>`).join('')+'</table></div>'
}
document.querySelectorAll('input,select').forEach(el=>el.onchange=run)
example(0)
