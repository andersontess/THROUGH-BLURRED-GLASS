//------------------------------------------------------------
// FULLSCREEN HELPERS (global)
//------------------------------------------------------------
function requestFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen();
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
  else if (el.msRequestFullscreen) el.msRequestFullscreen();
}
function exitFullscreen() {
  if (document.exitFullscreen) document.exitFullscreen();
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
  else if (document.msExitFullscreen) document.msExitFullscreen();
}
window.addEventListener("keydown", (e) => {
  if (e.key === "f" || e.key === "F") {
    if (!document.fullscreenElement) requestFullscreen();
    else exitFullscreen();
  }
});


//------------------------------------------------------------
// GLITCH PRESET (subtle) used everywhere
//------------------------------------------------------------
function computeGlitch(width, height) {
  const flicker = Math.random() < 0.02;
  const flickerAlpha = flicker ? 0.8 : 1.0;

  const globalJump = Math.random() < 0.03;
  const jumpAmp = Math.max(10, width * 0.03);
  const globalJumpX = globalJump ? (Math.random() * 2 - 1) * jumpAmp : 0;

  const bandTear = Math.random() < 0.04;
  const bandY = bandTear ? Math.random() * height : 0;
  const bandH = bandTear ? (height * 0.08 + Math.random() * height * 0.12) : 0;
  const bandAmp = Math.max(8, width * 0.04);
  const bandX = bandTear ? (Math.random() * 2 - 1) * bandAmp : 0;

  return { flicker, flickerAlpha, globalJumpX, bandTear, bandY, bandH, bandX };
}


