(() => {
  const players = [...document.querySelectorAll('[data-case]')].map(el=>Cockpit.create(el,el.dataset.case));
  new MutationObserver(()=>players.forEach(player=>player.refresh()))
    .observe(document.documentElement,{attributeFilter:['lang']});
})();
