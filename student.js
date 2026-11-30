const endpoint='https://gradeops-submissions.pastelcocoa4096.chatgpt.site/api/submissions';
const codeField=document.querySelector('#code');
const form=document.querySelector('form');
const field=form.querySelector('textarea');
const submit=form.querySelector('button');
const nameField=form.querySelector('#studentName');
let attempt,previousSubmission;
const another=document.createElement('button');
another.type='button';
another.textContent='Submit another answer';
another.hidden=true;
document.querySelector('#status').after(another);
another.onclick=()=>{
  field.value='';
  nameField.readOnly=false;codeField.readOnly=false;
  field.readOnly=false;
  submit.hidden=false;
  another.hidden=true;
  previousSubmission=undefined;
  document.querySelector('#status').textContent='';
  document.querySelector('#result').replaceChildren();
  field.focus();
};
function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);}
form.onsubmit=async event=>{
  event.preventDefault();
  if(field.readOnly)return;
  const answer=field.value.trim();
  const status=document.querySelector('#status'),result=document.querySelector('#result');
  result.replaceChildren();
  const studentName=nameField.value.trim();
  if(!studentName){status.textContent='Enter your name or nickname.';nameField.focus();return;}
  if(!answer){status.textContent='Enter an answer first.';return;}
  const code=codeField.value.trim();
  const submission=JSON.stringify([studentName,answer,code]);
  if(previousSubmission!==submission){attempt=crypto.randomUUID();previousSubmission=submission;}
  nameField.readOnly=true;codeField.readOnly=true;
  submit.disabled=true;
  field.readOnly=true;
  status.textContent='Grading and saving your answer…';
  try{
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({studentName,answer,attempt,code})});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||'Could not save the answer.');
    const {criteria,slot}=data;
    status.textContent='Submission '+slot+' of 3 saved for instructor review.';
    submit.hidden=true;
    another.hidden=slot===3;
    add(result,'h2','Suggested score · '+criteria.reduce((n,c)=>n+c.score,0)+' / 6');
    for(const c of criteria){
      add(result,'h3',c.label+' · '+c.score+'/2');
      add(result,'p',c.goal+' '+c.reason);
      if(c.quote)add(result,'blockquote',c.quote);
    }
    add(result,'p','This example-based classifier can miss unfamiliar wording. Your instructor decides the final grade.');
  }catch(error){nameField.readOnly=false;codeField.readOnly=false;field.readOnly=false;status.textContent=error.message;}
  finally{submit.disabled=false;}
};
