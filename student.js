const endpoint='https://gradeops-submissions.pastelcocoa4096.chatgpt.site/api/results';
const form=document.querySelector('form'),result=document.querySelector('#result'),statusLine=document.querySelector('#status');
function add(parent,tag,text){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
async function fetchResult(code,extra){
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,...extra})});
  if(!response.ok)throw Error(response.status===401?'Check your access code.':'Unable to load the script. Please retry.');
  return response;
}
function show(paper,code){
  const card=add(result,'article','');
  add(card,'h2',paper.question);
  add(card,'p',paper.studentName+' · '+new Date(paper.created).toLocaleDateString());
  const total=paper.criteria.reduce((sum,c)=>sum+c.max,0);
  if(paper.finalMarks)add(card,'h3','TA final grade · '+paper.finalMarks.reduce((a,b)=>a+b,0)+' / '+total);
  else add(card,'h3',paper.criteria.length?'AI provisional grade · awaiting TA review':'Awaiting AI evaluation');
  if(paper.criteria.length)add(card,'p','AI suggested total: '+paper.criteria.reduce((sum,c)=>sum+c.score,0)+' / '+total);
  const download=add(card,'button','Download my answer script');
  download.onclick=async()=>{
    try{const blob=await (await fetchResult(code,{paper:paper.id})).blob();const url=URL.createObjectURL(blob);
      const link=document.createElement('a');link.href=url;link.download='answer-script.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch(e){statusLine.textContent=e.message;}
  };
  if(paper.answer){add(card,'h3','Transcribed answer');add(card,'blockquote',paper.answer);}
  paper.criteria.forEach((c,i)=>{
    add(card,'h3',c.label);
    add(card,'p','AI: '+c.score+'/'+c.max+(paper.finalMarks?' · TA: '+paper.finalMarks[i]+'/'+c.max:''));
    add(card,'p',c.reason);if(c.quote)add(card,'blockquote',c.quote);
  });
  if(paper.feedback)add(card,'p','TA feedback: '+paper.feedback);
}
form.onsubmit=async e=>{
  e.preventDefault();const code=document.querySelector('#code').value.trim();const button=form.querySelector('button');
  result.replaceChildren();button.disabled=true;statusLine.textContent='Loading your scripts…';
  try{let cursor='';do{
    const data=await (await fetchResult(code,{cursor})).json();data.items.forEach(p=>show(p,code));cursor=data.cursor;
  }while(cursor);statusLine.textContent=result.children.length?'':'No papers have been linked to your roll number yet.';}
  catch(err){result.replaceChildren();statusLine.textContent=err.message;}finally{button.disabled=false;}
};
