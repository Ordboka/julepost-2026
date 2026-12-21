const tasks=[
 ['Test a new calculator','A toy costs 80 kr. You get 25% off. How would you check the code?','Check that it shows 60 kr','Ask if the code looks right',0,'The discount is 20 kr. A known answer lets you catch a bug straight away.'],
 ['Check a rumour','Three newspapers say the railway is closing. All quote the same press release. How many independent sources do you have?','Three','One',1,'Follow each story back to its source. Here all three lead to the same place.'],
 ['Read a faded receipt','A scanned receipt says 180 kr, but the AI reads 780 kr. What would you check first?','The model’s confidence','The original image',1,'Enlarge the first digit. Scanned text can be misread before the calculation even begins.'],
 ['Balance the books','The workshop sold 10% more toys. Can we conclude that profit rose?','We still need prices and costs','Yes, by 10%',0,'Higher costs or a discount could wipe out the extra revenue.'],
 ['Hand over the postbag','An assistant drafts replies to customer complaints. Where would you pause for review?','Before sending','After sending',0,'A draft can be corrected before it leaves the workshop.'],
 ['Run a fair trial','Two tools offer to summarise a report. How do you compare them?','Give each a different report','Use the same report and checklist',1,'Decide which facts matter first, then check both summaries against the original.']
]
const baseTalk=window.talk
window.talk=function(i,n=null){
 const first=level===2&&n===null&&!seen.has(i)
 baseTalk(i,n)
 if(first)return task(i)
 $('.bar button').textContent=['Village','Railway','Atlas'][level-1]
 if(n!==null||level===1)return
 const b=document.createElement('button')
 b.className='wide read'
 b.textContent=level===2?'Open parcel  ·  '+tasks[i][0]:'Compare '+people[i].product+' with another tool'
 b.onclick=()=>level===2?task(i):compare(i,(i+1)%6)
 modal.querySelector('.wide').before(b)
}
function task(i){
 const [title,q,a,b,correct,answer]=tasks[i]
 panel(`<small>PARCEL 0${i+1} / 06</small><h2>${title}</h2><p>${q}</p><button class="wide">${a}</button><button class="wide">${b}</button><p role="status"></p>`,[['Railway',closeBox],['Ask '+roster()[i].name+' ?',()=>talk(i)]])
 modal.querySelectorAll('.wide').forEach((el,j)=>el.onclick=()=>{
  modal.querySelector('[role=status]').textContent=(j===correct?'Exactly. ':'Take another look. ')+answer
  modal.querySelectorAll('.wide')[correct].classList.add('read')
  ding(...(j===correct?[659,784,1047]:[392,330]))
 })
}
function compare(i,j){
 const card=k=>`<article><h2>${people[k].product}</h2><p>${verdicts[k]}</p></article>`
 panel(`<label>Compare ${people[i].product} with<select>${people.map((v,k)=>k===i?'':`<option value="${k}" ${k===j?'selected':''}>${v.product}</option>`).join('')}</select></label><div class="pair">${card(i)}${card(j)}</div>`,[['Back',()=>talk(i)],['Visit '+people[j].product,()=>{closeBox();visit(j)}]])
 modal.querySelector('select').onchange=e=>compare(i,+e.target.value)
}
