const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');

const before = process.argv[2] === 'before';
const temporaryRoot = process.env.RUNNER_TEMP || os.tmpdir();
const profile = path.join(temporaryRoot, 'upgrade-fictional-profile');
const password = 'Essai local de mise à jour';
const saved = 'Entretien fictif vérifié', draft = 'Réparation fictive en attente';
const backupFile = path.join(profile, 'upgrade-legacy.ngbackup');
const feed = 'https://api.github.com/repos/DominiqueAndrew/notre-gestion-downloads/releases/latest';
let app, page;
const form = () => page.locator('main form');
const reference = () => form().locator('[name=reference]');
async function navigate(route) {
  await page.evaluate(value => { location.hash = value; }, route);
  await page.waitForFunction(value => location.hash === '#' + value, route);
}
async function shutdown() {
  const closed = app.waitForEvent('close', {timeout:15000});
  await app.evaluate(({BrowserWindow}) => { setImmediate(() => BrowserWindow.getAllWindows()[0].close()); });
  await closed;
  app = null;
}
async function restorePreviousBackup() {
  const restoreProfile = path.join(temporaryRoot, 'notre-gestion-ancienne-restauration-' + process.pid);
  app = await _electron.launch({executablePath:process.env.APP_EXE,args:['--user-data-dir=' + restoreProfile],timeout:60000});
  page = await app.firstWindow();
  page.setDefaultTimeout(18000);
  const dataPath = await app.evaluate(({app}) => app.getPath('userData'));
  assert.equal(fs.realpathSync(dataPath), fs.realpathSync(restoreProfile), 'legacy restore must use a fresh isolated profile');
  const login = page.locator('#unlock-form');
  await login.waitFor();
  await login.locator('[name=manager]').fill('Récupération fictive');
  await login.locator('[name=password]').fill('Espace08');
  await login.locator('[name=confirmation]').fill('Espace08');
  assert.equal(await login.locator('[name=password]').getAttribute('minlength'), '8');
  await login.locator('button[type=submit]').click();
  await page.locator('.dashboard').waitFor();
  await navigate('backup');
  await page.locator('[data-action=backup-restore]').click({noWaitAfter:true});
  const secret = page.locator('#secret-form');
  await secret.waitFor();
  await app.evaluate(({dialog}, file) => {
    dialog.showOpenDialog = async () => ({canceled:false,filePaths:[file]});
  }, backupFile);
  await secret.locator('[name=password]').fill(password);
  await secret.locator('[type=submit]').click({noWaitAfter:true});
  const confirm = page.locator('#details [data-action=restore-confirm]');
  await confirm.waitFor();
  assert.match(await page.locator('#details').innerText(), /Écritures\s+1/);
  await confirm.click({noWaitAfter:true});
  await page.locator('#details').waitFor({state:'hidden'});
  const restored = (await page.evaluate(() => window.gestion.call('snapshot'))).value;
  assert.ok(restored.entries.some(entry => entry.reference === saved && entry.amount === 12500 && entry.business === 'regina'));
  assert.equal(restored.drafts['expense:regina']?.values?.reference, draft);
  console.log('The previous public version\'s encrypted backup and longer phrase restored to a separate profile initialized with an eight-character local phrase.');
  await shutdown();
}
async function run() {
  app = await _electron.launch({executablePath:process.env.APP_EXE, args:['--user-data-dir=' + profile],timeout:60000});
  page = await app.firstWindow();
  page.setDefaultTimeout(18000);
  const login = page.locator('#unlock-form');
  await login.waitFor();
  assert.equal(await login.locator('[name=confirmation]').count(), before ? 1 : 0);
  await login.locator('[name=password]').fill(password);
  if (before) await login.locator('[name=confirmation]').fill(password);
  await login.locator('button[type=submit]').click();
  await page.locator('.dashboard').waitFor();
  if (before) {
    await navigate('expense:regina');
    await reference().fill(saved);
    await form().locator('[name=amount]').fill('12500');
    await form().locator('button[type=submit]').click();
    await page.locator('#details[open] [data-action=confirm]').click();
    await page.locator('#details').waitFor({state:'hidden'});
    await navigate('expense:regina');
    await reference().fill(draft);
    await navigate('backup');
    await page.locator('[data-action=backup-create]').click({noWaitAfter:true});
    const secret = page.locator('#secret-form');
    await secret.waitFor();
    if (fs.existsSync(backupFile)) fs.unlinkSync(backupFile);
    await app.evaluate(({dialog}, file) => {
      dialog.showSaveDialog = async () => ({canceled:false,filePath:file});
    }, backupFile);
    await secret.locator('[name=password]').fill(password);
    await secret.locator('[name=confirmation]').fill(password);
    await secret.locator('[type=submit]').click({noWaitAfter:true});
    await page.locator('#details').waitFor({state:'hidden'});
    assert.equal(JSON.parse(fs.readFileSync(backupFile,'utf8')).label,'portable-backup-v1');
    await shutdown();
    console.log('Previous public Windows version saved an expense, an unfinished entry and an encrypted backup with its legacy-length phrase.');
    return;
  }
  const state = (await page.evaluate(() => window.gestion.call('snapshot'))).value;
  assert.ok(state.entries.some(e => e.reference === saved && e.amount === 12500 && e.business === 'regina'));
  await navigate('expense:regina');
  assert.equal(await reference().inputValue(), draft);
  console.log('The new Windows installation reopened the same encrypted profile, saved expense and unfinished expense.');
  await navigate('settings');
  await page.locator('#check-update').click();
  await page.getByText('Votre version est à jour.', {exact:true}).waitFor();
  console.log('Packaged Windows app reached the actual public release feed. No spurious update was offered.');

  // Substitute release metadata and the final browser handoff only. The installed checker, UI and local saves are real.
  const version = '99.0.0', name = 'Notre-gestion-99.0.0-Windows-x64.exe';
  const url = 'https://github.com/DominiqueAndrew/notre-gestion-downloads/releases/download/v99.0.0/' + name;
  await app.evaluate(({net,shell}, {feed,version,name,url}) => {
    const original = net.fetch.bind(net);
    globalThis.upgradeTest = {online:false,opened:[]};
    net.fetch = (address, options) => {
      if (String(address) !== feed) return original(address, options);
      if (!globalThis.upgradeTest.online) return Promise.reject(Error('Fictional offline connection'));
      return Promise.resolve(Response.json({tag_name:'v'+version, draft:false, prerelease:false,
        assets:[{name, state:'uploaded', digest:'sha256:'+'f'.repeat(64), size:109000000, browser_download_url:url}]}));
    };
    shell.openExternal = async url => { globalThis.upgradeTest.opened.push(url); };
  }, {feed,version,name,url});
  // Manual checks have a ten-second minimum interval.
  await page.waitForTimeout(10300);
  await page.locator('#check-update').click();
  await page.getByText(/Vérification impossible pour le moment/).waitFor();
  await navigate('expense:regina');
  await reference().fill(draft + ' B');
  await app.evaluate(() => { globalThis.upgradeTest.online = true; });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const banner = page.locator('#software-update');
  await banner.waitFor();
  assert.equal(await reference().inputValue(), draft + ' B');
  assert.equal(await reference().evaluate(el => el === document.activeElement), true);
  for (const width of [1024,1366,1920]) {
    await app.evaluate(({BrowserWindow}, width) => BrowserWindow.getAllWindows()[0].setContentSize(width,800), width);
    await page.waitForFunction(width => Math.abs(innerWidth-width)<=1, width);
    const fits = await banner.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1);
    assert.ok(fits, 'Update notice overflow at ' + width);
  }
  fs.mkdirSync('evidence',{recursive:true});
  await banner.screenshot({path:'evidence/update-notice.png'});
  await banner.getByText('Plus tard', {exact:true}).click();
  assert.equal(await banner.isVisible(), false);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await navigate('settings');
  assert.equal(await banner.isVisible(), false);
  await page.locator('#check-update').click();
  await banner.getByText('Télécharger', {exact:true}).click();
  await banner.getByText('Terminer la mise à jour', {exact:true}).waitFor();
  assert.deepEqual(await app.evaluate(() => globalThis.upgradeTest.opened), [url]);
  await navigate('expense:regina');
  assert.equal(await reference().inputValue(), draft + ' B');
  await shutdown();
  await restorePreviousBackup();
  console.log('Simulated future release: reconnect showed notice without losing typing focus, Later hid it, Settings recalled it, Download requested only the exact official installer URL. Notice fit 1024, 1366 and 1920 pixels.');
}
run().catch(async error => {
  console.error(error);
  if (app) await app.close().catch(()=>{});
  process.exitCode=1;
});
