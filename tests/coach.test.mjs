import test from 'node:test';
import assert from 'node:assert/strict';

let handler;
globalThis.Deno = {
  env: { get: name => name === 'GEMINI_API_KEY' ? 'test-value' : undefined },
  serve: fn => { handler = fn; }
};
await import('../supabase/functions/fitness-coach/index.ts');

const request = body => new Request('http://localhost/fitness-coach', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});

test('chat forwards profile and photo and returns structured coaching', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (_, options) => {
      const payload = JSON.parse(options.body);
      assert.equal(JSON.parse(payload.contents[0].parts[0].text).context.profile.goal, 'Build muscle');
      assert.equal(payload.contents[0].parts[1].inlineData.mimeType, 'image/jpeg');
      return Response.json({ candidates: [{ content: { parts: [{ text: '{"answer":"Train consistently","suggestions":[]}' }] } }] });
    };
    const response = await handler(request({ mode:'chat', message:'Help', context:{ profile:{ goal:'Build muscle' }, catalog:[] }, image:{ mimeType:'image/jpeg', data:'YWJj' } }));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).answer, 'Train consistently');
  } finally { globalThis.fetch = original; }
});

test('reports quota and rejects invalid images', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('', { status:429 });
    assert.equal((await handler(request({ mode:'plan', message:'Plan', context:{} }))).status, 429);
    assert.equal((await handler(request({ mode:'chat', message:'Photo', image:{ mimeType:'text/plain', data:'YWJj' } }))).status, 400);
    assert.equal((await handler(request({ mode:'unknown', message:'Hello' }))).status, 400);
  } finally { globalThis.fetch = original; }
});

test('falls back on 503/404 and strips markdown fences from JSON', async () => {
  const original = globalThis.fetch;
  const called = [];
  try {
    globalThis.fetch = async (url) => {
      called.push(url);
      if (called.length === 1) return new Response('', { status: 503 });
      return Response.json({ candidates: [{ content: { parts: [{ text: '```json\n{"answer":"Recovered","suggestions":[]}\n```' }] } }] });
    };
    const response = await handler(request({ mode:'chat', message:'Hi', context:{ catalog:[] } }));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).answer, 'Recovered');
    assert.equal(called.length, 2);
  } finally { globalThis.fetch = original; }
});

test('food analysis sends catalog and photo without the athlete profile', async () => {
  const original=globalThis.fetch;
  try {
    globalThis.fetch=async (_,options)=>{
      const body=JSON.parse(options.body), input=JSON.parse(body.contents[0].parts[0].text);
      assert.equal(input.foodCatalog[0].code,'ASC001');
      assert.equal(input.context,undefined);
      assert.equal(body.contents[0].parts[1].inlineData.mimeType,'image/jpeg');
      return Response.json({candidates:[{content:{parts:[{text:'{"hasFood":true,"items":[{"name":"Chai","referenceCode":"ASC001","grams":150}]}' }]}}]});
    };
    assert.equal((await handler(request({mode:'food',message:'Identify',foodCatalog:[{code:'ASC001',name:'Chai'}],
      image:{mimeType:'image/jpeg',data:'YWJj'}}))).status,200);
    assert.equal((await handler(request({mode:'food',message:'Identify'}))).status,400);
  } finally {globalThis.fetch=original;}
});

test('food analysis discards non-food and contradictory detections', async () => {
  const original=globalThis.fetch;
  try {
    for (const output of [
      {hasFood:false,items:[{name:'MacBook Air',grams:1250}]},
      {items:[{name:'MacBook Air',grams:1250}]},
      {hasFood:true,items:[{name:'MacBook Air',grams:1250,notes:'No food items visible'}]},
      {hasFood:true,items:[{name:'Dish',grams:0}]}
    ]) {
      globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(output)}]}}]});
      const response=await handler(request({mode:'food',message:'Identify',image:{mimeType:'image/jpeg',data:'YWJj'}}));
      assert.deepEqual(await response.json(),{hasFood:false,items:[]});
    }
  } finally {globalThis.fetch=original;}
});
