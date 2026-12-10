async function init() {
  const pages = await Promise.all(TABS.map(async name => {
    const response = await fetch(`pages/${name}.html`);
    if (!response.ok) throw new Error(`Unable to load ${name}`);
    return response.text();
  }));
  $('#page-content').innerHTML = pages.join('\n');
  $$('.pbox').forEach(buildPhone);
  hero = $('#v-home .pbox[data-cards="home"]');
  initPerformance();
  bindExplode();
  bindContentIntro();
  initHome();
  initMap();
  initDownload();
  initNavigation();
}
init().catch(error => {
  console.error(error);
  $('#page-content').textContent = 'Unable to load the website. Open this project through a local web server.';
});
