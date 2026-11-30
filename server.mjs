import 'dotenv/config';
import express from 'express';
import {resolve} from 'node:path';

const app = express();
const env = process.env;
app.disable('x-powered-by');
app.use('/api/hr', (_req,res,next) => {
  res.set('Cache-Control','no-store');
  next();
});
app.get('/api/hr/form',(req,res)=>{
  if (!env.N8N_FORM_URL?.startsWith('https://')) return res.status(503).send('Set the n8n production form URL.');
  res.redirect(env.N8N_FORM_URL);
});
app.get('/api/hr/dashboard', async (_req,res) => {
  if (!env.N8N_WEBHOOK_BASE || !env.N8N_HEADER_VALUE) {
    return res.status(503).json({error:'Configure the server-side n8n connection.'});
  }
  try {
    const url = env.N8N_WEBHOOK_BASE.replace(/\/$/,'') + '/tt-dashboard';
    const upstream = await fetch(url, {
      redirect:'error',
      signal:AbortSignal.timeout(20000),
      headers:{[env.N8N_HEADER_NAME || 'X-HR-Key']:env.N8N_HEADER_VALUE},
    });
    if (!upstream.ok) {
      return res.status(502).json({error:'n8n could not load the summaries (HTTP '+upstream.status+').'});
    }
    const data = await upstream.json();
    if (!Array.isArray(data.employees)) {
      return res.status(502).json({error:'The n8n response did not contain an employee list.'});
    }
    return res.json({employees:data.employees.map(({id,name,department,summary}) => ({id,name,department,summary}))});
  } catch {
    return res.status(502).json({error:'Could not read summaries from n8n. Check the tunnel and workflow.'});
  }
});

app.use('/api/hr', (_req,res) => res.status(404).json({error:'Unknown HR API route.'}));

if(process.argv.includes('--dev')){
  const {createServer}=await import('vite');
  app.use((await createServer({server:{middlewareMode:true},appType:'spa'})).middlewares);
} else {
  app.use(express.static(resolve('dist')));
  app.get('*',(_,res)=>res.sendFile(resolve('dist/index.html')));
}
app.listen(Number(env.PORT||3000),'0.0.0.0');
