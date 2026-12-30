function renderKeepsakes(picture,letter,name){
 function load(src){
  return new Promise((resolve,reject)=>{
   const img=new Image();
   img.onload=()=>resolve(img);
   img.onerror=reject;
   img.src=src;
  });
 }
 function page(index,label,images,paint){
  const card=$("recap-"+index);
  card.artReady=Promise.all([...images.map(load),vietnamReady]).then(([bg,photo])=>{
   const canvas=document.createElement("canvas");
   canvas.width=1080;canvas.height=1920;
   canvas.setAttribute("role","img");
   canvas.setAttribute("aria-label",label);
   const ctx=canvas.getContext("2d");
   ctx.drawImage(bg,0,0);
   ctx.fillStyle="white";
   paint(ctx,photo);
   card.replaceChildren(canvas);
   return canvas;
  }).catch(error=>{console.error(error);return null});
 }
 page(6,"Picture of the Year",picture?[pictureArt,picture]:[pictureArt],(ctx,photo)=>{
  ctx.textAlign="center";
  ctx.shadowColor="#74300344";ctx.shadowBlur=34;ctx.shadowOffsetY=14;
  if(photo){
   ctx.fillRect(88,570,904,904);
   ctx.shadowColor="transparent";
   ctx.drawImage(photo,110,592,860,860);
  }else{
   ctx.font="360px Georgia";ctx.fillText("♡",540,1130);
  }
  ctx.font="italic 58px Georgia";
  ctx.fillText("A moment to keep · 2026",540,1600);
 });
 const message=letter.trim().normalize("NFC")||"Thank you for being part of my year.";
 page(7,"Letter for BEX · "+message,[letterArt],ctx=>{
  ctx.font=vnFont(64,600);ctx.fillText("Dear BEX,",104,649);
  function wrap(text,size){
   ctx.font=vnFont(size);
   const lines=[];
   for(const paragraph of text.split(/\r?\n/)){
    let line="";
    for(const word of paragraph.trim().split(/\s+/)){
     const next=line?line+" "+word:word;
     if(ctx.measureText(next).width<=872){line=next;continue}
     if(line)lines.push(line);
     line="";
     for(const char of word){
      if(ctx.measureText(line+char).width>872){lines.push(line);line=""}
      line+=char;
     }
    }
    lines.push(line);
   }
   return lines;
  }
  let size=56,text=message,lines=wrap(text,size);
  while(lines.length*size*1.36>850 && size>16){
   if(size===32)text=message.replace(/\s+/g," ");
   lines=wrap(text,--size);
  }
  lines.forEach((line,i)=>ctx.fillText(line,104,740+i*size*1.36));
  ctx.font=vnFont(52,600);ctx.textAlign="right";
  ctx.fillText("— "+name.trim().normalize("NFC"),976,1670,860);
 });
}
