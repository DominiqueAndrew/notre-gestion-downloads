const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron: electron } = require('playwright-core');

// Run against an installed executable or an extracted application with its matching Electron.
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestion-smoke-'));
const evidence = process.env.EVIDENCE_DIR || path.join(root, 'evidence');
fs.mkdirSync(evidence, { recursive: true });
const password = 'Essai08!';
const backupPassword = 'USB20268';
const backupFile = path.join(root, 'essai.ngbackup');
const outputFile = file => path.join(root, file);
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const previousDay = new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);
const log = [];
let app, page;
const mark = item => { log.push(item); console.log(item); };
const form = () => page.locator('main form');
const field = (name, value) => form().locator('[name="' + name + '"]').fill(value);
const clickRoute = route => page.locator('main [data-route="' + route + '"]').first().click();
async function nav(route) {
  const item = page.locator('nav [data-route="' + route + '"]');
  if (await item.count()) return item.click();
  await page.evaluate(value => { location.hash = encodeURI(value); }, route);
}
async function switchBusiness(business) {
  const selector = page.locator('.business-pick [data-action="business:' + business + '"]').first();
  if (await selector.count()) return selector.click();
  await nav(business === 'beauty' ? 'beauty-list' : 'regina:lodging');
}
async function reservationAction(prefix) {
  const action = page.locator('.reservation-row [data-route^="' + prefix + '"]').first();
  if (!(await action.isVisible())) await page.locator('.reservation-row details.row-menu summary').first().click();
  await action.click({ noWaitAfter: true });
}
const heading = name => page.getByRole('heading', { name, exact: true, level: 1 }).waitFor();
const snap = async () => (await page.evaluate(() => window.gestion.call('snapshot'))).value;
async function start(profile) {
  const userData = path.join(root, profile);
  const args = [...(process.env.APP_SOURCE ? [process.env.APP_SOURCE] : []), '--validation', '--user-data-dir=' + userData, '--disable-background-networking'];
  app = await electron.launch({ executablePath: process.env.APP_EXE, args,
    env: { ...process.env, NOTRE_GESTION_TEST: '1', NOTRE_GESTION_TEST_PROFILE: userData }, timeout: 60000 });
  page = await app.firstWindow();
  page.setDefaultTimeout(12000);
  await page.locator('#unlock-form').waitFor();
  const runtime = await app.evaluate(({ app }) => ({ version: app.getVersion(), platform: process.platform, electron: process.versions.electron, folder: app.getPath('userData') }));
  assert.equal(fs.realpathSync(runtime.folder), fs.realpathSync(userData), 'isolated app data path');
  await app.evaluate(({ session }) => {
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (_, callback) => callback({ cancel: true }));
  });
  assert.equal((await page.evaluate(() => window.gestion.call('status'))).value.validation, true);
  return { version: runtime.version, platform: runtime.platform, electron: runtime.electron };
}
async function unlock(create = false) {
  if (create) {
    await field('manager', 'Essai fictif');
    await field('password', 'Essai07');
    await field('confirmation', 'Essai07');
    assert.equal(await form().locator('[name=password]').evaluate(el => el.checkValidity()), false,
      'the setup form must reject a seven-character phrase');
    assert.equal(await form().locator('[name=password]').getAttribute('minlength'), '8');
  }
  await field('password', password);
  if (create) await field('confirmation', password);
  await form().locator('button[type=submit]').click();
  await page.locator('.dashboard').waitFor();
  if (create) mark('Fresh native setup marked seven characters too short, then opened the fictional profile with an eight-character local phrase.');
}
async function commit() {
  await form().locator('button[type=submit]').click();
  await page.locator('#details[open] [data-action=confirm]').click();
  await page.locator('#details').waitFor({ state: 'hidden' });
}
async function metric(label, expected) {
  const card = page.locator('.metric').filter({ has: page.getByRole('heading', { name: label, exact: true }) });
  const value = (await card.locator('.amount').innerText()).replace(/[^0-9-]/g, '');
  assert.equal(value, String(expected), label);
}
async function geometry(business) {
  for (const [width, height] of [[1024,768],[1366,768],[1920,1080]]) {
    await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(...size), [width,height]);
    await page.waitForFunction(expected => window.innerWidth === expected, width);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const bounds = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth
    }));
    assert.equal(bounds.innerWidth, width, `viewport resize did not settle: ${JSON.stringify(bounds)}`);
    assert.ok(bounds.scroll <= bounds.client + 1, JSON.stringify(bounds));
    mark(`Layout ${business}: requested ${width}x${height}, actual viewport ${bounds.innerWidth}x${bounds.innerHeight}, client ${bounds.client}, document scroll ${bounds.scroll}.`);
    if (width === 1366) await page.screenshot({
      path: path.join(evidence, business + '.png'),
      clip: { x: 0, y: 0, width: bounds.innerWidth, height: bounds.innerHeight }
    });
  }
}
async function savePath(file) {
  await app.evaluate(({ dialog }, selectedPath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: selectedPath });
  }, file);
}
async function exportFile(action, file) {
  await savePath(file);
  await page.locator('[data-action="' + action + '"]').click({ noWaitAfter: true });
  for (let attempt = 0; attempt < 20 && !fs.existsSync(file); attempt++) await page.waitForTimeout(100);
  assert.ok(fs.existsSync(file), action + ' created a native output file');
}
async function fileDialog(operation) {
  // Substitute only the OS path selection. The application performs encryption, disk I/O, preview and restore.
  await nav('backup');
  await page.locator('[data-action=' + operation + ']').click({ noWaitAfter: true });
  const secret = page.locator('#secret-form');
  await secret.waitFor();
  await app.evaluate(({ dialog }, file) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath: file });
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
  }, backupFile);
  await secret.locator('[name=password]').fill(backupPassword);
  if (operation === 'backup-create') await secret.locator('[name=confirmation]').fill(backupPassword);
  const submission = secret.locator('[type=submit]').click({ noWaitAfter: true });
  if (operation === 'backup-restore') {
    const review = page.locator('#details [data-action="restore-confirm"]');
    await review.waitFor();
    await review.click({ noWaitAfter: true });
  }
  await page.locator('#details').waitFor({ state: 'hidden' });
  await submission;
  if (operation === 'backup-create') mark('An eight-character backup phrase created and verified the encrypted portable copy.');
  if (operation === 'backup-restore') mark('The eight-character backup phrase restored into the fresh isolated profile.');
}
async function close() {
  await page.locator('[data-action=lock]').click();
  await page.locator('#unlock-form').waitFor();
  await app.close();
  app = null;
}
async function pairingIdle() {
  const profile = path.join(root, 'fresh-real-profile');
  app = await electron.launch({ executablePath: process.env.APP_EXE,
    args: [...(process.env.APP_SOURCE ? [process.env.APP_SOURCE] : []), '--user-data-dir=' + profile, '--disable-background-networking'],
    env: { ...process.env, NOTRE_GESTION_TEST: '1', NOTRE_GESTION_TEST_PROFILE: profile }, timeout: 60000 });
  page = await app.firstWindow();
  page.setDefaultTimeout(12000);
  await page.locator('#unlock-form').waitFor();
  const runtime = await app.evaluate(({app}) => ({folder:app.getPath('userData')}));
  const status = await page.evaluate(() => window.gestion.call('status')).then(result => result.value);
  assert.equal(fs.realpathSync(runtime.folder), fs.realpathSync(profile), 'fresh fictional profile must remain isolated');
  assert.equal(status.validation, false, 'pairing must be tested in an isolated normal profile');
  await app.evaluate(({net}) => {
    globalThis.__pairingMonitor = {attempts:[]};
    const observe = address => {
      const url = String(address);
      if (!url.includes('/machine/')) return false;
      globalThis.__pairingMonitor.attempts.push(new URL(url).pathname);
      return true;
    };
    const originalFetch = globalThis.fetch.bind(globalThis);
    globalThis.fetch = (address, options) => observe(address)
      ? Promise.reject(Error('Pairing traffic intercepted by the fictional test monitor.'))
      : originalFetch(address, options);
    const originalNetFetch = net.fetch.bind(net);
    net.fetch = (address, options) => observe(address)
      ? Promise.reject(Error('Pairing traffic intercepted by the fictional test monitor.'))
      : originalNetFetch(address, options);
  });
  await unlock(true);
  await nav('connection');
  const pairForm = page.locator('#pair-form');
  await pairForm.waitFor();
  assert.equal(await pairForm.locator('[name=code]').inputValue(), '');
  await page.waitForTimeout(1200);
  assert.deepEqual(await app.evaluate(() => globalThis.__pairingMonitor.attempts), [],
    'a fresh workspace must not contact the pairing or sync endpoints before the manager acts');
  assert.equal((await snap()).sync.configured, false);
  mark('A fresh normal fictional profile displayed the one-time pairing form; the network monitor saw no pairing or sync request before a code was entered or the form submitted.');
  await close();
}
async function run() {
  const runtime = await start('origin');
  await unlock(true);
  assert.equal((await snap()).orders.length, 0);
  await switchBusiness('regina');
  await clickRoute('regina:lodging');
  await page.locator('main [data-route^="stay:"]').first().click();
  for (const [key, value] of Object.entries({ reference:'Séjour FICTIF A', total:'123000', start:previousDay, end:day, paid:'23000', paymentDate:day })) await field(key,value);
  await commit();
  await nav('today');
  await metric('Encaissements enregistrés',23000);
  await metric('Reste dû connu',100000);
  await reservationAction('arrive:');
  await field('date',previousDay); await field('source','Réception fictive'); await commit();
  await nav('today');
  await page.locator('.reservation-row [data-route^="money:"]').click();
  await field('amount','17000'); await field('date',day); await field('reference','Reçu FICTIF');
  await commit(); await nav('today');
  await metric('Reste dû connu',83000);
  await clickRoute('expense:regina');
  await field('reference','Linge FICTIF'); await field('amount','3000'); await field('date',day); await commit();
  await nav('today'); await metric('Dépenses payées connues',3000);
  await geometry('regina');
  let snapshot = await snap();
  assert.ok(snapshot.checks.some(c => c.purpose === 'departure' && c.status === 'todo'));
  await reservationAction('depart:');
  await field('source','Réception fictive'); await form().locator('[name=review]').selectOption('unknown'); await form().locator('[name=ack]').check(); await commit();
  snapshot = await snap();
  assert.ok(snapshot.checks.some(c => c.purpose === 'balance' && c.status === 'todo'));
  mark('Reservation, arrival, two payments, expense, departure and outstanding-balance reminder passed.');
  await switchBusiness('beauty'); await heading('Marc Arthur'); await clickRoute('beauty');
  await field('day', day); await field('reference','Journal FICTIF B'); await field('revenue','61000'); await field('receipts','48000');
  await commit(); await nav('today'); await heading('Marc Arthur');
  await metric('Chiffre d’affaires communiqué',61000); await metric('Encaissements enregistrés',48000);
  assert.equal((await page.locator('.metric').filter({ hasText:'Dépenses payées connues' }).locator('.amount').innerText()), 'À compléter');
  assert.ok(!(await page.locator('main').innerText()).includes('Séjour FICTIF A'));
  await geometry('marc-arthur');
  await nav('reports');
  await page.getByText('Historique insuffisant', { exact: true }).waitFor();
  await exportFile('export-report-csv', outputFile('rapport-marc-arthur.csv'));
  const beautyCsv = fs.readFileSync(outputFile('rapport-marc-arthur.csv'), 'utf8');
  assert.ok(beautyCsv.startsWith('\uFEFF') && beautyCsv.includes('"beauty"') && beautyCsv.includes('Journal FICTIF B'));
  await nav('regina:lodging'); await switchBusiness('regina'); await heading('Regina Home'); await metric('Encaissements enregistrés',40000); await metric('Reste dû connu',83000);
  assert.ok(!(await page.locator('main').innerText()).includes('Journal FICTIF B'));
  await nav('reports');
  await exportFile('export-report-csv', outputFile('rapport-regina.csv'));
  const reginaCsv = fs.readFileSync(outputFile('rapport-regina.csv'), 'utf8');
  assert.ok(reginaCsv.startsWith('\uFEFF') && reginaCsv.includes('Séjour FICTIF A') && !reginaCsv.includes('Journal FICTIF B'));
  await exportFile('export-pdf', outputFile('rapport-regina.pdf'));
  assert.ok(fs.readFileSync(outputFile('rapport-regina.pdf')).subarray(0, 4).toString() === '%PDF');
  await nav('today');
  mark('Distinct dashboards, known 61,000 revenue versus 48,000 receipts, missing expense, period reports, separated CSV exports, PDF export and layouts passed.');
  const before = await snap();
  await fileDialog('backup-create');
  await page.waitForFunction(() => !document.querySelector('#details').open);
  assert.ok(fs.statSync(backupFile).size > 0);
  await close();
  await start('origin');
  await field('password','Une autre phrase fictive'); await form().locator('[type=submit]').click();
  await page.locator('#unlock-error:not(:empty)').waitFor(); await unlock();
  assert.deepEqual((await snap()).entries,before.entries);
  await close(); await start('replacement'); await unlock(true);
  assert.equal((await snap()).entries.length,0);
  await fileDialog('backup-restore');
  await page.locator('#details').waitFor({state:'hidden'});
  const restored = await snap();
  for (const key of ['entries','orders','reports','checks','history','drafts']) assert.deepEqual(restored[key],before[key],key);
  assert.notEqual(restored.deviceId,before.deviceId);
  await close();
  mark('Wrong phrase refused. Offline records survived process restart and portable restore to a second empty profile.');
  await pairingIdle();
  fs.writeFileSync(path.join(evidence,'result.json'),JSON.stringify({runtime,os:os.release(),day,log,records:{orders:before.orders.length,entries:before.entries.length,reports:before.reports.length}},null,2));
}
run().catch(async error => {
  console.error(error);
  if(page) console.error((await page.locator('body').innerText().catch(()=> '')).slice(-1800));
  if(app) app.process().kill();
  process.exitCode=1;
});
