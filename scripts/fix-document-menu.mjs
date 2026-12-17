// Apply only the reusable document-menu fix; retain live credentials and all other nodes.
export function fixDocumentMenu(w) {
  const parse = w.nodes.find(n => n.name === 'Parse Message');
  const send = w.nodes.find(n => n.name === 'Document Send PDF');
  if (!parse || !send || !w.nodes.some(n => n.name === 'Document Accepted')) throw new Error('Missing document nodes');
  const marker = '// ACTES_REUSABLE_DOCUMENT_MENU';
  if (!parse.parameters.jsCode.includes(marker)) {
    const old = 'if (btn_context_id) {';
    if (!parse.parameters.jsCode.includes(old)) throw new Error('Button lock not found');
    parse.parameters.jsCode = parse.parameters.jsCode.replace(old,
      `${marker}\nconst reusable_document_choice = /^cq:result:(quote|catalogs|pvsyst|sld|feas)$/.test(text);\nif (btn_context_id && !reusable_document_choice) {`);
  }
  const name = 'Document Options';
  const acknowledge = w.nodes.find(n => n.name === 'Document Acknowledge');
  if (acknowledge && !acknowledge.parameters.jsonBody.includes('خلال لحظات')) {
    acknowledge.parameters.jsonBody = acknowledge.parameters.jsonBody.replace("$('Document Receive').first().json.text ||", "String($('Document Receive').first().json.text || '').replace('سنرسل ملف PDF على واتساب فور تجهيزه.','سيصلك الملف هنا على واتساب خلال لحظات.').replace('سنرسل ملف PDF على واتساب بعد خمس دقائق.','سيصلك الملف هنا على واتساب خلال دقائق.') ||");
  }
  const labels = [['quote','عرض السعر'],['catalogs','كتالوجات المنتجات'],['pvsyst','دراسة الأداء السنوي'],['sld','مخطط SLD'],['feas','دراسة الجدوى الاقتصادية']];
  const rows = labels.map(([id,title]) => ({ id: `cq:result:${id}`, title }));
  const jsonBody = `={{ JSON.stringify({messaging_product:'whatsapp',messaging_account_id:'1172474508677497',to:$('Document Context').first().json.phone,type:'interactive',interactive:{type:'list',body:{text:'يمكنك اختيار ملف آخر من ملفات المنظومة.'},action:{button:'ملفات المنظومة',sections:[{title:'ملفات المنظومة',rows:${JSON.stringify(rows)}}]}}}) }}`;
  const purchaseName = 'Document Purchase';
  const purchaseBody = `={{ JSON.stringify({messaging_product:'whatsapp',messaging_account_id:'1172474508677497',to:$('Document Context').first().json.phone,type:'interactive',interactive:{type:'button',body:{text:'تم إرسال ملف منظومتك. يمكنك الآن متابعة الشراء، أو اختيار ملف آخر من القائمة.'},action:{buttons:[{type:'reply',reply:{id:'cq:result:buy',title:'متابعة الشراء'}}]}}}) }}`;
  const purchase = w.nodes.find(n => n.name === purchaseName);
  if(purchase) purchase.parameters.jsonBody=purchaseBody;
  else w.nodes.push({...send,id:'actes-document-purchase',name:purchaseName,position:[send.position[0]+450,send.position[1]+60],parameters:{...send.parameters,jsonBody:purchaseBody},continueOnFail:true});
  const existing = w.nodes.find(n => n.name === name);
  if (existing) existing.parameters.jsonBody = jsonBody;
  else w.nodes.push({ ...send, id:'actes-reusable-document-options', name, position:[send.position[0]+450,send.position[1]+180], parameters:{...send.parameters,jsonBody}, continueOnFail:true, notes:'Reopen the reusable document menu only after successful PDF delivery.' });
  const outputs = w.connections['Document Accepted'] ||= {main:[[]]};
  outputs.main[0] ||= [];
  outputs.main[0] = outputs.main[0].filter(e => e.node !== name && e.node !== purchaseName);
  outputs.main[0].push({node:purchaseName,type:'main',index:0});
  w.connections[purchaseName] = {main:[[{node:name,type:'main',index:0}]]};
  return w;
}