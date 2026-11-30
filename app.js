const el=id=>document.getElementById(id);
function sample(id,transcript){
  return {id,name:'Sample paper '+id,question,transcript,criteria:propose(transcript),note:'',approved:false};
}
let db,papers=[],active,scanURL;
function node(tag,value,cls){
  const elem=document.createElement(tag);
  if(value!==undefined) elem.textContent=value;
  if(cls) elem.className=cls;
  return elem;
}
function persist(paper){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('papers','readwrite');
    tx.objectStore('papers').put(paper);
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(tx.error);
    tx.onerror=()=>reject(tx.error);
  });
}
function select(paper){
  active=paper;
  if(scanURL) URL.revokeObjectURL(scanURL);
  el('queue').replaceChildren();
  for(const item of papers){
    const button=node('button',item.name);
    button.append(node('span',item.approved?'Approved':'Pending review'));
    button.setAttribute('aria-current',String(item===paper));
    button.onclick=()=>{
      if(el('review').dataset.dirty==='true'&&!confirm('Discard unsaved review edits?')) return;
      select(item);
    };
    el('queue').append(button);
  }
  el('review').dataset.dirty='false';
  const sheet=node('div',undefined,'sheet');
  sheet.append(node('small','QUESTION'),node('h3',paper.question),node('small','STUDENT TRANSCRIPT'),node('p',paper.transcript));
  el('answer').replaceChildren(sheet);
  if(paper.scan){
    scanURL=URL.createObjectURL(paper.scan);
    const preview=node(paper.scan.type==='application/pdf'?'iframe':'img');
    preview.title=preview.alt='Uploaded answer scan';
    preview.src=scanURL;
    el('answer').append(preview);
  }
  el('criteria').replaceChildren(node('p','Term-match suggestions · verify against the answer.','muted'));
  for(const c of paper.criteria){
    const box=node('div',undefined,'criterion'), label=node('label',c.label+' (out of '+c.max+')'),input=node('input');
    Object.assign(input,{type:'number',min:0,max:c.max,step:'1',value:c.score,required:true});
    label.append(input);
    box.append(label,node('div','Suggested '+c.proposed+'/'+c.max+' · '+(c.matches.length?'Matched “'+c.matches.join('”, “')+'”':'No matching terms'),'muted'));
    el('criteria').append(box);
  }
  el('note').value=paper.note;
  el('approve').textContent=paper.approved?'Save revised grade':'Approve grade';
  total();
}
function inputs(){return [...el('criteria').querySelectorAll('input')];}
function total(){
  el('total').textContent=inputs().reduce((s,i)=>s+Number(i.value),0)+' / '+active.criteria.reduce((s,c)=>s+c.max,0);
}
el('review').oninput=()=>{el('review').dataset.dirty='true';total();};
el('review').onsubmit=async e=>{
  e.preventDefault();
  const updated={...active,approved:true,note:el('note').value,criteria:active.criteria.map((c,i)=>({...c,score:Number(inputs()[i].value)}))};
  try{
    await persist(updated);
    papers=papers.map(p=>p.id===updated.id?updated:p);
    select(updated);
    el('status').textContent='Grade saved for '+updated.name+'.';
  }catch{el('status').textContent='Could not save the grade on this device.';}
};
el('newPaper').onclick=()=>{
  if(!active)return;
  if(el('review').dataset.dirty==='true'&&!confirm('Discard unsaved edits and add a submission?'))return;
  select(active);
  el('add').reset();
  el('prompt').textContent=question;
  el('error').textContent='';
  el('dialog').showModal();
};
el('cancel').onclick=()=>el('dialog').close();
el('add').onsubmit=async e=>{
  e.preventDefault();
  try{
    const transcript=el('transcript').value.trim();
    const name=el('name').value.trim();
    if(!transcript||!name) throw Error('Enter a submission name and an answer.');
    const paper={id:crypto.randomUUID(),name,question,transcript,criteria:propose(transcript),approved:false,note:''};
    await persist(paper);
    papers.push(paper);
    select(paper);
    el('dialog').close();
    el('status').textContent='Submission ready for review.';
  }catch(err){el('error').textContent=err.message;}
};
const openDB=indexedDB.open('gradeops-review',1);
openDB.onupgradeneeded=()=>{
  const store=openDB.result.createObjectStore('papers',{keyPath:'id'});
  store.add(sample('01','BFS explores the graph level by level. I put the source into a queue and mark each neighbour when I first discover it.'));
  store.add(sample('02','In an unweighted graph, BFS uses a queue to visit nodes level by level. The first visit therefore takes the fewest edges.'));
};
openDB.onsuccess=()=>{
  db=openDB.result;
  const request=db.transaction('papers').objectStore('papers').getAll();
  request.onsuccess=()=>{papers=request.result;select(papers[0]);};
};
openDB.onerror=()=>{el('status').textContent='Browser storage is unavailable. Allow storage and reload to start reviewing.';};
