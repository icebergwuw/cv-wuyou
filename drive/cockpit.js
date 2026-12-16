(() => {
  const t = (zh,en) => document.documentElement.lang.startsWith('en') ? en : zh;
  const glyphs = {
    expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    close:'M5 5l14 14M5 19L19 5',
    play:'M6 4l13 8-13 8Z', stop:'M5 5h14v14H5Z', pause:'M8 5v14m8-14v14',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m-5 0 5-5',
    undo:'M4 5v6h6M4 11a8.5 8.5 0 1 1 2 7',
    home:'M3 11l9-8 9 8v9H3ZM9 20v-7h6v7',
    car:'M3 16V11l2-2 2-5h10l2 5 2 2v5H3ZM5 16v3m14-3v3M5 9h14m-13 4h2m8 0h2',
    fan:'M12 10C9 9 6 6 8 4s8-2 8 1l-3 5m1 2c1-3 5-5 6-3s2 8-1 8l-5-4m-2 1c3 1 5 5 3 6s-8 2-8-1l4-5m-1-2c-1 3-5 5-6 3S2 7 5 7l5 4m0 1a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    music:'M9 17V6l11-2v11M9 10l11-2M9 17a3 2.6 0 1 1-6 0a3 2.6 0 1 1 6 0m11-2a3 2.6 0 1 1-6 0a3 2.6 0 1 1 6 0',
    wind:'M2 8h11a3 3 0 1 0-3-3M3 12h16a2.5 2.5 0 1 0-2-4M2 16h10a3 3 0 1 1-3 3',
    bars:'M4 19v-3m5 3v-7m5 7V8m5 11V4',
    bolt:'M14 2L5 14h6l-1 8 9-13h-6Z',
    pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M9 10a3 3 0 1 1 6 0a3 3 0 1 1-6 0',
    arrow:'M3 10L21 3l-7 18-3-8Z',
    turn:'M18 21v-9q0-5-5-5H4m5-5-5 5 5 5',
    grid:'M4 4h6v6H4Zm10 0h6v6h-6ZM4 14h6v6H4Zm10 0h6v6h-6Z',
    seat:'M6 3v4l2 8q0 2 3 2h8v3H9q-3 0-4-3L3 4Zm6 8q-2-2 0-4m4 4q-2-2 0-4m4 4q-2-2 0-4',
    wifi:'M2 9q10-9 20 0M5 13q7-6 14 0m-11 4q4-4 8 0m-4 3h.1',
    mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0ZM5 11a7 7 0 1 0 14 0M12 18v3',
    audio:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4'
  };
  function icon(name) {
    const fill = ['play','stop','arrow','bolt'].includes(name) ? 'currentColor' : 'none';
    return `<svg class="ci" aria-hidden="true" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
  }
  const approach = 'M201 496L286 472Q295 470 293 461L271 371';
  const trunk = approach+'Q269 361 279 359L367 335Q378 332 375 321L367 290';
  const routes = [trunk+'L346 202Q344 193 334 196L310 202',trunk+'Q365 280 375 277L564 228L628 211'];
  const viaShop = 'L628 211L724 303L759 315Q768 318 769 327L781 478Q781 484 773 486L661 522L519 555';
  // Both routes share the approach, the river crossing and the home destination.
  const salonDetour = approach+'L228 235Q225 225 235 222L334 196Q344 193 346 203L365 270Q367 279 375 277';
  const homeLeg = 'L564 228L628 211L724 303';
  const homeRoute = trunk+'Q365 280 375 277'+homeLeg;
  const labels = [
    [9,35,'南山公园','Park','park'],[41,20,'江北区','Jiangbei'],[66,60,'滨江路','Riverside Rd','angle'],
    [75,50,'嘉 陵 江','Jialing River','river'],[43,73,'北城路','Beicheng Rd','road'],
    [21,17,'新城大道','Xincheng Ave'],[56,79,'观音桥','Guanyinqiao'],[13,67,'建新西路','Jianxin Rd','road'],
    [85,28,'滨江公园','River Park','park'],[86,65,'渝中区','Yuzhong'],[31,52,'华新街','Huaxin'],
    [57,33,'北滨一路','Beibin Rd','road'],[12,54,'大石坝','Dashiba'],[70,15,'石门大桥','Shimen Bridge']
  ];
  let active = null;
  const synth = window.speechSynthesis;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paths = [[38.75,31.56],[78.5,32.97],[64.88,86.72]];

  function create(root,scene,options={}) {
    const compact = !options.standalone;
    const comparison = root.closest('.example')?.querySelector('.comparison');
    let after=!comparison || motion.matches;
    const player = document.createElement('div');
    player.className='voice-player';
    root.append(player);
    const isFood = scene==='battery', isTasks = scene==='priority', isRoutine = scene==='routine';
    const isSalon = scene==='intent';
    const salon = () => t('江北发艺','North Salon');
    const salonQuestion = () => t('回家路上有家江北发艺，评分4.7，多开3分钟。要顺路去吗？','North Salon is rated 4.7 and adds 3 minutes on the way home. Stop there?');
    let variant = isTasks && after ? 1 : 0;
    let soc = isFood ? options.soc || 15 : 73;
    let state, sound = false, timer, running = false, ignored = false;
    let entrance, paused=false, visible=true, pending;
    const foodIndex = () => after && soc<=20 ? 1 : 0;
    const query = () => isTasks ? t('车里很闷，放点轻音乐，导航去解放碑','It’s stuffy. Play soft music and take me to Jiefangbei')
      : isFood ? t('我想吃火锅','I’d like hotpot')
      : isRoutine ? ''
      : variant ? t('找家理发店','Find a salon') : t('头发长了','My hair’s getting long');
    function places() {
      if (isRoutine) return [t('江北小学','School'),t('滨江生鲜','Market'),t('家','Home')];
      if (isTasks) return ['',t('解放碑','Jiefangbei')];
      if (isSalon) return [salon(),t('家','Home')];
      return [t('山城老火锅','Hill Hotpot'),t('江畔火锅','River Hotpot')];
    }
    function shell() {
      player.innerHTML = `<div class="car-screen">
        <div class="car-map">
          ${labels.map(([x,y,zh,en,cls=''])=>`<span class="${cls}" style="left:${x}%;top:${y}%">${t(zh,en)}</span>`).join('')}
          <svg class="car-route" aria-hidden="true" viewBox="0 0 800 640" preserveAspectRatio="none">
            <g fill="none" stroke-linecap="round" stroke-linejoin="round">
              <path stroke="white" stroke-width="14"/><path stroke="#1364f2" stroke-width="8"/>
            </g>
          </svg>
          <div class="car-position"></div><div class="car-pins"></div>
          <div class="car-north">N<span></span></div>
          <div class="car-scale">200 m</div>
        </div>
        <div class="car-hud"></div>
        <div class="car-voice" aria-hidden="true"><i class="orb"></i><span></span></div>
        <div class="car-layer"></div><div class="car-dock"></div>
      </div>
      <div class="demo-controls">
        <button data-op="play"></button>
        ${isRoutine ? '' : '<div class="mode-pair"></div>'}
        <button data-op="sound"></button>
        ${compact ? '<button data-op="expand"></button>' : ''}
      </div>
      <div class="car-caption" role="status" aria-atomic="true">
        <div class="driver-line" hidden><b>${t('驾驶者','Driver')}</b><span></span></div>
        <div class="reply-line"><b></b><span></span></div>
      </div>`;
      const modes = isTasks ? [t('按语序','As spoken'),t('导航优先','Route first')] :
        isFood ? ['15%','80%'] : [t('头发长了','Indirect'),t('找理发店','Direct')];
      if (!isRoutine) get('.mode-pair').innerHTML = modes.map((label,i)=>`<button data-op="mode" data-variant="${i}">${label}</button>`).join('');
      if (comparison && isTasks) {
        get('.mode-pair').classList.add('task-sequence');
        get('.mode-pair').replaceChildren();
      }
      if (isFood) {
        const slider=document.createElement('input');
        Object.assign(slider,{id:'soc',type:'range',min:5,max:100,step:1});
        slider.setAttribute('aria-label',t('剩余电量','Battery level'));
        slider.oninput=()=>charge(Number(slider.value));
        get('.mode-pair').prepend(slider);
      }
      get('[data-op=sound]').disabled=!synth;
      tools();
    }
    function get(css) {return player.querySelector(css)}
    function toggleStage(stage) {
      stop();
      after=stage===1;
      if (isSalon) variant=0;
      ignored=false;
      if (isTasks) variant=stage;
      get('.car-screen').scrollIntoView({block:'nearest',behavior:'instant'});
      play(!isSalon);
    }
    function compareClick(event) {
      const choice=event.target.closest('button[data-stage]');
      if (choice) toggleStage(Number(choice.dataset.stage));
    }
    comparison?.addEventListener('click',compareClick);
    function tools() {
      if (comparison) {
        const modal=player.closest('dialog');
        for (const group of [comparison,modal]) {
          group?.querySelectorAll('[data-stage]').forEach(el=>{
            el.setAttribute('aria-pressed',Number(el.dataset.stage)===Number(after));
          });
        }
      }
      const button = (op,image,label,visible=false) => {
        const el=get('[data-op='+op+']');
        if (!el) return;
        el.title=label;
        el.setAttribute('aria-label',label);
        el.innerHTML=icon(image)+(visible ? '<span>'+label+'</span>' : '');
      };
      if (comparison) {
        const label=paused?t('继续轮播','Resume comparison'):running?t('暂停轮播','Pause comparison'):t('播放对比','Play comparison');
        const stage=after?'After':'Before';
        button('play',running&&!paused?'pause':'play',label+' · '+stage);
        get('[data-op=play]').innerHTML+='<span class="current-stage">'+stage+'</span>';
        player.dataset.stageName=stage;
      } else button('play',running?'stop':'play',running?t('停止','Stop'):t('播放演示','Play'),true);
      button('sound',sound?'sound':'mute',sound?t('关闭语音播报','Mute voice'):t('开启语音播报','Enable speech'));
      get('[data-op=sound]').setAttribute('aria-pressed',sound);
      button('expand','expand',t('放大演示','Expand demo'));
      player.querySelectorAll('.mode-pair button[data-variant]').forEach((btn,i)=>{
        btn.setAttribute('aria-pressed',isFood ? [15,80][i]===soc : i===variant);
      });
      if (isFood) {
        const slider=get('#soc');
        slider.value=soc;
        slider.setAttribute('aria-valuetext',soc+'%');
        options.onCharge?.(soc);
      }
      if (isRoutine) {
        if (ignored && compact) button('play','undo',t('重置','Reset'),true);
      }
    }

    function hud() {
      const moving = isSalon || state.route != null;
      const hour = isRoutine ? '17:30' : '18:26';
      get('.car-hud').innerHTML=`<div><strong>${moving?'32':'0'}</strong><small>km/h</small><b>${moving?'D':'P'}</b><i>READY</i></div>
        <div>${icon('bars')}${icon('wifi')}<span class="gauge ${soc<=20?'low':''}" style="--soc:${soc}%"></span>${soc}% <b>${hour}</b></div>`;
    }
    function dock() {
      const on = state.music, air = state.air;
      get('.car-dock').innerHTML = `<div>${icon('home')}</div>
        <div class="now-playing ${on?'enabled':''}"><span>${icon('music')}</span>${on?t('轻音乐','Soft piano'):t('音乐','Music')}${on?'<i></i><i></i><i></i>':''}</div>
        <div class="climate ${air?'enabled':''}">${icon('car')}${icon('grid')}<span>‹ &nbsp;22.5°&nbsp; ›</span>${icon('fan')}${icon('wind')}${icon('seat')}</div>
        <div>${icon('mic')}${icon('sound')}</div>`;
    }
    function drawRoute() {
      const r = state.route;
      const via = state.view==='via';
      const path = isSalon ? (via ? salonDetour+homeLeg : homeRoute)
        : r == null ? '' : isRoutine ? routes[0]+'L344 193L365 280'+viaShop : routes[r];
      const line = get('.car-route');
      if (line.dataset.path===path) return;
      line.dataset.path=path;
      line.querySelectorAll('path').forEach(el=>el.setAttribute('d',path));
      line.classList.remove('tracing');
      if (path) { line.getBoundingClientRect();line.classList.add('tracing') }
      const stops = isSalon ? (via ? [0,1] : [1]) : isRoutine ? [0,1,2] : [r];
      const points = isSalon ? [[43,30.16],[90.5,47.34]] : paths;
      get('.car-pins').innerHTML = path ? stops.map(i=>`<span style="left:${points[i][0]}%;top:${points[i][1]}%">${places()[i]}</span>`).join('') : '';
    }
    function voice(phrase,phase) {
      const box=get('.car-voice');
      box.dataset.phase=phase;
      box.hidden=!phrase && phase!=='listening';
      box.title=phrase;
      box.classList.toggle('long-query',phrase.length>36);
      box.lastChild.textContent=phrase;
      box.lastChild.classList.toggle('rolling',box.lastChild.scrollWidth>box.lastChild.clientWidth);
      box.lastChild.scrollLeft=box.lastChild.scrollWidth;
    }
    function caption(message,role,request='') {
      const driver=get('.driver-line'),line=get('.reply-line');
      driver.hidden=!request;
      driver.querySelector('span').textContent=request;
      line.dataset.role=role;
      line.querySelector('b').textContent=role==='assistant' ? t('语音助手','Assistant') :
        role==='driver' ? t('驾驶者','Driver') : t('状态','Status');
      line.querySelector('span').textContent=message;
    }
    function speakReply() {
      const reply=get('.reply-line[data-role=assistant] span');
      if (!reply) return;
      const message=reply.textContent;
      if (!sound || !message || !synth) return;
      if (active && active!==api) active.stop();
      active=api;
      synth.cancel();
      const utterance=new SpeechSynthesisUtterance(message);
      utterance.lang=t('zh-CN','en-GB');
      utterance.rate=1.08;
      synth.speak(utterance);
    }
    function card(title,body) {
      const prompt=state.view==='plan';
      return `<div class="voice-sheet"><div class="sheet-head"><b>${prompt?'<i class="orb" aria-hidden="true"></i>':''}${title}</b><button data-op="dismiss" aria-label="${t('关闭','Close')}">${icon('close')}</button></div>${body}</div>`;
    }
    function suggestions() {
      const names=places();
      const data=[
        ['4.9','3.2 km',t('无充电桩','No charger')],
        ['4.8','3.6 km',t('停车场可充电','EV parking')]
      ];
      const order=isFood && foodIndex()===1 ? [1,0] : [0,1];
      const rows=order.map((i,j)=>{
        const [rating,distance,note]=data[i];
        return `<button class="poi" data-op="choose" data-index="${i}">
          <span class="poi-id">${j+1}</span><span class="poi-body">
            <b>${names[i]} ${!j && isFood ? '<em>'+t('推荐','Top pick')+'</em>':''}</b>
            <small>${rating} ★ · ${distance} ${isFood&&!after?'':'· '+(i && isFood?icon('bolt'):'')+note}</small>
          </span>${icon('arrow')}</button>`;
      }).join('');
      return card(isFood?t('附近的火锅店','Nearby hotpot'):t('附近的理发店','Nearby salons'),rows);
    }
    function homeGuidance() {
      const via=state.view==='via';
      const eta=via ? t('回家 · 15 分钟','Home · 15 min') : t('回家 · 12 分钟','Home · 12 min');
      const guidance=`<div class="guidance home-guidance">
        <div>${icon('turn')}<strong>180<small> m</small></strong></div>
        <b>${t('左转进入北城路','Left onto Beicheng Rd')}</b>
        <div class="eta">${icon('home')}${eta}</div>
      </div>`;
      if (state.view!=='ask') return guidance;
      return guidance+`<div class="voice-sheet salon-stop">
        <div class="sheet-head"><b>${salon()}</b><span>★ 4.7</span></div>
        <div class="stop-detail">${t('营业中 · 沿途 · 多开 3 分钟','Open · On the way · +3 min')}</div>
        <div class="sheet-actions">
          <button data-op="add-salon">${t('添加途经点','Add stop')}</button>
          <button data-op="dismiss">${t('不用了','No thanks')}</button>
        </div>
      </div>`;
    }
    function sheet() {
      if (isSalon) return homeGuidance();
      if (state.view==='manual') {
        const steps=[t('添加江北小学','Add school'),t('添加滨江生鲜','Add market'),t('导航回家','Add home & go')];
        const added=places().slice(0,state.count).join(' → ');
        return `<div class="guidance manual-stops">
          <b>${added||t('规划路线','Plan a route')}</b>
          <button data-op="add-stop">＋ ${steps[state.count]}</button></div>`;
      }
      if (state.view==='list') return suggestions();
      if (state.view==='plan') return card(t('下班行程建议','Suggested route home'),
        `<div class="plan">${places().join(' → ')}</div>
        <div class="sheet-actions"><button data-op="choose" data-index="0">${t('开始导航','Start route')}</button>
        <button data-op="dismiss">${t('今天不用','Not today')}</button></div>`);
      if (state.route != null) {
        const dist = isRoutine ? '8.2' : isTasks?'4.2':['3.2','3.6'][state.route];
        const minutes=isRoutine?25:isTasks?12:state.route?11:9;
        return `<div class="guidance">
          <div>${icon('turn')}<strong>${isTasks?'320':'180'}<small> m</small></strong></div>
          <b>${t('左转进入北城路','Left onto Beicheng Rd')}</b>
          <div class="eta">${dist} km · ${minutes} ${t('分钟','min')}</div>
          <button data-op="back">${icon('undo')}${isTasks?t('结束导航','End route'):t('重新选择','Change')}</button></div>`;
      }
      return '';
    }
    function bubble(message) {
      return `<div class="car-tts">${icon('audio')}<span class="${state.view==='ask'?'salon-question':'tts-text'}" aria-hidden="true">${message}</span></div>`;
    }
    function render(message,{role='assistant',request='',speak=false,phase='reply'}={}) {
      hud();dock();drawRoute();voice(request,phase);
      if (comparison && isTasks) {
        const route=t('导航','Route'),air=t('通风','Air'),music=t('音乐','Music');
        const actions=after?[[route,state.route!=null],[air+' + '+music,state.air]]:[[air,state.air],[music,state.music],[route,state.route!=null]];
        get('.task-sequence').innerHTML=actions.map(([name,done])=>`<span class="${done?'done':''}">${name}</span>`).join('<i>→</i>');
      }
      get('.car-layer').innerHTML=sheet()+(role==='assistant' && message ? bubble(message) : '');
      caption(message,role,request);
      if (speak) speakReply();
    }
    const tripConfirmation = () => t('已开始导航，先去江北小学，再去滨江生鲜，最后回家。','Starting navigation to school, then the market and home.');
    function addSalon(request='') {
      state.view='via';
      render(t('已添加江北发艺为途经点。','North Salon added as a stop on your way home.'),{request,speak:true});
    }
    function navigate(i,request='') {
      state.view='nav';state.route=i;
      const dest=places()[i];
      const confirmation=isRoutine ? tripConfirmation()
        :t('正在前往'+dest+'。','Heading to '+dest+'.');
      render(confirmation,{request,speak:true});
    }
    function finish(speak=false,request=query(),continueDialogue=false) {
      running=continueDialogue;state={};tools();
      let message;
      if (isTasks) {
        state={air:true,music:true,route:1};
        message=variant ? t('已为你导航到解放碑，通风和轻音乐已开启。','Heading to Jiefangbei. Air and music are on.')
          : t('已开启通风。已播放轻音乐。开始导航到解放碑。','Ventilation on. Playing music. Starting navigation to Jiefangbei.');
      } else if (isRoutine) {
        if (!after) {
          state={view:'manual',count:0};
          render(t('未发起导航。请逐个添加行程地点。','No route planned. Add each stop manually.'),{role:'status'});
          return;
        }
        if (ignored) {
          render(t('今天不再提醒。','Muted for today.'),{role:'status'});return;
        }
        state.view='plan';
        message=t('今天也先去接孩子，再买菜回家吗？','Would you like to pick up your child and get groceries on the way home today?');
      } else if (isSalon) {
        if (!after && !variant) {
          render(t('换个新发型，心情也会不一样。','A new hairstyle can be a nice change.'),{request,speak});
          return;
        }
        state.view='ask';
        message=salonQuestion();
      } else {
        state.view='list';
        message=!after ? t('推荐山城老火锅，距离三点二公里，评分四点九。','Hill Hotpot is 3.2 kilometres away with a rating of 4.9.')
          :foodIndex() ? t('电量偏低，推荐江畔火锅。多开四百米，吃饭时可以充电。','Battery low. River Hotpot is 400 metres further, with charging while you eat.')
          :t('推荐山城老火锅，近四百米，评分也更高。','Hill Hotpot is 400 metres closer and rated higher.');
      }
      render(message,{request,speak});
    }
    function stop(keepView=false) {
      clearTimeout(timer);
      pending=null;
      paused=false;
      player.classList.remove('is-paused');
      if (active===api) {synth?.cancel();active=null}
      if (running) {
        running=false;
        if (!keepView) {state={};render(t('演示已停止','Playback stopped'),{role:'status'})}
        tools();
      }
    }
    // Keep one pending transition so pause, scroll and manual takeover never race.
    function next(fn,ms) {
      clearTimeout(timer);
      pending={fn,ms};
      if (comparison && (paused || !visible || document.hidden)) return;
      pending.at=performance.now();
      timer=setTimeout(()=>{pending=null;fn()},ms);
    }
    function updatePlayback() {
      const suspended=paused || !visible || document.hidden;
      player.classList.toggle('is-paused',suspended);
      if (suspended) {
        if (pending?.at!=null) {
          clearTimeout(timer);
          pending.ms=Math.max(0,pending.ms-performance.now()+pending.at);
          pending.at=null;
        }
        if (active===api) synth?.cancel();
      } else if (pending && pending.at==null) next(pending.fn,pending.ms);
      tools();
    }
    function present() {
      entrance?.disconnect();
      shell();
      if (!comparison) return finish();
      visible=false;
      if (!isRoutine) {
        state={};
        render(t('等待语音输入','Waiting for speech'),{role:'status',phase:'idle'});
      } else finish();
      entrance=new IntersectionObserver(([entry],observer)=>{
        if (observer!==entrance) return;
        visible=entry.intersectionRatio>=0.4;
        updatePlayback();
      },{threshold:0.4});
      entrance.observe(get('.car-screen'));
      if (motion.matches) finish();
      else next(()=>play(isRoutine,true),180);
    }
    // Scripted turns wait for the assistant. A tap cancels the pending turn.
    function afterReply(fn,delay) {
      const deadline=performance.now()+10000;
      function listen() {
        if (sound && synth?.speaking && performance.now()<deadline) {
          next(listen,150);
          return;
        }
        fn();
      }
      next(listen,delay);
    }
    function alternate(delay=3000) {
      if (!comparison || motion.matches) {
        running=false;tools();return;
      }
      afterReply(()=>{
        after=!after;
        if (isTasks) variant=Number(after);
        if (isSalon) variant=0;
        play(isRoutine,true);
      },delay);
    }
    function salonDialogue(input) {
      finish(true,input,true);
      if (!after && !variant) return alternate(2400);
      afterReply(()=>{
        const reply=t('好啊','Yes, please');
        transcribe(reply,()=>{
          addSalon(reply);
          alternate(3200);
        });
      },4500);
    }
    function play(skipInput=false,automatic=false) {
      stop(true);
      if (!automatic && active) active.stop();
      if (sound) active=api;
      running=true;tools();state={};
      const input=query();
      const steps = variant
        ? [[{route:1},t('前方三百二十米左转。','Turn left in 320 metres.')],[{air:true,music:true},t('已为你导航到解放碑，通风和轻音乐已开启。','Heading to Jiefangbei. Air and music are on.')]]
        : [[{air:true},t('已开启通风。','Ventilation on.')],[{music:true},t('已播放轻音乐。','Playing music.')],[{route:1},t('开始导航到解放碑。','Heading to Jiefangbei.')]];
      function act() {
        if (isSalon) return salonDialogue(input);
        if (!isTasks) {
          finish(true,input,!!comparison);
          if (comparison) alternate(4500);
          return;
        }
        const [change,response]=steps.shift();
        Object.assign(state,change);
        render(response,{request:input,speak:true});
        if (steps.length) next(act,sound ? 2600 : 1250);
        else alternate(2400);
      }
      if (skipInput) {act();return}
      if (isRoutine) {
        render(t('周五下班，车辆仍在公司。','Friday evening, at the office.'),{role:'status'});
        next(act,850);return;
      }
      transcribe(input,act,true);
    }
    function transcribe(input,respond,initial=false) {
      if (initial) render(t('聆听中…','Listening…'),{role:'status',phase:'listening'});
      else get('.car-tts')?.remove();
      let count=0;
      function type() {
        count=motion.matches?input.length:count+1;
        voice(input.slice(0,count),'listening');
        caption(input.slice(0,count),'driver');
        if(count<input.length) return next(type,Math.min(isSalon&&initial?245:120,1750/input.length));
        next(()=>{
          voice(input,'thinking');
          caption(t('正在理解指令…','Processing request…'),'status');
          next(respond,initial?600:350);
        },410);
      }
      next(type,initial?680:0);
    }
    function charge(value) {
      stop();soc=value;finish();
    }
    player.addEventListener('click',event=>{
      const button=event.target.closest('button[data-op]');
      if (!button) return;
      const op=button.dataset.op;
      if (op==='expand') return expand();
      if (op==='sound') {
        sound=!sound;
        if (sound) speakReply();
        else if (active===api) synth?.cancel();
        tools();return;
      }
      if (op==='play' && compact && ignored) return api.reset();
      if (op==='play' && comparison && running) {
        paused=!paused;updatePlayback();return;
      }
      if (op==='play') return running?stop():play();
      stop(true);
      if (op==='mode') {
        variant=Number(button.dataset.variant);
        if (isFood) soc=[15,80][variant];
        if(isTasks || isSalon) play(); else finish(true);
      } else if(op==='add-stop'){
        state.count++;
        if(state.count===3) {
          state={view:'nav',route:0};
          render(tripConfirmation(),{speak:true});
        } else {
          render(t('已添加','Added ')+places()[state.count-1]+t('，请继续添加地点。','. Choose the next stop.'),{role:'status'});
        }
      } else if(op==='add-salon'){
        addSalon();
      } else if(op==='choose') navigate(Number(button.dataset.index));
      else if(op==='dismiss'){
        ignored=isRoutine;
        tools();
        state={};
        render(isRoutine?t('今天不再提醒。','Muted for today.'):isSalon?t('好的，继续导航回家。','OK, continuing home.'):t('已取消，保持当前行程。','Cancelled. Staying on the current route.'),{speak:true});
      } else if(op==='back') {
        if (isTasks) {state={};render(t('导航已结束。','Route ended.'),{speak:true})}
        else finish(false,'');
      }
      if (!button.isConnected) (get('.car-layer button:not([data-op=dismiss])') || get('[data-op=play]')).focus({preventScroll:true});
    });
    function expand() {
      const dialog=document.createElement('dialog');
      dialog.className='cockpit-modal';
      const title=document.getElementById(root.getAttribute('aria-labelledby'))?.innerText||query();
      dialog.setAttribute('aria-label',title);
      dialog.innerHTML=`<div class="modal-top"><b></b><button autofocus aria-label="${t('关闭','Close')}">${icon('close')}</button></div>`;
      dialog.querySelector('b').textContent=title;
      if (comparison) {
        const tabs=document.createElement('div');
        tabs.className='compare-tabs';
        tabs.innerHTML=`<button data-stage="0" aria-pressed="${!after}">Before</button><button data-stage="1" aria-pressed="${after}">After</button>`;
        tabs.onclick=compareClick;
        dialog.querySelector('b').after(tabs);
      }
      root.style.minHeight=root.offsetHeight+'px';
      document.body.append(dialog);
      dialog.append(player);
      dialog.querySelector('.modal-top>button').onclick=()=>dialog.close();
      dialog.onclick=e=>{if(e.target===dialog) dialog.close()};
      dialog.onclose=()=>{
        root.append(player);root.style.minHeight='';
        dialog.remove();get('[data-op=expand]').focus({preventScroll:true});
      };
      dialog.showModal();
    }
    const api = {
      stop, charge,
      reset(){stop();ignored=false;variant=isTasks?1:0;if(isFood)soc=15;finish()},
      refresh(){stop();present()},
      destroy(){stop();entrance?.disconnect();document.removeEventListener('visibilitychange',updatePlayback);comparison?.removeEventListener('click',compareClick);player.remove()}
    };
    if (comparison) document.addEventListener('visibilitychange',updatePlayback);
    present();
    return api;
  }
  window.Cockpit={create};
})();