//------------------------------------------------------------
// MAIN INIT (wait for DOM + media)
//------------------------------------------------------------
window.addEventListener("load", () => {

  // ===== DOM refs =====
  const video = document.getElementById("video");
  const choiceScreen = document.getElementById("choice-screen");
  const btn1 = document.getElementById("btn1");
  const btn2 = document.getElementById("btn2");
  const startScreen = document.getElementById("start-screen");
  const startBtn = document.getElementById("start-btn");
  const dotCanvas = document.getElementById("dot-canvas");

  if (!video || !choiceScreen || !btn1 || !btn2 || !startScreen || !dotCanvas) {
    console.error("Missing DOM elements. Check your HTML ids.");
    return;
  }

  //------------------------------------------------------------
  // HAND CURSOR (custom pointer)
  //------------------------------------------------------------
  const HAND_SIZE = 60; // <-- change this value to resize the hand

  const handCursor = document.createElement("img");
  handCursor.id = "hand-cursor";
  handCursor.src = "buttons/hand.png";
  Object.assign(handCursor.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: HAND_SIZE + "px",
    height: "auto",
    transform: "translate(0,0)",
    pointerEvents: "none",
    zIndex: "9999999",
    opacity: "1",
    transition: "opacity 0.15s ease",
    mixBlendMode: "normal"
  });
  document.body.appendChild(handCursor);

  let handVisible = true;
  function showHand() {
    handVisible = true;
    handCursor.style.opacity = "1";
  }
  function hideHand() {
    handVisible = false;
    handCursor.style.opacity = "0";
  }

  window.addEventListener("mousemove", (e) => {
    // petit décalage pour que la main pointe comme un curseur
    const offsetX = 2;
    const offsetY = 2;
    handCursor.style.left = (e.clientX + offsetX) + "px";
    handCursor.style.top  = (e.clientY + offsetY) + "px";
  });

  // au départ on est sur start screen => main visible
  showHand();


  //------------------------------------------------------------
  // GENERATIVE DOT TYPOGRAPHY (START SCREEN)
  //------------------------------------------------------------
  const ctx = dotCanvas.getContext("2d");
  function resizeDotCanvas() {
    dotCanvas.width = window.innerWidth;
    dotCanvas.height = window.innerHeight;
  }
  resizeDotCanvas();
  window.addEventListener("resize", resizeDotCanvas);

  let dots = [];
  let mouse = { x: -9999, y: -9999 };
  let startButtonHitbox = null;

  window.onmousemove = e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  };

  document.fonts.ready.then(() => {
    generateStartDots();
    animateStartDots();
  });

  function generateStartDots() {
    dots = [];
    ctx.clearRect(0, 0, dotCanvas.width, dotCanvas.height);

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, dotCanvas.width, dotCanvas.height);

    ctx.fillStyle = "white";
    ctx.textBaseline = "middle";

    const line1Y = dotCanvas.height * 0.22;
    const line2Y = dotCanvas.height * 0.38;
    const line3Y = dotCanvas.height * 0.52;
    const line4Y = dotCanvas.height * 0.64;

    ctx.font = "900 135px Inter";
    ctx.textAlign = "center";

    const leftX = dotCanvas.width * 0.25;
    const rightX = dotCanvas.width * 0.75;

    ctx.fillText("THROUGH", leftX, line1Y);
    ctx.fillText("BLURRED", rightX, line1Y);

    const word2 = "GLASS";
    const n = word2.length;
    const leftMargin = dotCanvas.width * 0.05;
    const rightMargin = dotCanvas.width * 0.95;
    const usableWidth = rightMargin - leftMargin;
    const spacing = usableWidth / (n - 1);
    for (let i = 0; i < n; i++) {
      const x = leftMargin + spacing * i;
      ctx.fillText(word2[i], x, line2Y);
    }

    const subtitle = "interactive movie by vic.S & tess.A";
    ctx.font = "500 40px Inter";
    ctx.textAlign = "center";
    const subChars = subtitle.split("");
    const m = subChars.length;
    const subLeft = dotCanvas.width * 0.05;
    const subRight = dotCanvas.width * 0.95;
    const subWidth = subRight - subLeft;
    const subSpacing = subWidth / (m - 1);
    for (let i = 0; i < m; i++) {
      const x = subLeft + subSpacing * i;
      ctx.fillText(subChars[i], x, line3Y);
    }

    const buttonLabel = "START";
    ctx.font = "600 80px Inter";
    ctx.textAlign = "center";
    const btnX = dotCanvas.width / 2;
    const btnY = line4Y;

    ctx.fillText(buttonLabel, btnX, btnY);

    const metrics = ctx.measureText(buttonLabel);
    startButtonHitbox = {
      x: btnX - (metrics.width + 60) / 2,
      y: btnY - 40,
      w: metrics.width + 60,
      h: 80
    };

    const img = ctx.getImageData(0, 0, dotCanvas.width, dotCanvas.height);
    ctx.clearRect(0, 0, dotCanvas.width, dotCanvas.height);

    const densityMain = 0.47;
    const densitySub = 0.30;
    const rMainMin = 1.3, rMainMax = 4.2;
    const rSubMin = 0.5, rSubMax = 1.3;
    const rBtnMin = 0.9, rBtnMax = 2.0;

    for (let i = 0; i < img.data.length; i += 4) {
      const r = img.data[i], g = img.data[i+1], b = img.data[i+2];
      if (r > 180 && g > 180 && b > 180) {
        const idx = i / 4;
        const px = idx % dotCanvas.width;
        const py = Math.floor(idx / dotCanvas.width);

        const isSubtitle = py > line3Y - 30 && py < line3Y + 30;
        const isButton   = py > line4Y - 40 && py < line4Y + 40;

        const density = isSubtitle ? densitySub : densityMain;
        if (Math.random() < density) {
          let rMin = rMainMin, rMax = rMainMax, bleed = 12;
          if (isSubtitle) { rMin = rSubMin; rMax = rSubMax; bleed = 3; }
          if (isButton)   { rMin = rBtnMin; rMax = rBtnMax; bleed = 5; }

          dots.push({
            baseX: px, baseY: py, x: px, y: py,
            r: rMin + Math.random()*(rMax-rMin),
            jitter: Math.random()*2000,
            bleed: Math.random()*bleed
          });
        }
      }
    }
  }

  function animateStartDots() {
    const { flicker, flickerAlpha, globalJumpX, bandTear, bandY, bandH, bandX } =
      computeGlitch(dotCanvas.width, dotCanvas.height);

    ctx.globalAlpha = flickerAlpha;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, dotCanvas.width, dotCanvas.height);

    const t = performance.now() * 0.00035;

    for (let d of dots) {
      if (flicker && Math.random() < 0.04) continue;

      const driftX = Math.sin(t + d.jitter) * d.bleed;
      const driftY = Math.cos(t + d.jitter) * d.bleed;

      const dxm = d.x - mouse.x;
      const dym = d.y - mouse.y;
      const dist = Math.sqrt(dxm*dxm + dym*dym);

      let forceX=0, forceY=0;
      if (dist < 260) {
        const strength = (260 - dist)/260;
        forceX = (dxm/dist) * strength * 70;
        forceY = (dym/dist) * strength * 70;
      }

      d.x = d.baseX + driftX + forceX;
      d.y = d.baseY + driftY + forceY;

      const inBand = bandTear && d.baseY > bandY && d.baseY < (bandY + bandH);
      const tearShiftX = inBand ? bandX : 0;

      ctx.beginPath();
      ctx.arc(
        d.x + globalJumpX + tearShiftX,
        d.y,
        d.r,
        0,
        Math.PI*2
      );
      ctx.fillStyle = (Math.random()<0.015) ? "#ddd" : "white";
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(animateStartDots);
  }

  // START click on particles
  startScreen.addEventListener("click", (e) => {
    if (!startButtonHitbox) return;

    const rect = startScreen.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const hb = startButtonHitbox;
    const inside = x>=hb.x && x<=hb.x+hb.w && y>=hb.y && y<=hb.y+hb.h;

    if (inside) {
      requestFullscreen();
      startScreen.style.display = "none";
      playIntro();
    }
  });

  if (startBtn) {
    startBtn.style.opacity = "0";
    startBtn.style.pointerEvents = "none";
  }

  //------------------------------------------------------------
  // FILM LOGIC
  //------------------------------------------------------------
  const sceneVideos = {
    1: ["videos/s1_intro.mp4", "videos/s1_coffee.mp4", "videos/s1_tea.mp4"],
    2: ["videos/s2_intro.mp4", "videos/s2_walk.mp4", "videos/s2_metro.mp4"],
    3: ["videos/s3_intro.mp4", "videos/s3_rat.mp4"],
    4: ["videos/s4_intro.mp4", "videos/s4_phone.mp4", "videos/s4_ignore.mp4"],
    5: ["videos/s5_intro.mp4"]
  };

  let scene = 1;
  const BUTTON_SCALE = 2.2;

  let phoneTeleportsRemaining = 3;
  let phoneScale = 1;
  let ignoreFrozenRect = null;

  //------------------------------------------------------------
  // WRAPS (buttons + labels)
  //------------------------------------------------------------
  const wrap1 = document.createElement("div");
  const wrap2 = document.createElement("div");
  wrap1.className = "choice-wrap";
  wrap2.className = "choice-wrap";

  Object.assign(wrap1.style, {
    position:"relative", display:"flex", flexDirection:"column",
    alignItems:"center", gap:"14px"
  });
  Object.assign(wrap2.style, {
    position:"relative", display:"flex", flexDirection:"column",
    alignItems:"center", gap:"14px"
  });

  wrap1.appendChild(btn1);
  wrap2.appendChild(btn2);
  choiceScreen.innerHTML = "";
  choiceScreen.appendChild(wrap1);
  choiceScreen.appendChild(wrap2);

  choiceScreen.style.display = "flex";
  choiceScreen.style.alignItems = "center";
  choiceScreen.style.justifyContent = "center";
  choiceScreen.style.gap = "22vw";

  //------------------------------------------------------------
  // LABELS CANVAS inside wraps (with glitch)
  //------------------------------------------------------------
  const labelCanvas1 = document.createElement("canvas");
  const labelCanvas2 = document.createElement("canvas");
  wrap1.appendChild(labelCanvas1);
  wrap2.appendChild(labelCanvas2);
  labelCanvas1.style.pointerEvents="none";
  labelCanvas2.style.pointerEvents="none";
  labelCanvas1.style.display="none";
  labelCanvas2.style.display="none";

  const lctx1 = labelCanvas1.getContext("2d");
  const lctx2 = labelCanvas2.getContext("2d");
  let labelDots1=[], labelDots2=[];

  function generateLabelDots(ctx, text, dotsArray, w, h, scale=1){
    dotsArray.length=0;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle="black"; ctx.fillRect(0,0,w,h);
    ctx.fillStyle="white";
    ctx.font=`800 ${24*scale}px Inter`;
    ctx.textAlign="center"; ctx.textBaseline="top";
    ctx.fillText(text, w/2, 0);

    const img=ctx.getImageData(0,0,w,h);
    ctx.clearRect(0,0,w,h);

    const density=0.38;
    const rMin=0.45*scale, rMax=1.1*scale, bleed=1.5*scale;

    for(let i=0;i<img.data.length;i+=4){
      const r=img.data[i], g=img.data[i+1], b=img.data[i+2];
      if(r>180&&g>180&&b>180&&Math.random()<density){
        const idx=i/4;
        const px=idx%w;
        const py=Math.floor(idx/w);
        dotsArray.push({
          baseX:px, baseY:py,
          r:rMin+Math.random()*(rMax-rMin),
          jitter:Math.random()*2000,
          bleed:Math.random()*bleed
        });
      }
    }
  }

  function animateLabels(){
    const t=performance.now()*0.0005;

    if(labelDots1.length){
      const g1 = computeGlitch(labelCanvas1.width, labelCanvas1.height);
      lctx1.globalAlpha = g1.flickerAlpha;
      lctx1.clearRect(0,0,labelCanvas1.width,labelCanvas1.height);

      for(let d of labelDots1){
        if (g1.flicker && Math.random() < 0.04) continue;

        const dx=Math.sin(t+d.jitter)*d.bleed;
        const dy=Math.cos(t+d.jitter)*d.bleed;

        const inBand = g1.bandTear && d.baseY > g1.bandY && d.baseY < (g1.bandY + g1.bandH);
        const tearShiftX = inBand ? g1.bandX : 0;

        lctx1.beginPath();
        lctx1.arc(
          d.baseX + dx + g1.globalJumpX + tearShiftX,
          d.baseY + dy,
          d.r,
          0,
          Math.PI*2
        );
        lctx1.fillStyle="white";
        lctx1.fill();
      }
      lctx1.globalAlpha = 1;
    }

    if(labelDots2.length){
      const g2 = computeGlitch(labelCanvas2.width, labelCanvas2.height);
      lctx2.globalAlpha = g2.flickerAlpha;
      lctx2.clearRect(0,0,labelCanvas2.width,labelCanvas2.height);

      for(let d of labelDots2){
        if (g2.flicker && Math.random() < 0.04) continue;

        const dx=Math.sin(t+d.jitter)*d.bleed;
        const dy=Math.cos(t+d.jitter)*d.bleed;

        const inBand = g2.bandTear && d.baseY > g2.bandY && d.baseY < (g2.bandY + g2.bandH);
        const tearShiftX = inBand ? g2.bandX : 0;

        lctx2.beginPath();
        lctx2.arc(
          d.baseX + dx + g2.globalJumpX + tearShiftX,
          d.baseY + dy,
          d.r,
          0,
          Math.PI*2
        );
        lctx2.fillStyle="white";
        lctx2.fill();
      }
      lctx2.globalAlpha = 1;
    }

    requestAnimationFrame(animateLabels);
  }
  animateLabels();

  function clearLabels(){
    labelDots1=[]; labelDots2=[];
    lctx1.clearRect(0,0,labelCanvas1.width,labelCanvas1.height);
    lctx2.clearRect(0,0,labelCanvas2.width,labelCanvas2.height);
    labelCanvas1.style.display="none";
    labelCanvas2.style.display="none";
  }

  function updateLabels(){
    clearLabels();
    if(choiceScreen.classList.contains("hidden")) return;

    let text1="", text2="";
    if(scene===1){ text1="go get coffee"; text2="make tea"; }
    if(scene===2){ text1="walk to school"; text2="go by metro"; }
    if(scene===3){ text1="go to a party"; text2="go to a party"; }
    if(scene===4){ text1="text a friend"; text2="ignore what's happening"; }

    const r1=btn1.getBoundingClientRect();
    const r2=btn2.getBoundingClientRect();
    if(r1.width<10||r2.width<10){
      requestAnimationFrame(updateLabels);
      return;
    }

    const labelH=46;
    labelCanvas1.style.display="block";
    labelCanvas2.style.display="block";
    labelCanvas1.width=r1.width; labelCanvas1.height=labelH;
    labelCanvas2.width=r2.width; labelCanvas2.height=labelH;

    const scale1=(scene===4)?phoneScale:1;

    generateLabelDots(lctx1,text1,labelDots1,labelCanvas1.width,labelCanvas1.height,scale1);
    generateLabelDots(lctx2,text2,labelDots2,labelCanvas2.width,labelCanvas2.height,1);
  }

  //------------------------------------------------------------
  // RATS (scene 3)
  //------------------------------------------------------------
  let movingRats=[];
  let ratFlickerInterval=null;
  let ratSeed=Date.now() & 0xffffffff;
  function ratRandom(){
    ratSeed=(ratSeed*1664525+1013904223)>>>0;
    return ratSeed/4294967296;
  }

  function spawnMovingRats(count){
    removeAllMovingRats();
    const sprites=[
      "buttons/rat.png","buttons/rat2.png","buttons/rat3.png",
      "buttons/rat4.png","buttons/rat5.png","buttons/rat7.png"
    ];

    for(let i=0;i<count;i++){
      const rat=document.createElement("img");
      rat.src=sprites[Math.floor(ratRandom()*sprites.length)];
      rat.className="moving-rat";
      rat.style.position="absolute";
      const scale=0.7+ratRandom()*0.6;
      rat.style.left=(ratRandom()*100)+"vw";
      rat.style.top =(ratRandom()*100)+"vh";
      rat.style.transform=`translate(-50%,-50%) scale(${scale})`;
      rat.style.opacity="1";
      rat.onclick=()=>handleChoice(1);

      choiceScreen.appendChild(rat);
      movingRats.push(rat);
    }

    if(ratFlickerInterval) clearInterval(ratFlickerInterval);
    ratFlickerInterval=setInterval(()=>{
      movingRats.forEach(r=>{
        if(ratRandom()<0.25){
          const hidden=ratRandom()<0.4;
          r.style.opacity= hidden ? "0" : (0.25+ratRandom()*0.5).toString();
        }
      });
    },220);
  }

  function removeAllMovingRats(){
    movingRats.forEach(r=>r.remove());
    movingRats=[];
    if(ratFlickerInterval) clearInterval(ratFlickerInterval);
    ratFlickerInterval=null;
  }

  //------------------------------------------------------------
  // SCENE 4 phone teleport
  //------------------------------------------------------------
  function freezeWrapsForScene4(){
    const r1=wrap1.getBoundingClientRect();
    const r2=wrap2.getBoundingClientRect();

    wrap1.style.position="absolute";
    wrap1.style.left=r1.left+"px";
    wrap1.style.top =r1.top +"px";

    wrap2.style.position="absolute";
    wrap2.style.left=r2.left+"px";
    wrap2.style.top =r2.top +"px";

    ignoreFrozenRect=btn2.getBoundingClientRect();
  }

  function teleportPhoneBeforeClick(e){
    if(scene!==4) return;

    if(phoneTeleportsRemaining>0){
      e.stopPropagation();
      phoneTeleportsRemaining--;
      phoneScale*=0.82;

      const ignoreRect=ignoreFrozenRect || btn2.getBoundingClientRect();
      const wrapRect=wrap1.getBoundingClientRect();
      const newW=wrapRect.width*phoneScale;
      const newH=wrapRect.height*phoneScale;

      const margin=10;
      const maxX=window.innerWidth-newW-margin;
      const maxY=window.innerHeight-newH-margin;

      let x=0,y=0,overlap=true,tries=0;
      while(overlap && tries<80){
        tries++;
        x=margin+Math.random()*Math.max(1,maxX-margin);
        y=margin+Math.random()*Math.max(1,maxY-margin);

        overlap=
          x<ignoreRect.right &&
          x+newW>ignoreRect.left &&
          y<ignoreRect.bottom &&
          y+newH>ignoreRect.top;
      }

      wrap1.style.left=x+"px";
      wrap1.style.top =y+"px";
      btn1.style.transform=`scale(${BUTTON_SCALE*phoneScale})`;

      updateLabels();
      return;
    }

    handleChoice(1);
  }

  //------------------------------------------------------------
  // FINAL OVERLAY (fixed for proper text/button placement)
