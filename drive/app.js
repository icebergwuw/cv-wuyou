(() => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let english = params.get('lang') === 'en', routine = params.get('scene') === 'routine';
  let soc = Math.min(100,Math.max(5,Number.parseInt(params.get('soc'),10)||15));
  const copy = {
    back:['返回简历','Back to CV'],credit:['吴优 · 出行交互设计','Wu You · Mobility interaction design'],
    food:['语音找餐厅','Find a restaurant'],routine:['周五主动提醒','Friday suggestion'],
    reset:['重置','Reset'],rules:['推荐依据','How this works']
  };
  const labels = [...document.querySelectorAll('[data-copy]')];
  const t = (zh,en) => english ? en : zh;
  let player;
  function updateURL() {
    const url = new URL(location.href);
    url.searchParams.set('scene',routine?'routine':'food');
    url.searchParams.set('lang',english?'en':'zh');
    if (routine) url.searchParams.delete('soc');
    else url.searchParams.set('soc',soc);
    if (url.href!==location.href) history.replaceState(null,'',url);
  }
  function translate() {
    document.documentElement.lang = english?'en-GB':'zh-CN';
    $('back').href = '../index-preview.html?lang='+t('zh','en')+(routine?'#routine':'#demo');
    $('lang').textContent=t('English','中文');
    $('lang').lang=t('en','zh-CN');
    for(const el of labels) el.textContent=t(...copy[el.dataset.copy]);
    $('scene-title').textContent = routine ? t('基于出行习惯的主动提醒','Routine-based trip suggestions')
      : t('基于车辆电量的目的地推荐','Battery-aware destination ranking');
    document.title = $('scene-title').textContent+t(' · 吴优',' · Wu You');
    $('rule').textContent = routine
      ? t('过去三个周五的行程相同。周五下班时，车辆仍在公司才会提示接孩子、买菜再回家。确认后开始导航，选择“今天不用”则当天不再提醒。',
        'After three similar Friday trips, the car suggests school pickup and groceries on the way home only on Friday after work at the office. Confirm to navigate or dismiss for the day.')
      : t('两家餐厅评分接近。拖动滑块调整电量，电量不超过 20% 时优先推荐停车场可充电的餐厅，超过 20% 时优先推荐更近、评分更高的餐厅。',
        'The restaurants have similar ratings. Move the slider to change the charge level. At 20% or less, EV parking takes priority. Above 20%, the closer, higher-rated restaurant comes first.');
    updateURL();
  }
  function mount() {
    player?.destroy();
    $('food').setAttribute('aria-pressed',!routine);
    $('routine').setAttribute('aria-pressed',routine);
    translate();
    player=Cockpit.create($('sim'),routine?'routine':'battery',{
      standalone:true,soc,
      onCharge(value) {
        if (routine) return;
        soc=value;
        updateURL();
      }
    });
  }
  $('food').onclick=()=>{if(routine){routine=false;mount()}};
  $('routine').onclick=()=>{if(!routine){routine=true;mount()}};
  $('lang').onclick=()=>{english=!english;translate();player.refresh()};
  $('reset').onclick=()=>player.reset();
  mount();
})();
