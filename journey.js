function renderEventChoices(parent){
 const grid=document.createElement("div");
 grid.className="event-grid";
 let lastMonth;
 events.forEach(({name,date,location},i)=>{
  const month=Number(date.slice(3));
  if(month!==lastMonth){
   const title=document.createElement("h3");
   title.textContent="Tháng "+month;
   grid.append(title);
   lastMonth=month;
  }
  const btn=document.createElement("button"),key="e"+i;
  btn.type="button";
  btn.innerHTML='<i></i><span><small>'+date+' · '+escapeHtml(location)+'</small>'+escapeHtml(name)+'</span>';
  btn.setAttribute("aria-pressed",data.events.includes(key));
  btn.onclick=()=>{
   const had=data.events.includes(key);
   if(had)data.events=data.events.filter(k=>k!==key);
   else data.events.push(key);
   btn.setAttribute("aria-pressed",!had);
  };
  grid.append(btn);
 });
 grid.style.setProperty("--photos","url("+defaultPhoto+")");
 parent.append(grid);
}

function renderJourney(selected){
 const background=new Image(), photos=new Image();
 background.src=journeyArt;
 photos.src=defaultPhoto;
 const loaded=Promise.all([background.decode(),photos.decode(),vietnamReady]);
 for(const page of [0,1]){
  const card=$("recap-"+(page+1));
  card.artReady=loaded.then(()=>{
   const canvas=document.createElement("canvas");
   canvas.width=1080;canvas.height=1920;
   canvas.setAttribute("role","img");
   canvas.setAttribute("aria-label",page?"Journey tháng 7 đến 12":"Journey tháng 1 đến 6");
   const ctx=canvas.getContext("2d");
   ctx.drawImage(background,0,0,1080,1920);
   function box(x,y,w,h,color){
    ctx.beginPath();ctx.roundRect(x,y,w,h,16);
    ctx.fillStyle=color;ctx.fill();
   }
   function text(value,x,y,size,color,width){
    ctx.fillStyle=color;ctx.font="bold "+size+"px Arial";
    ctx.fillText(value,x,y,width);
   }
   const step=page?75:98;
   for(const col of [0,1]){
    const x=42+col*512;
    let y=333;
    for(let m=1+page*6+col*3;m<=3+page*6+col*3;m++){
     ctx.save();
     ctx.shadowColor="#ac114c88";ctx.shadowBlur=7;ctx.shadowOffsetY=3;
     text("THÁNG "+m,x+4,y+34,37,"white",450);
     ctx.restore();y+=47;
     events.forEach(({date,name,location},i)=>{
      if(Number(date.slice(3))!==m)return;
      const active=selected.has("e"+i),h=step-10;
      ctx.save();
      if(active){ctx.shadowColor="#fff";ctx.shadowBlur=16}
      box(x,y,484,h,active?"#ffeff6":"#ffffff52");
      if(active){ctx.strokeStyle="#ff2680";ctx.lineWidth=4;ctx.stroke()}
      ctx.restore();
      ctx.save();ctx.beginPath();ctx.roundRect(x+4,y+4,h-8,h-8,12);ctx.clip();
      ctx.drawImage(photos,x+4,y+4,h-8,h-8);ctx.restore();
      const left=x+h+10,width=406-h;
      ctx.font=vnFont(page?20:23,600);
      const measure=s=>ctx.measureText(s).width;
      let lines=[name];
      if(measure(name)>width){
       const words=name.split(" ");
       let best=Infinity;
       for(let j=1;j<words.length;j++){
        const pair=[words.slice(0,j).join(" "),words.slice(j).join(" ")];
        const longest=Math.max(...pair.map(measure));
        if(longest<best){best=longest;lines=pair}
       }
      }
      const gap=page?21:26;
      const top=y+h/2-(lines.length-1)*gap/2;
      ctx.fillStyle="#a70748";
      ctx.fillText(date+" · "+location,left,top-3,width);
      ctx.fillStyle="#45102c";
      lines.forEach((line,j)=>ctx.fillText(line,left,top-3+(j+1)*gap,width));
      if(active){
       ctx.save();ctx.translate(x+445,y+h/2);ctx.rotate(.2);
       ctx.fillStyle="#ed1467";
       for(const [a,b,r,t] of [[-17,-5,4,7],[-6,-14,5,8],[6,-14,5,8],[17,-5,4,7],[0,9,14,10],[0,4,10,9]]){
        ctx.beginPath();ctx.ellipse(a,b,r,t,0,0,Math.PI*2);ctx.fill();
       }
       ctx.restore();
      }
      y+=step;
     });
     y+=8;
    }
    if(page && !col){
     box(x,y+10,484,270,"#b61758");
     ctx.textAlign="center";
     text("YOUR 2026 JOURNEY",x+242,y+74,26,"white",440);
     text(selected.size+" / "+events.length,x+242,y+175,92,"white",440);
     text("EVENTS ATTENDED",x+242,y+231,25,"white",440);
     ctx.textAlign="left";
    }
   }
   card.replaceChildren(canvas);
   return canvas;
  }).catch(error=>{console.error(error);return null});
 }
}
