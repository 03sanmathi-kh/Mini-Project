// Browser regression using mocked API routes; never creates operational records.
const assert=require('node:assert/strict');
const path=require('node:path');
const {createRequire}=require('node:module');
const runtimeRequire=createRequire(path.join(process.execPath,'..','package.json'));
const {chromium}=runtimeRequire('playwright');
const base=process.env.PERMIT_UI_URL||'http://localhost:5174';
const user={id:901,fullName:'Attachment Test',email:'attachment-test@permitworks.com',role:'APPLICANT'};
const photo={name:'site.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jB1sAAAAASUVORK5CYII=','base64')};
const pdf={name:'plan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nTest plan\n%%EOF')};
const values={projectTitle:'Attachment regression',permitType:'Building',applicationType:'New permit',workType:'New construction',propertyAddress:'123 Demo Street',constructionDescription:'Demo house',streetNumber:'123',streetName:'Demo Street',zipCode:'60601',ward:'1',communityArea:'Demo Area',propertyOwnerName:'Demo Owner',contractorArchitectName:'Demo Architect',estimatedProjectCost:'250000',proposedStartDate:'2027-01-15'};

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const page=await browser.newPage({viewport:{width:1366,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let creates=0,patches=0,attempts=0,failPdf=true,permit,documents=[];
 await page.route('**/api/**',async route=>{
  const req=route.request(),url=new URL(req.url()),method=req.method();
  const respond=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(url.pathname==='/api/auth/csrf')return respond({token:'test-token'});
  if(url.pathname==='/api/auth/me')return respond(user);
  if(url.pathname==='/api/auth/activity')return respond({});
  if(url.pathname==='/api/permits/dashboard')return respond({applications:[],counts:{}});
  if(url.pathname==='/api/permits'&&method==='POST'){
   creates++;const input=req.postDataJSON();assert(input.supportingDocuments.includes('site.png'));assert(input.supportingDocuments.includes('plan.pdf'));
   permit={...input,id:321,permitNumber:'TEST-321',status:'DRAFT',applicant:{name:user.fullName},availableActions:['EDIT'],assignments:[],history:[],reviews:[],corrections:[],inspections:[],payments:[]};return respond(permit);
  }
  if(url.pathname==='/api/permits/321'&&method==='PATCH'){patches++;permit={...permit,...req.postDataJSON()};return respond(permit)}
  if(url.pathname==='/api/permits/321'&&method==='GET')return respond(permit);
  if(url.pathname==='/api/permits/321/documents/files'){
   if(method==='GET')return respond(documents);
   attempts++;const body=req.postDataBuffer().toString('latin1'),name=body.match(/filename="([^"]+)"/)[1];
   assert(body.includes(name==='site.png'?'PNG':'%PDF-'),'Multipart request contains file bytes');
   if(name==='plan.pdf'&&failPdf){failPdf=false;return respond({message:'Simulated upload failure'},500)}
   const doc={id:documents.length+1,name,version:1,size:100,uploadedAt:'2026-11-30T10:00:00Z'};documents.push(doc);return respond(doc);
  }
  throw new Error(`Unexpected API request: ${method} ${url.pathname}`);
 });
 try{
  await page.goto(base);await page.getByRole('button',{name:'New application',exact:true}).click();
  for(const [name,value] of Object.entries(values))await page.locator(`[name="${name}"]`).fill(value);
  const picker=page.getByLabel('Attach photos and files');
  await picker.setInputFiles({name:'bad.exe',mimeType:'application/octet-stream',buffer:Buffer.from('bad')});
  await page.getByRole('alert').filter({hasText:'choose a PDF, PNG or JPEG'}).waitFor();
  await picker.setInputFiles({name:'big.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(5242881)});
  await page.getByRole('alert').filter({hasText:'up to 5 MB'}).waitFor();
  await picker.setInputFiles([photo,pdf]);
  assert.equal(await page.getByRole('list',{name:'Selected attachments'}).getByRole('listitem').count(),2);
  const image=page.getByAltText('Preview of site.png');await image.waitFor();
  await page.waitForFunction(()=>{const img=document.querySelector('.attachment-preview');return img?.complete&&img.naturalWidth>0});
  await page.getByRole('button',{name:'Remove plan.pdf'}).click();
  assert.equal(await page.getByRole('list',{name:'Selected attachments'}).getByRole('listitem').count(),1);
  await picker.setInputFiles(pdf);
  assert.equal(await page.locator('[name="supportingDocuments"]').getAttribute('required'),null);
  await page.setViewportSize({width:390,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile form should not scroll horizontally');
  await page.setViewportSize({width:1366,height:1000});
  await page.getByRole('button',{name:'Save draft',exact:true}).click();
  await page.getByRole('alert').filter({hasText:'Your draft is saved. Could not upload plan.pdf'}).waitFor();
  assert.equal(creates,1);assert.equal(documents.length,1);
  assert.equal(await page.getByRole('list',{name:'Selected attachments'}).getByRole('listitem').count(),1);
  assert.equal(await page.getByRole('list',{name:'Saved attachments'}).getByRole('listitem').count(),1);
  await page.getByRole('button',{name:'Save draft',exact:true}).click();
  await page.getByRole('heading',{name:'Attachment regression',exact:true}).waitFor();
  assert.equal(creates,1,'Retry must not create a duplicate application');assert.equal(patches,1);assert.equal(attempts,3,'Successfully uploaded files must not be sent twice');assert.equal(documents.length,2);
  await page.getByRole('button',{name:'Edit application',exact:true}).click();
  await page.getByRole('list',{name:'Saved attachments'}).getByRole('link',{name:'plan.pdf',exact:true}).waitFor();
  assert.equal(await page.getByRole('list',{name:'Saved attachments'}).getByRole('listitem').count(),2);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS: selection, validation, image preview, removal, mobile layout, multipart upload, partial failure, duplicate-free retry and saved attachments on edit. API mocked; no real records changed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
