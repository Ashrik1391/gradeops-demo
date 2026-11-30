const endpoint='https://gradeops-submissions.pastelcocoa4096.chatgpt.site/api/submissions';
const form=document.querySelector('form');
let attempt,previousAnswer;
function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);}
form.onsubmit=async event=>{
  event.preventDefault();
  const answer=document.querySelector('textarea').value.trim();
  const status=document.querySelector('#status'),result=document.querySelector('#result');
  result.replaceChildren();
  if(!answer){status.textContent='Enter an answer first.';return;}
  if(previousAnswer!==answer){attempt=crypto.randomUUID();previousAnswer=answer;}
  form.querySelector('button').disabled=true;
  status.textContent='Grading and saving your answer…';
  try{
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answer,attempt})});
    if(!response.ok)throw Error('Submission could not be saved. Please try again.');
    const {criteria}=await response.json();
    status.textContent='Saved for instructor review.';
    add(result,'h2','Suggested score · '+criteria.reduce((n,c)=>n+c.score,0)+' / 6');
    for(const c of criteria){
      add(result,'h3',c.label+' · '+c.score+'/2');
      add(result,'p',c.goal+' '+c.reason);
      if(c.quote)add(result,'blockquote',c.quote);
    }
    add(result,'p','This example-based classifier can miss unfamiliar wording. Your instructor decides the final grade.');
  }catch(error){status.textContent=error.message;}
  finally{form.querySelector('button').disabled=false;}
};
