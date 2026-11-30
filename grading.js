const question='How does breadth-first search find shortest paths in a graph?';
const rubric=[
  {label:'Traversal order',term:'level by level',max:2},
  {label:'Data structure',term:'queue',max:2},
  {label:'Shortest-path condition',term:'unweighted',max:2}
];

function propose(answer){
  // Spaces around words prevent "queueing" from matching "queue".
  const words=' '+answer.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  return rubric.map(({label,term,max})=>{
    const matched=words.includes(' '+term+' ');
    const proposed=matched ? max : 0;
    return {label,max,matches:matched ? [term] : [],proposed,score:proposed};
  });
}
