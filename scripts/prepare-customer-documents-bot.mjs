// Prepare a portable workflow only. Never mutate or activate the live n8n workflow.
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { fixDocumentMenu } from './fix-document-menu.mjs';
import { fixWhatsappMessageUi } from './fix-whatsapp-message-ui.mjs';
const [input,output]=process.argv.slice(2);
if (!input || !output || !output.startsWith('/tmp/')) throw new Error('Supply source and /tmp output');
const w=JSON.parse(readFileSync(input,'utf8'));
// Keep portable workflow source free of credential values and historical pin data.
delete w.staticData; delete w.pinData;
for (const n of w.nodes) {
  if (n.type === 'n8n-nodes-base.code') {
    n.parameters.jsCode = String(n.parameters.jsCode || '')
      .replace(/(['"])(?:eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|__REDACTED_JWT__|__ACTES_BOT_SECRET__)\1/g, "String($env.ACTES_BOT_INGEST_SECRET || '')");
  }
}

const state=w.nodes.find(n=>n.name==='State Machine');
const api=w.nodes.find(n=>n.name==='Customer Step API');
const send=w.nodes.find(n=>n.name==='Send Reply');
const convert=w.nodes.find(n=>n.name==='Study Import Doc');
if (!state || !api || !send || !convert) throw new Error('Required current nodes missing');
const asset=JSON.parse(readFileSync('src/assets/actes-welcome.jpg.asset.json','utf8'));
const welcome='https://conversation-compass-customer-trails.lovable.app'+asset.url;
state.parameters.jsCode=state.parameters.jsCode.replace('var WELCOME_IMAGE_URL = ACTES_HDR;',`var WELCOME_IMAGE_URL = ${JSON.stringify(welcome)};`)
  .replace("st = String(st || '');\n  if (/^pay_/.test(st))", "st = String(st || '');\n  if (st === 'welcome_services' || st === 'start') return WELCOME_IMAGE_URL;\n  if (/^pay_/.test(st))");
const edge=node=>({node,type:'main',index:0});
const add=(name,type,parameters,extra={})=>{
  if(w.nodes.some(n=>n.name===name)) throw new Error('Document branch already exists');
  w.nodes.push({id:randomUUID(),name,type,typeVersion:type.endsWith('.code')?2:type.endsWith('.if')?2.2:type.endsWith('.wait')?1.1:4.2,position:[0,w.nodes.length*55],parameters,...extra});
};
const cond=(value)=>({conditions:{options:{typeValidation:'loose',version:2},conditions:[{id:randomUUID(),leftValue:value,rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}}],combinator:'and'},options:{}});
const endpoint='https://conversation-compass-customer-trails.lovable.app/api/public/bot-document';
const ctx=`$('Document Context').first().json`;
const identity=`code:${ctx}.code,phone:${ctx}.phone,inboundId:${ctx}.inboundId`;
const request=(action,extra='')=>({method:'POST',url:endpoint,authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendBody:true,specifyBody:'json',jsonBody:`={{ JSON.stringify({action:'${action}',${identity}${extra}}) }}`,options:{timeout:120000}});
const http=(name,action,extra='')=>add(name,'n8n-nodes-base.httpRequest',request(action,extra),{...(api.credentials?{credentials:api.credentials}:{}),continueOnFail:true,notes:'Use encrypted Header Auth: x-bot-secret = the current BOT_INGEST_SECRET in Lovable Cloud. Never put a secret in this file.'});
const sender=(name,payload)=>add(name,'n8n-nodes-base.httpRequest',{...send.parameters,url:`=https://graph.facebook.com/v21.0/{{ ${ctx}.phone_number_id }}/messages`,jsonBody:payload},{...(send.credentials?{credentials:send.credentials}:{}),continueOnFail:true});
add('Document Code?','n8n-nodes-base.if',cond('={{ /DOC-[A-F0-9]{20}/i.test($json.text || "") }}'));
add('Document Button?','n8n-nodes-base.if',cond('={{ !!$("State Machine").first().json.document_request }}'));
add('Document Context','n8n-nodes-base.code',{jsCode:`const p=$('Parse Message').first().json;let b=null;try{if($('State Machine').isExecuted)b=$('State Machine').first().json.document_request}catch(e){}const code=b?.code || (String(p.text||'').match(/DOC-[A-F0-9]{20}/i)||[])[0];if(!code)throw new Error('Missing document code');return [{json:{code:code.toUpperCase(),phone:p.phone,inboundId:p.message_id,phone_number_id:p.phone_number_id,fromButton:!!b}}];`});
http('Document Receive','receive');
add('Document Needs Acknowledge?','n8n-nodes-base.if',cond(`={{ !${ctx}.fromButton }}`));
sender('Document Acknowledge',`={{ JSON.stringify({messaging_product:'whatsapp',to:${ctx}.phone,type:'text',text:{body:$('Document Receive').first().json.text || 'تعذر تسجيل الطلب؛ يرجى المحاولة مجدداً.'}}) }}`);
add('Document Queued?','n8n-nodes-base.if',cond(`={{ $('Document Receive').first().json.kind === 'queued' }}`));
http('Document Prepare','prepare');
add('Document Prepared?','n8n-nodes-base.if',cond('={{ $json.ready === true }}'));
add('Document HTML?','n8n-nodes-base.if',cond('={{ !!$json.html }}'));
add('Document HTML Binary','n8n-nodes-base.code',{jsCode:`const r=$('Document Prepare').first().json;if(!r.html)throw new Error('Missing document HTML');return [{json:{},binary:{data:await this.helpers.prepareBinaryData(Buffer.from(r.html,'utf8'),'index.html','text/html')}}];`});
add('Document Convert HTML','n8n-nodes-base.httpRequest',{...convert.parameters,headerParameters:{parameters:[{name:'Gotenberg-Output-Filename',value:'document'}]}},{...(convert.credentials?{credentials:convert.credentials}:{}),continueOnFail:true});
add('Document PDF Base64','n8n-nodes-base.code',{jsCode:`const item=$input.first();if(!item.binary?.data)return [{json:{error:'PDF conversion failed'}}];const bytes=await this.helpers.getBinaryDataBuffer(0,'data');if(bytes.length>15*1024*1024 || bytes.subarray(0,5).toString()!=='%PDF-')return [{json:{error:'Invalid PDF'}}];return [{json:{base64:bytes.toString('base64')}}];`});
http('Document Upload','upload',',base64:$json.base64');
add('Document Uploaded?','n8n-nodes-base.if',cond('={{ $json.ready === true }}'));
add('Document Five Minute Wait','n8n-nodes-base.wait',{resume:'timeInterval',amount:`={{ Math.max(1,Math.ceil((Date.parse($('Document Receive').first().json.sendAfter)-Date.now())/1000)) }}`,unit:'seconds'},{webhookId:randomUUID()});
add('Document Immediate?','n8n-nodes-base.if',cond("={{ $('Document Receive').first().json.waitSeconds === 0 }}"));
http('Document Ready','ready');
add('Document Ready?','n8n-nodes-base.if',cond("={{ $json.kind === 'document' }}"));
add('Document Still Waiting?','n8n-nodes-base.if',cond("={{ $json.kind === 'waiting' }}"));
add('Document Ready Error?','n8n-nodes-base.if',cond("={{ $json.kind !== 'already' }}"));
add('Document Retry Count','n8n-nodes-base.code',{jsCode:`return [{json:{retry:$runIndex+1}}];`});
// At most three bounded readiness rechecks. A missing PDF is not retried indefinitely.
add('Document Retry Allowed?','n8n-nodes-base.if',cond('={{ $json.retry <= 3 }}'));
add('Document Readiness Wait','n8n-nodes-base.wait',{resume:'timeInterval',amount:15,unit:'seconds'},{webhookId:randomUUID()});
sender('Document Send PDF',`={{ JSON.stringify({messaging_product:'whatsapp',to:${ctx}.phone,type:'document',document:$('Document Ready').first().json.document}) }}`);
add('Document Send Accepted?','n8n-nodes-base.if',cond('={{ !!$json.messages?.[0]?.id }}'));
http('Document Accepted','accepted',',providerId:$json.messages?.[0]?.id');
http('Document Failed','failed',",error:'تعذر تجهيز أو إرسال الملف؛ راجع سجل تنفيذ n8n.'");
sender('Document Failure Notice',`={{ JSON.stringify({messaging_product:'whatsapp',to:${ctx}.phone,type:'text',text:{body:$json.text || 'تعذر تجهيز أو إرسال الملف؛ يرجى التواصل مع فريق ACTES.'}}) }}`);
const original=w.connections['Parse Message'];
if (!original?.main?.[0]) throw new Error('Missing parse chain');
w.connections['Parse Message']={main:[[edge('Document Code?')]]};
w.connections['Document Code?']={main:[[edge('Document Context')],original.main[0]]};
const reply=w.connections['Send Reply'];
if(!reply?.main?.[0]) throw new Error('Missing reply chain');
w.connections['Send Reply']={main:[[...reply.main[0],edge('Document Button?')]]};
const chain=(from,...to)=>w.connections[from]={main:[to.map(edge)]};
const branch=(from,yes,no)=>w.connections[from]={main:[yes.map(edge),no.map(edge)]};
branch('Document Button?',['Document Context'],[]);
chain('Document Context','Document Receive');chain('Document Receive','Document Needs Acknowledge?');
branch('Document Needs Acknowledge?',['Document Acknowledge'],['Document Queued?']);chain('Document Acknowledge','Document Queued?');
branch('Document Queued?',['Document Prepare'],[]);chain('Document Prepare','Document Prepared?');
branch('Document Prepared?',['Document Immediate?'],['Document HTML?']);branch('Document HTML?',['Document HTML Binary'],['Document Failed']);
chain('Document HTML Binary','Document Convert HTML');chain('Document Convert HTML','Document PDF Base64');chain('Document PDF Base64','Document Upload');chain('Document Upload','Document Uploaded?');
branch('Document Uploaded?',['Document Immediate?'],['Document Failed']);branch('Document Immediate?',['Document Ready'],['Document Five Minute Wait']);chain('Document Five Minute Wait','Document Ready');chain('Document Ready','Document Ready?');
branch('Document Ready?',['Document Send PDF'],['Document Still Waiting?']);branch('Document Still Waiting?',['Document Retry Count'],['Document Ready Error?']);branch('Document Ready Error?',['Document Failed'],[]);
chain('Document Retry Count','Document Retry Allowed?');branch('Document Retry Allowed?',['Document Readiness Wait'],['Document Failed']);chain('Document Readiness Wait','Document Ready');
chain('Document Send PDF','Document Send Accepted?');branch('Document Send Accepted?',['Document Accepted'],['Document Failed']);chain('Document Failed','Document Failure Notice');
// Keep ambiguous sends 'sending': report the failure without automatically re-sending the PDF.
fixDocumentMenu(w);
fixWhatsappMessageUi(w);
const names=new Set(w.nodes.map(n=>n.name));
for(const [from,c] of Object.entries(w.connections)){if(!names.has(from))throw new Error('Missing '+from);for(const output of c.main||[])for(const e of output)if(!names.has(e.node))throw new Error('Missing '+e.node)}
for(const n of w.nodes){if(n.type==='n8n-nodes-base.code')new (Object.getPrototypeOf(async function(){}).constructor)(n.parameters.jsCode);}
const body={name:'ACTES — ملفات العميل والبوت',nodes:w.nodes,connections:w.connections,settings:w.settings||{}};
const text=JSON.stringify(body,null,2)+'\n';
if(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/.test(text))throw new Error('Embedded credential found');
writeFileSync(output,text);
console.log('Prepared document branch; live workflow not modified. Nodes:',w.nodes.length);
