const headings=[
 ['Building a prototype','Testing the result','Keeping a history'],
 ['Checking the facts','Following a source'],
 ['Reading scans','Protecting private details'],
 ['Explaining a trend','Keeping the formula'],
 ['Delegating a task','Reviewing before sending'],
 ['Choosing a smaller model','Comparing fairly']
]
const examples=[
 'Build a pocket calculator for splitting a restaurant bill. Show the total per person, and test that 600 kr split three ways gives 200 kr each.',
 'Find the original announcement behind these three news stories. Group stories that share a source and flag any claims you cannot verify.',
 'Turn this receipt into a table. Mark blurry figures as uncertain and check whether the lines add up to the printed total.',
 'Compare these two power bills. Show the change in kroner and percent, and how much comes from use and how much from price. List anything that is missing.',
 'Sort these messages into receipts, invitations and other mail. Draft a reply to each invitation and let me review it before sending.',
 'Summarise this report in five lines. Include the deadline, cost and person responsible. Give the page number for each.'
]
function station(i){
 if(!seen.has(i)){seen.add(i);save();info();ding(523,659,784)}
 const v=workshop[i]
 panel(`${postcard(i)}<small>STATION 0${i+1} / 06 &nbsp; · &nbsp; ${v.name}</small><h2>${v.product}</h2><p>${v.intro}</p>${window.Memory?.neighbour(level-1,i)||''}
 <div class="sample"><b>A prompt to try at home</b><p>${examples[i]}</p></div>
 ${v.topics.map(([,a],j)=>`<details><summary>${headings[i][j]}</summary><p>${a}</p></details>`).join('')}`,
 [['Railway',closeBox],[$('#next').textContent,nextStop]])
}
const baseTalk=window.talk
window.talk=function(i,n=null){
 if(level===2)return station(i)
 baseTalk(i,n)
 if(level!==3)return
 $('.bar button').textContent='Sleigh'
 if(n!==null)return
 modal.insertAdjacentHTML('afterbegin',postcard(i))
 const b=document.createElement('button')
 b.className='wide read'
 b.textContent='Compare '+people[i].product+' with another tool'
 b.onclick=()=>compare(i,(i+1)%6)
 modal.querySelector('.wide').before(b)
}
function compare(i,j){
 const card=k=>`<article><h2>${people[k].product}</h2><p>${verdicts[k]}</p></article>`
 panel(`<label>Compare ${people[i].product} with<select>${people.map((v,k)=>k===i?'':`<option value="${k}" ${k===j?'selected':''}>${v.product}</option>`).join('')}</select></label><div class="pair">${card(i)}${card(j)}</div>`,[['Back',()=>talk(i)],['Visit '+people[j].product,()=>{closeBox();visit(j)}]])
 modal.querySelector('select').onchange=e=>compare(i,+e.target.value)
}

function postcard(i){
 const story=level===2?stationStories[i]:stops[i].story
 const photo=window.stopPicture?.(i)
 const image=photo?`<img alt="" src="${photo}">`:''
 return `<div class="postcard">${image}<p>${story}</p></div>`
}