//------------------------------------------------------------
  const finalOverlay = document.createElement("div");
  finalOverlay.id="final-overlay";
  Object.assign(finalOverlay.style,{
    position:"fixed", inset:0, background:"black", zIndex:999999,
    display:"none", alignItems:"center", justifyContent:"center",
    flexDirection:"column", gap:"28px", padding:"6vh 6vw",
    textAlign:"center", fontFamily:"Inter, sans-serif",
  });
  document.body.appendChild(finalOverlay);

  const finalCanvas=document.createElement("canvas");
  const finalCtx=finalCanvas.getContext("2d");
  finalOverlay.appendChild(finalCanvas);

  const finalBtnCanvas=document.createElement("canvas");
  const finalBtnCtx=finalBtnCanvas.getContext("2d");
  finalOverlay.appendChild(finalBtnCanvas);
  finalBtnCanvas.style.cursor="pointer";
  finalBtnCanvas.style.marginTop="10px";

  function resizeFinalCanvas(){
    const wVis = Math.round(window.innerWidth * 0.92);
    const hVis = Math.round(window.innerHeight * 0.50);

    // Keep CSS and internal canvas size in sync (no devicePixelRatio scaling)
    finalCanvas.style.width  = wVis + "px";
    finalCanvas.style.height = hVis + "px";
    finalCanvas.width  = wVis;
    finalCanvas.height = hVis;
    finalCtx.setTransform(1,0,0,1,0,0);

    const bW = Math.round(window.innerWidth * 0.6);
    finalBtnCanvas.style.width  = bW + "px";
    finalBtnCanvas.style.height = "110px";
    finalBtnCanvas.width  = bW;
    finalBtnCanvas.height = 110;
    finalBtnCtx.setTransform(1,0,0,1,0,0);
  }
  resizeFinalCanvas();

  window.addEventListener("resize", () => {
    resizeFinalCanvas();
    if (finalOverlay.style.display === "flex") regenerateFinalFromCurrent();
  });
  document.addEventListener("fullscreenchange", () => {
    resizeFinalCanvas();
    if (finalOverlay.style.display === "flex") regenerateFinalFromCurrent();
  });

  const FINAL_FONT_PX=44, FINAL_LINE_H=58;
  const FINAL_DENSITY=0.36, FINAL_RADIUS_MIN=0.7, FINAL_RADIUS_MAX=1.9, FINAL_MAX_BLEED=2.4;
  const BTN_DENSITY=0.42, BTN_RADIUS_MIN=0.8, BTN_RADIUS_MAX=2.1, BTN_MAX_BLEED=2.0, BTN_FONT_PX=36;

  let finalDots=[], finalAnimId=null, finalTypingInterval=null;
  let btnDots=[], btnHitbox=null, btnLabel="", btnHover=false;

  let finalCurrentText = "";
  let finalStepIndex = 0;

  const finalSteps=[
    { text:"you just spent the day in the body of someone who experiences derealization",
      button:"what is derealization?", next:1 },
    { text:"Derealization is a feeling of being detached from your surroundings without changes in awareness or consciousness",
      button:"next", next:2 },
    { text:"It can be caused by psychiatric disorders, drug use, or stress, and may need medical evaluation if it happens repeatedly or causes distress.",
      button:"next", next:3 },
    { text:"if you think you suffer from derealization, ask for help\n\nif you know somebody who suffers from derealization, ask them if they need you to help them through the process of getting professional help",
      button:"start over", next:"restart" }
  ];

  function hideFinalOverlay(){
    finalOverlay.style.display="none";
    stopFinalAnimations();
  }
  function stopFinalAnimations(){
    if(finalAnimId) cancelAnimationFrame(finalAnimId);
    finalAnimId=null;
    if(finalTypingInterval) clearInterval(finalTypingInterval);
    finalTypingInterval=null;
    finalDots=[]; btnDots=[]; btnHitbox=null;
    finalCtx.clearRect(0,0,finalCanvas.width,finalCanvas.height);
    finalBtnCtx.clearRect(0,0,finalBtnCanvas.width,finalBtnCanvas.height);
  }

  function showFinalOverlay(step){
    stopFinalAnimations();
    finalOverlay.style.display="flex";
    finalStepIndex = step;

    const {text,button,next}=finalSteps[step];
    btnLabel=button;
    generateButtonDots(btnLabel);

    finalBtnCanvas.onclick=()=>{
      if(next==="restart"){
        hideFinalOverlay();
        scene=1;
        startScreen.style.display="block";
        showHand(); // main visible sur start
        return;
      }
      showFinalOverlay(next);
    };

    startFinalTypewriter(text);
    animateFinalDotsAndButton();

    showHand(); // main visible sur final
  }

  function regenerateFinalFromCurrent() {
    generateFinalDotsFromText(finalCurrentText);
    generateButtonDots(btnLabel);
  }

  function wrapTextLines(ctx,text,maxWidth){
    const paragraphs=text.split("\n");
    const lines=[];
    for(let p of paragraphs){
      if(p.trim()===""){ lines.push(""); continue; }
      const words=p.split(" ");
      let line="";
      for(let w of words){
        const test=line?line+" "+w:w;
        if(ctx.measureText(test).width>maxWidth && line){
          lines.push(line); line=w;
        } else line=test;
      }
      if(line) lines.push(line);
    }
    return lines;
  }

  function generateFinalDotsFromText(sampleText){
    finalCurrentText = sampleText;
    finalDots=[];
    const wVis = finalCanvas.width;
    const hVis = finalCanvas.height;
    finalCtx.clearRect(0,0,wVis,hVis);

    finalCtx.fillStyle="black";
    finalCtx.fillRect(0,0,wVis,hVis);

    finalCtx.fillStyle="white";
    finalCtx.textAlign="center";
    finalCtx.textBaseline="top";
    finalCtx.font=`700 ${FINAL_FONT_PX}px Inter`;

    const maxWidth=wVis*0.92;
    const lines=wrapTextLines(finalCtx,sampleText,maxWidth);

    const totalH = lines.length * FINAL_LINE_H;
    const startY = (hVis - totalH) / 2;

    lines.forEach((ln,i)=>{
      finalCtx.fillText(ln, wVis/2, startY+i*FINAL_LINE_H);
    });

    const img=finalCtx.getImageData(0,0,wVis,hVis);
    finalCtx.clearRect(0,0,wVis,hVis);

    for(let i=0;i<img.data.length;i+=4){
      const r=img.data[i],g=img.data[i+1],b=img.data[i+2];
      if(r>180&&g>180&&b>180&&Math.random()<FINAL_DENSITY){
        const idx=i/4;
        const x=idx%wVis;
        const y=Math.floor(idx/wVis);
        finalDots.push({
          baseX:x, baseY:y,
          r:FINAL_RADIUS_MIN+Math.random()*(FINAL_RADIUS_MAX-FINAL_RADIUS_MIN),
          jitter:Math.random()*2000,
          bleed:Math.random()*FINAL_MAX_BLEED
        });
      }
    }
  }

  function startFinalTypewriter(fullText){
    let current="", i=0;
    generateFinalDotsFromText("");

    if(finalTypingInterval) clearInterval(finalTypingInterval);
    finalTypingInterval=setInterval(()=>{
      current+=fullText[i];
      i++;
      generateFinalDotsFromText(current);

      if(i>=fullText.length){
        clearInterval(finalTypingInterval);
        finalTypingInterval=null;
      }
    },45);
  }

  function generateButtonDots(label){
    btnDots=[];
    const wVis = finalBtnCanvas.width;
    const hVis = finalBtnCanvas.height;
    finalBtnCtx.clearRect(0,0,wVis,hVis);
    finalBtnCtx.fillStyle="black";
    finalBtnCtx.fillRect(0,0,wVis,hVis);

    finalBtnCtx.fillStyle="white";
    finalBtnCtx.textAlign="center";
    finalBtnCtx.textBaseline="middle";
    finalBtnCtx.font=`800 ${BTN_FONT_PX}px Inter`;

    const cx=wVis/2;
    const cy=hVis/2;
    const labelText = label.toUpperCase();
    finalBtnCtx.fillText(labelText,cx,cy);

    const metrics=finalBtnCtx.measureText(labelText);
    btnHitbox={
      x:cx-metrics.width/2-24,
      y:cy-BTN_FONT_PX/2-14,
      w:metrics.width+48,
      h:BTN_FONT_PX+28
    };

    const img=finalBtnCtx.getImageData(0,0,wVis,hVis);
    finalBtnCtx.clearRect(0,0,wVis,hVis);

    for(let i=0;i<img.data.length;i+=4){
      const r=img.data[i],g=img.data[i+1],b=img.data[i+2];
      if(r>180&&g>180&&b>180&&Math.random()<BTN_DENSITY){
        const idx=i/4;
        const x=idx%wVis;
        const y=Math.floor(idx/wVis);
        btnDots.push({
          baseX:x, baseY:y,
          r:BTN_RADIUS_MIN+Math.random()*(BTN_RADIUS_MAX-BTN_RADIUS_MIN),
          jitter:Math.random()*2000,
          bleed:Math.random()*BTN_MAX_BLEED
        });
      }
    }
  }

  finalBtnCanvas.addEventListener("mousemove",(e)=>{
    if(!btnHitbox) return;
    const rect=finalBtnCanvas.getBoundingClientRect();
    const x=e.clientX-rect.left;
    const y=e.clientY-rect.top;
    btnHover= x>=btnHitbox.x && x<=btnHitbox.x+btnHitbox.w &&
              y>=btnHitbox.y && y<=btnHitbox.y+btnHitbox.h;
    finalBtnCanvas.style.cursor=btnHover?"pointer":"default";
  });

  function animateFinalDotsAndButton(){
    const flicker=Math.random()<0.06;
    const flickerAlpha=flicker?0.8:1.0;

    const globalJump=Math.random()<0.03;
    const globalJumpX=globalJump?(Math.random()*2-1)*30:0;

    const bandTear=Math.random()<0.04;
    const bandY=bandTear?Math.random()*finalCanvas.height:0;
    const bandH=bandTear?(20+Math.random()*90):0;
    const bandX=bandTear?(Math.random()*2-1)*110:0;

    const wVis = finalCanvas.width;
    const hVis = finalCanvas.height;

    finalCtx.globalAlpha=flickerAlpha;
    finalCtx.fillStyle="black";
    finalCtx.fillRect(0,0,wVis,hVis);

    const t=performance.now()*0.0006;
    for(let d of finalDots){
      if(flicker && Math.random()<0.04) continue;
      const dx=Math.sin(t+d.jitter)*d.bleed;
      const dy=Math.cos(t+d.jitter)*d.bleed;

      const inBand=bandTear && d.baseY>bandY && d.baseY<(bandY+bandH);
      const tearShiftX=inBand?bandX:0;

      finalCtx.beginPath();
      finalCtx.arc(d.baseX+dx+globalJumpX+tearShiftX, d.baseY+dy, d.r, 0, Math.PI*2);
      finalCtx.fillStyle=(Math.random()<0.012)?"#ddd":"white";
      finalCtx.fill();
    }
    finalCtx.globalAlpha=1.0;

    const wbVis = finalBtnCanvas.width;
    const hbVis = finalBtnCanvas.height;

    finalBtnCtx.globalAlpha=flickerAlpha;
    finalBtnCtx.fillStyle="black";
    finalBtnCtx.fillRect(0,0,wbVis,hbVis);

    const bt=performance.now()*0.0007;
    const btnJump=globalJump?globalJumpX*0.35:0;
    for(let d of btnDots){
      if(flicker && Math.random()<0.04) continue;
      const lift=btnHover?1.7:1.0;
      const ddx=Math.sin(bt+d.jitter)*d.bleed*lift;
      const ddy=Math.cos(bt+d.jitter)*d.bleed*lift;

      finalBtnCtx.beginPath();
      finalBtnCtx.arc(d.baseX+ddx+btnJump, d.baseY+ddy, d.r, 0, Math.PI*2);
      finalBtnCtx.fillStyle=(Math.random()<0.01)?"#ddd":"white";
      finalBtnCtx.fill();
    }
    finalBtnCtx.globalAlpha=1.0;

    finalAnimId=requestAnimationFrame(animateFinalDotsAndButton);
  }

  //------------------------------------------------------------
  // DEBUG MODE (d)
  //------------------------------------------------------------
  let debugMode=false;
  const debugOverlay=document.createElement("div");
  Object.assign(debugOverlay.style,{
    position:"fixed", top:"10px", left:"10px",
    padding:"10px 12px", background:"rgba(0,0,0,0.8)",
    color:"white", fontFamily:"Inter, sans-serif",
    fontSize:"12px", zIndex:"99999", borderRadius:"6px",
    display:"none", pointerEvents:"auto"
  });
  debugOverlay.innerHTML=`
    <div style="margin-bottom:6px; font-weight:600;">DEBUG MODE</div>
    <div style="margin-bottom:6px;">Jump to screen:</div>
  `;
  [1,2,3,4].forEach(s=>{
    const b=document.createElement("button");
    b.textContent="Scene "+s;
    Object.assign(b.style,{
      marginRight:"4px", marginBottom:"4px",
      padding:"4px 6px", border:"1px solid #555",
      background:"#111", color:"white",
      cursor:"pointer", fontSize:"11px"
    });
    b.onclick=()=>debugJumpToScene(s);
    debugOverlay.appendChild(b);
  });
  const fbtn=document.createElement("button");
  fbtn.textContent="Final Screen";
  Object.assign(fbtn.style,{
    marginRight:"4px", marginBottom:"4px",
    padding:"4px 6px", border:"1px solid #555",
    background:"#111", color:"white",
    cursor:"pointer", fontSize:"11px"
  });
  fbtn.onclick=()=>debugJumpToFinal();
  debugOverlay.appendChild(fbtn);
  document.body.appendChild(debugOverlay);

  window.addEventListener("keydown",(e)=>{
    if(e.key==="d"||e.key==="D"){
      debugMode=!debugMode;
      debugOverlay.style.display=debugMode?"block":"none";
    }
  });

  function debugJumpToScene(target){
    hideFinalOverlay();
    scene=target;
    startScreen.style.display="none";
    video.pause(); video.removeAttribute("src"); video.load();
    choiceScreen.classList.remove("hidden");
    showChoices();
  }
  function debugJumpToFinal(){
    startScreen.style.display="none";
    choiceScreen.classList.add("hidden");
    clearLabels();
    video.pause(); video.removeAttribute("src"); video.load();
    showFinalOverlay(0);
  }

  //------------------------------------------------------------
  // PLAYBACK
  //------------------------------------------------------------
  function playVideo(path) {
    choiceScreen.classList.add("hidden");
    clearLabels();
    video.classList.remove("show");

    wrap1.style.position="relative";
    wrap2.style.position="relative";
    wrap1.style.left=wrap1.style.top="";
    wrap2.style.left=wrap2.style.top="";

    video.src = path;
    video.oncanplay = () => video.classList.add("show");

    hideHand(); 

    const p = video.play();
    if (p && p.catch) p.catch(err => console.warn("play() blocked:", err));
  }

  function playIntro() {
    phoneTeleportsRemaining = 3;
    phoneScale = 1;
    ignoreFrozenRect = null;
    removeAllMovingRats();

    playVideo(sceneVideos[scene][0]);
    video.onended = onIntroFinished;
  }

  function onIntroFinished() {
    if (scene <= 4) showChoices();
    else if (scene < 5) nextScene();   // <-- scene 5 va au final
    else {
      video.pause();
      video.removeAttribute("src");
      video.load();
      showFinalOverlay(0);
    }
  }

  function showChoices() {
    hideFinalOverlay();
    choiceScreen.classList.remove("hidden");
    showHand(); // 👈 main visible sur choix

    btn1.onclick = () => handleChoice(1);
    btn2.onclick = () => handleChoice(2);

    btn1.className = "choice-btn";
    btn2.className = "choice-btn";
    btn1.style = "";
    btn2.style = "";

    btn1.style.transform = `scale(${BUTTON_SCALE})`;
    btn2.style.transform = `scale(${BUTTON_SCALE})`;

    if (scene === 1) {
      btn1.src = "buttons/coffee.png";
      btn2.src = "buttons/tea.png";
      btn1.classList.add("pixelated");
      btn2.classList.add("pixelated");

    } else if (scene === 2) {
      btn1.src = "buttons/walk.png";
      btn2.src = "buttons/metro.png";

    } else if (scene === 3) {
      btn1.src = "buttons/rat3.png";
      btn2.src = "buttons/rat7.png";
      spawnMovingRats(150);

    } else if (scene === 4) {
      btn1.src = "buttons/phone.png";
      btn2.src = "buttons/ignore.png";

      phoneTeleportsRemaining=3;
      phoneScale=1;
      ignoreFrozenRect=null;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          freezeWrapsForScene4();
          btn1.onclick = teleportPhoneBeforeClick;
          updateLabels();
        });
      });
    }

    requestAnimationFrame(updateLabels);
  }

  function handleChoice(choice) {
    let path;
    if (scene === 1 || scene === 2) path = sceneVideos[scene][choice];
    else if (scene === 3) path = sceneVideos[3][1];
    else if (scene === 4) path = sceneVideos[4][choice];

    playVideo(path);
    video.onended = () => nextScene();
  }

  function nextScene() {
    scene++;
    if (scene <= 5) playIntro();
  } 

});