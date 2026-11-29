const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {_electron} = require('playwright-core');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gestion-recap-'));
const evidence = process.env.EVIDENCE_DIR || root;
const date = new Intl.DateTimeFormat('en-CA', {timeZone:'Africa/Douala',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const shift = offset => new Date(Date.parse(date) + offset * 86400000).toISOString().slice(0,10);
let app, page;
const steps = [], errors = [];
const mark = line => { steps.push(line); console.log(line); };
const snap = async () => (await page.evaluate(() => window.gestion.call('snapshot'))).value;
const form = () => page.locator('main form').first();
const input = key => form().locator('[name="'+key+'"]');
const route = value => page.locator('[data-route="'+value+'"]').first().click({noWaitAfter:true});
const action = value => page.locator('[data-action="'+value+'"]').first().click({noWaitAfter:true});
const fill = async fields => { for (const [key, value] of Object.entries(fields)) await input(key).fill(value); };
async function save() {
  await form().locator('button[type=submit]').click({noWaitAfter:true});
  await page.locator('#details[open] [data-action=confirm]').click({noWaitAfter:true});
  await page.locator('#details').waitFor({state:'hidden'});
}
async function selectFile(method, file) {
  await app.evaluate(({dialog}, [method, file]) => {
    dialog[method] = async () => method==='showSaveDialog' ? {canceled:false,filePath:file} : {canceled:false,filePaths:[file]};
  }, [method,file]);
}
async function waitFile(file) {
  for(let i=0; i<100; i++){
    if(fs.existsSync(file) && fs.statSync(file).size>0) return;
    await new Promise(resolve => setTimeout(resolve,100));
  }
  throw Error('Missing export: '+path.basename(file));
}
async function photograph(name) {
  await page.screenshot({path:path.join(evidence,name+'.png')});
}
async function hotelRecap() {
  await route('today'); await route('daily-recap');
  await fill({day:date,source:'Réception fictive',reference:'Feuille de permanence A',arrivals:'3',departures:'1',receipts:'50000',expenses:'5000',method_orangeMoney:'17000'});
  await save(); await route('recap-log');
  const recap=(await snap()).recaps[0];
  assert.equal(recap.arrivals,3); assert.equal(recap.departures,1); assert.equal(recap.methodTotals.orangeMoney,17000); assert.equal(recap.methodTotals.cash,null);
  await route('today');
  const metric=async label=>(await page.locator('.metric').filter({has:page.getByRole('heading',{name:label,exact:true})}).locator('.amount').innerText()).replace(/[^0-9-]/g,'');
  assert.equal(await metric('Encaissements enregistrés'),'50000');
  assert.equal(await metric('Dépenses payées connues'),'5000');
  assert.equal(await metric('Reste dû connu'),'73000');
  await photograph('recap-journal');
  mark('Transcribed three people in and one out; 50,000 receipts and 5,000 paid expenses counted once, known receipt and expense detail retained. Current stay balance 73,000.');
}
async function run() {
  fs.mkdirSync(evidence,{recursive:true});
  app=await _electron.launch({executablePath:process.env.APP_EXE, args:[...(process.env.APP_SOURCE?[process.env.APP_SOURCE]:[]),'--user-data-dir='+root,'--disable-background-networking'],env:{...process.env,NOTRE_GESTION_TEST:'1',NOTRE_GESTION_TEST_PROFILE:root},timeout:60000});
  page=await app.firstWindow(); page.setDefaultTimeout(10000); page.on('pageerror',e=>errors.push(e.message));
  await app.evaluate(({session,BrowserWindow})=>{
    session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_,done)=>done({cancel:true}));
    BrowserWindow.getAllWindows()[0].setContentSize(1366,768);
  });
  const status=async()=>(await page.evaluate(()=>window.gestion.call('status'))).value;
  assert.equal(fs.realpathSync(await app.evaluate(({app})=>app.getPath('userData'))),fs.realpathSync(root));
  assert.equal((await status()).validation,false);
  await page.getByRole('button',{name:'Essayer dans un espace de test séparé'}).click({noWaitAfter:true});
  await page.getByRole('button',{name:'Revenir à mon espace réel'}).waitFor();
  assert.equal((await status()).validation,true);
  mark('Entered the separate fictional workspace through the standard first-run screen.');
  await fill({manager:'Gestion essai',password:'Essai gestion locale uniquement',confirmation:'Essai gestion locale uniquement'});
  await form().locator('button[type=submit]').click({noWaitAfter:true}); await page.locator('.dashboard').waitFor();
  await route('regina:lodging'); await page.locator('main [data-route^="stay:"]').first().click({noWaitAfter:true});
  await fill({reference:'Séjour des essais',total:'80000',start:shift(-1),end:shift(2),paid:'0'}); await save();
  const orderId=(await snap()).orders[0].id;
  await route('payment-plan:'+orderId); await fill({source:'Feuille réception','amount-0':'40000','due-0':date,'label-0':'Premier versement','amount-1':'40000','due-1':shift(2),'label-1':'Second versement'});
  await input('paymentPlanType').selectOption('installments'); await input('complete').check(); await save();
  await route('money:payment:'+orderId);
  await fill({amount:'17000',date,reference:'Reçu fictif A'}); await input('method').selectOption('orange_money'); await input('installmentId').selectOption({index:1}); await save();
  let state=await snap();
  let stay=state.orders.find(o=>o.id===orderId);
  const first=stay.paymentPlan[0], payment=state.entries.find(e=>e.reference==='Reçu fictif A');
  assert.equal(payment.installmentId,first.id); assert.equal(payment.method,'orange_money'); assert.equal(first.amount-payment.amount,23000);
  await route('order:'+orderId); await route('extend:'+orderId); await fill({to:shift(4),additionalAmount:'10000',due:shift(4),source:'Feuille nuit',reason:'Deux nuits ajoutées'}); await input('method').selectOption('cash'); await save();
  stay=(await snap()).orders[0]; assert.equal(stay.end,shift(4)); assert.equal(stay.extensions[0].additionalAmount,10000);
  await photograph('sejour'); mark('Stay, two due dates, 17,000 Orange Money assigned to first installment; 23,000 remaining on it; two-night extension costing 10,000.');
  await route('staff'); await route('staff:new'); await fill({label:'Équipe gym essai',count:'2',expectedAmount:'30000'}); await input('service').selectOption('gym'); await input('status').selectOption('active'); await input('frequency').selectOption('monthly'); await save();
  await route('staff'); assert.match((await page.locator('main').innerText()).replace(/\s/g,''),/60000/);
  await route('expense:regina'); await fill({reference:'Entretien tapis essai',amount:'3500',date}); await input('costArea').selectOption('maintenance'); await input('workforceId').selectOption({index:1}); await save();
  state=await snap(); assert.equal(state.staffRecords.length,1); assert.equal(state.entries.find(e=>e.reference==='Entretien tapis essai').workforceId,state.staffRecords[0].id);
  await route('staff'); await photograph('personnel'); mark('Two gym staff at 30,000 each monthly; 60,000 expected, separate from a single 3,500 maintenance payment.');
  await hotelRecap();
  const previousMonthDay=shift(-40), previousMonth=previousMonthDay.slice(0,7), currentMonth=date.slice(0,7);
  await route('daily-recap');
  await fill({day:previousMonthDay,source:'Réception fictive',reference:'Relevé mois précédent fictif',receipts:'25000'});
  await save();
  await route('reports');
  await page.locator('[data-report-first]').fill(previousMonth); await page.locator('[data-report-second]').fill(currentMonth);
  await page.locator('[data-reports-compare]').click({noWaitAfter:true});
  const chart=await page.locator('.reports-chart-row').evaluateAll(rows=>rows.map(row=>({
    month:row.querySelector(':scope > span')?.textContent?.trim(),
    track:row.querySelector('.reports-bar-track')?.getBoundingClientRect().width||0,
    bar:row.querySelector('.reports-bar-track svg rect')?.getBoundingClientRect().width||0,
    value:row.querySelector(':scope > strong')?.textContent?.trim()||''
  })));
  const previousBar=chart.find(row=>row.month===previousMonth), currentBar=chart.find(row=>row.month===currentMonth);
  assert.ok(previousBar&&previousBar.track>0,`missing prior month ${previousMonth}`);
  assert.ok(currentBar&&currentBar.track>0,`missing current month ${currentMonth}`);
  assert.ok(Math.abs(previousBar.bar/previousBar.track-0.5)<0.02,`prior-month chart ratio ${previousBar.bar/previousBar.track}`);
  assert.ok(Math.abs(currentBar.bar/currentBar.track-1)<0.02,`current-month chart ratio ${currentBar.bar/currentBar.track}`);
  await photograph('comparaison-mensuelle');
  mark(`Monthly receipt chart sized ${previousMonth} at ${(previousBar.bar/previousBar.track).toFixed(2)} for 25,000 and ${currentMonth} at ${(currentBar.bar/currentBar.track).toFixed(2)} for 50,000.`);
  await action('business:beauty'); await route('staff'); assert.doesNotMatch(await page.locator('main').innerText(),/Équipe gym essai/);
  await route('today'); await route('beauty'); await fill({day:date,reference:'Recap institut essai',revenue:'61000',receipts:'48000'}); await save();
  await route('settings');
  const template=path.join(root,'modele.xlsx'),sheet=path.join(root,'essai-salon.xlsx');
  await selectFile('showSaveDialog',template); await action('template-beauty'); await waitFile(template);
  execFileSync(process.platform==='win32'?'python':'python3',[path.join(__dirname,'sample_workbook.py'),template,sheet,date]);
  await selectFile('showOpenDialog',sheet); await action('import-beauty');
  await page.locator('#details[open]').getByText('Essai Excel coton',{exact:true}).waitFor();
  assert.equal((await snap()).entries.filter(e=>e.reference==='Essai Excel coton').length,0);
  await action('import-confirm'); await page.locator('#details').waitFor({state:'hidden'});
  assert.equal((await snap()).entries.find(e=>e.reference==='Essai Excel coton').amount,2800);
  mark('Created a native Excel template, filled one synthetic row, previewed it without writing, confirmed it and read back one 2,800 expense.');
  await route('reports');
  const a=shift(-40).slice(0,7), b=date.slice(0,7);
  await page.locator('[data-report-first]').fill(a); await page.locator('[data-report-second]').fill(b); await page.locator('[data-reports-compare]').click({noWaitAfter:true});
  const workbook=path.join(root,'comparaison.xlsx');
  await selectFile('showSaveDialog',workbook); await action('export-report-xlsx'); await waitFile(workbook); assert.equal(fs.readFileSync(workbook).subarray(0,2).toString(),'PK');
  await page.locator('[data-report-mode=business]').click({noWaitAfter:true}); await photograph('comparaison');
  mark('Selected two comparison months, exported a native .xlsx and opened the separate business comparison.');
  await action('lock');
  await page.getByRole('button',{name:'Revenir à mon espace réel'}).click({noWaitAfter:true});
  await page.getByRole('button',{name:'Essayer dans un espace de test séparé'}).waitFor();
  assert.equal((await status()).validation,false);
  await input('confirmation').waitFor();
  mark('Returned to the untouched normal workspace, which still required first-time setup.');
  assert.deepEqual(errors,[]); fs.writeFileSync(path.join(evidence,'manager-day.json'),JSON.stringify({platform:process.platform,day:date,steps,errors},null,2));
}
run().catch(async e=>{console.error(e);if(page){console.error(errors,(await page.locator('body').innerText().catch(()=> '')).slice(-2300));await photograph('manager-failure').catch(()=>{});}process.exitCode=1;}).finally(async()=>{if(app)await app.close().catch(()=>{});});
