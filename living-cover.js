// Pedestrians on a transparent layer above the original, immutable cover.
(() => {
  const landing=document.querySelector('.landing'), link=landing?.querySelector('.landing-link');
  const canvas=landing?.querySelector('.living-cover'), control=landing?.querySelector('.motion-toggle');
  if(!link||!canvas||!control)return;
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!reduced.matches, ready=false, frame=0, last=0, elapsed=0, resize=true;
  let size=2048,crop={x:0,y:0,w:2048,h:2048};
  // Sample adjacent ground once. Horizontal offsets preserve the paving seams.
  const patches=[];
  function cut(image,x,y,w,h,dx,dy,lines,blur=2){
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const c=layer.getContext('2d');
    c.translate(-x,-y);
    c.lineCap=c.lineJoin='round';
    c.filter='blur('+blur+'px)';
    for(const [width,a,b,...points] of lines){
      c.beginPath();c.moveTo(a,b);c.lineWidth=width;
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.stroke();
    }
    c.filter='none';c.globalCompositeOperation='source-in';
    c.drawImage(image,-dx,-dy);
    return {layer,x,y};
  }
  let rider;
  function prepareGround(image){
    patches.push(
      cut(image,630,894,146,164,-98,0,[
        [34,664,928,664,951],[20,654,952,671,969,691,984,728,1010,747,1031],
        [28,680,989,730,1017],[14,691,977,715,998]
      ]),
      cut(image,304,1630,112,90,-102,0,[
        [28,348,1656,349,1688],[24,326,1693,391,1693]
      ]),
      cut(image,979,1648,75,91,-48,0,[
        [25,1006,1673,1010,1693],[14,1008,1697,1011,1710,1022,1723],
        [10,1011,1698,1026,1704]
      ],1.3)
    );
    rider=cut(image,310,1640,98,72,0,0,[
      [11,348,1655,348,1658],[17,346,1669,348,1682],
      [8,350,1685,361,1694],[4,339,1665,338,1680,358,1684],
      [4,324,1688,382,1686],[4,327,1697,364,1695]
    ],.9);
    const c=rider.layer.getContext('2d');
    c.globalCompositeOperation='source-over';
    c.strokeStyle='rgba(25,27,34,.46)';c.lineWidth=1.6;
    for(const x of [332,385]){
      c.beginPath();c.ellipse(x,1693,15,7,0,0,2*Math.PI);c.stroke();
    }
  }
  const people=[];
  function addWalker(image,headX,headY,slant,shade,from,to,scale,phase,ink){
    const torso=document.createElement('canvas');
    torso.width=40;torso.height=44;
    const c=torso.getContext('2d',{willReadFrequently:true});
    c.drawImage(image,headX-20,headY-8,40,44,0,0,40,44);
    const im=c.getImageData(0,0,40,44);
    const d=im.data;
    for(let y=0;y<44;y++)for(let x=0;x<40;x++){
      const i=(y*40+x)*4,lum=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
      const width=y<10?6:y<16?6+(y-10)*1.35:y<36?14:10;
      const edge=width-Math.abs(x-20-slant*y/44);
      if(headX===1005){
        // Keep the mustard shirt while excluding grey pavement.
        const pigment=Math.max((143-lum)/50,(d[i]-d[i+2]-12)/28);
        d[i+3]=255*Math.max(0,Math.min(1,edge/2,pigment,(44-y)/4));
        continue;
      }
      d[i+3]=255*Math.max(0,Math.min(1,edge/3,(shade-lum)/65,(44-y)/4));
    }
    c.putImageData(im,0,0);
    people.push({torso,slant,from,to,scale,phase,ink});
  }
  function limb(x,y,kx,ky,fx,fy,width){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);
    ctx.lineWidth=width;ctx.stroke();
  }
  function draw(t){
    const {x,y,w,h}=crop;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,-x*canvas.width/w,-y*canvas.height/h);
    const walk=16, hold=1.04, cycle=t%(2*(walk+hold));
    const u=5*Math.min(1,Math.max(0,(cycle<=walk+hold?cycle:2*walk+hold-cycle)/walk));
    const ramp=.25;
    const k=(u<ramp?u*u/(2*ramp):u>5-ramp?5-ramp-(5-u)**2/(2*ramp):u-ramp/2)/(5-ramp);
    const effort=Math.min(1,u/ramp,(5-u)/ramp);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const patch of patches)ctx.drawImage(patch.layer,patch.x,patch.y);
    ctx.drawImage(rider.layer,rider.x+156*k,rider.y);
    for(const p of people){
      const [sx,sy]=p.from,[ex,ey]=p.to;
      const px=sx+(ex-sx)*k,py=sy+(ey-sy)*k;
      const angle=k*10*Math.PI+p.phase;
      const stride=Math.sin(angle)*effort;
      const lift=Math.cos(angle)*effort;
      const bob=1.35*stride*stride;
      ctx.save();ctx.translate(px,py);ctx.scale(p.scale,p.scale);
      // Translucent projected shadow, always aligned to the original sunlight.
      ctx.save();ctx.transform(1,.72,-.63,.78,0,0);
      ctx.fillStyle='rgba(32,28,32,.32)';
      ctx.beginPath();ctx.ellipse(52,0,30,9,0,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(82,0,7,5,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(32,28,32,.37)';
      for(const side of [-1,1])limb(side*stride*9,side*3,14,side*3,26,side*2,4);
      ctx.restore();
      ctx.strokeStyle=p.ink;
      for(const side of [-1,1]){
        const footX=side*(3+stride*8), footY=side*stride*5-Math.max(0,side*lift)*4;
        limb(side*2,-24+bob,footX*.5+lift*side*2,-12+bob,footX,footY,4.8);
        limb(footX,footY,footX+1,footY,footX+2.3,footY+.5,3.5);
      }
      ctx.drawImage(p.torso,-20-p.slant,-65+bob,40,44);
      ctx.restore();
    }
  }

  function isVisible(){return document.body.dataset.view==='landing'&&!document.hidden}
  function syncControl(){
    control.setAttribute('aria-label',playing?'Pause cover motion':'Play cover motion');
    control.title=playing?'Pause motion':'Play motion';control.dataset.playing=String(playing)
  }
  function adjust(){
    const {width,height}=link.getBoundingClientRect();
    if(!width||!height)return false;
    const scale=Math.min(window.devicePixelRatio||1,Math.sqrt(1500000/(width*height)),1.4);
    canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
    const ratio=width/height;
    crop=ratio>1?{x:0,y:(size-size/ratio)/2,w:size,h:size/ratio}:{x:(size-size*ratio)/2,y:0,w:size*ratio,h:size};
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    resize=false;return true;
  }
  function tick(now){
    frame=0;
    if(!playing||!ready||!isVisible()){last=0;return}
    if(last&&now-last<1000/30){frame=requestAnimationFrame(tick);return}
    elapsed+=last?(now-last)/1000:0;last=now;
    if(resize&&!adjust()){frame=requestAnimationFrame(tick);return}
    draw(elapsed);
    if(canvas.hidden)canvas.hidden=false;
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(playing&&ready&&isVisible()&&!frame){resize=true;last=0;frame=requestAnimationFrame(tick)}
    else if((!playing||!isVisible())&&frame){cancelAnimationFrame(frame);frame=0;last=0}
  }
  control.addEventListener('click',()=>{
    playing=!playing;syncControl();
    if(!playing)canvas.hidden=true;
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-view']});
  new ResizeObserver(()=>{resize=true;sync()}).observe(link);
  reduced.addEventListener('change',e=>{playing=!e.matches;if(!playing)canvas.hidden=true;syncControl();sync()});
  const image=new Image();
  image.onload=()=>{
    try{
      size=image.naturalWidth;
      addWalker(image,664,918,0,177,[520,681],[647,776],.96,.7,'#302c2a');
      addWalker(image,356,585,6,143,[1170,1425],[1030,1315],1.01,2.1,'#403b35');
      addWalker(image,44,360,4,172,[733,556],[607,449],.87,3.7,'#393636');
      addWalker(image,801,1165,4,177,[1375,1180],[1500,1264],.94,5.1,'#25252b');
      addWalker(image,1172,1018,-1,160,[452,929],[329,836],.90,1.2,'#363137');
      prepareGround(image);
      addWalker(image,664,918,0,177,[548,867],[693,797],.91,2.7,'#282526');
      addWalker(image,1005,1670,5,163,[1012,1710],[871,1710],.78,4.6,'#39332b');
      ready=true;control.hidden=false;syncControl();sync();
    }catch(e){console.warn('Cover animation unavailable:',e);canvas.hidden=true;control.hidden=true}
  };
  image.src='./coverpage.webp';
})();
