// Projeto escolar: Segurança nas Redes
// Registra IP + localização aproximada (pelo IP) de quem entra,
// e localização exata SOMENTE se a pessoa permitir no navegador.
// Painel protegido por senha (variável ADMIN_PASSWORD).

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'troque-esta-senha';
const DATA_FILE = path.join(__dirname, 'visitas.json');

function lerVisitas() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { return []; }
}
function salvarVisitas(v) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(v, null, 2));
}

function pegarIP(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return fwd.split(',')[0].trim();
  return req.socket.remoteAddress || '';
}

// Localização aproximada pelo IP (cidade/estado/país/operadora)
async function geoPorIP(ip) {
  const limpo = ip.replace('::ffff:', '');
  if (limpo === '127.0.0.1' || limpo === '::1' || limpo.startsWith('192.168.') || limpo.startsWith('10.')) {
    return { cidade: 'Rede local (teste)', estado: '', pais: '', operadora: '' };
  }
  try {
    const r = await fetch(`http://ip-api.com/json/${limpo}?lang=pt-BR&fields=status,country,regionName,city,isp,lat,lon`);
    const j = await r.json();
    if (j.status === 'success') {
      return { cidade: j.city, estado: j.regionName, pais: j.country, operadora: j.isp, latAprox: j.lat, lonAprox: j.lon };
    }
  } catch (e) { /* sem internet ou API fora: registra só o IP */ }
  return { cidade: '', estado: '', pais: '', operadora: '' };
}

function enviarJSON(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function enviarArquivo(res, arquivo, tipo) {
  fs.readFile(path.join(__dirname, 'public', arquivo), (err, dados) => {
    if (err) { res.writeHead(404); return res.end('Nao encontrado'); }
    res.writeHead(200, { 'Content-Type': tipo });
    res.end(dados);
  });
}
function lerCorpo(req) {
  return new Promise(resolve => {
    let corpo = '';
    req.on('data', c => corpo += c);
    req.on('end', () => { try { resolve(JSON.parse(corpo || '{}')); } catch { resolve({}); } });
  });
}
function autorizado(req) {
  return req.headers['x-admin-password'] === ADMIN_PASSWORD;
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // Página principal (o que o visitante vê)
  if (url.pathname === '/' ) return enviarArquivo(res, 'index.html', 'text/html; charset=utf-8');

  // Painel (só você)
  if (url.pathname === '/painel') return enviarArquivo(res, 'painel.html', 'text/html; charset=utf-8');

  // Registra a visita quando a página carrega
  if (url.pathname === '/api/visita' && req.method === 'POST') {
    const corpo = await lerCorpo(req);
    const ip = pegarIP(req).replace('::ffff:', '');
    const geo = await geoPorIP(ip);
    const visita = {
      id: Date.now(),
      dataHora: new Date().toISOString(),
      ip,
      ...geo,
      navegador: corpo.navegador || '',
      idioma: corpo.idioma || '',
      tela: corpo.tela || '',
      // Localização exata: só vem se a pessoa clicou em "permitir"
      latitude: corpo.latitude ?? null,
      longitude: corpo.longitude ?? null,
      precisaoMetros: corpo.precisao ?? null,
    };
    const visitas = lerVisitas();
    visitas.unshift(visita);
    salvarVisitas(visitas);
    // Devolve pra pessoa ver o que foi registrado dela (transparência)
    return enviarJSON(res, { ok: true, registrado: visita });
  }

  // Atualiza a visita com o GPS exato (só chega se a pessoa permitiu)
  if (url.pathname === '/api/visita/gps' && req.method === 'POST') {
    const corpo = await lerCorpo(req);
    const visitas = lerVisitas();
    const visita = visitas.find(v => v.id === corpo.id);
    if (!visita) return enviarJSON(res, { erro: 'Visita nao encontrada' }, 404);
    visita.latitude = corpo.latitude ?? null;
    visita.longitude = corpo.longitude ?? null;
    visita.precisaoMetros = corpo.precisao ?? null;
    salvarVisitas(visitas);
    return enviarJSON(res, { ok: true, registrado: visita });
  }

  // Lista as visitas (painel, com senha)
  if (url.pathname === '/api/visitas' && req.method === 'GET') {
    if (!autorizado(req)) return enviarJSON(res, { erro: 'Senha incorreta' }, 401);
    return enviarJSON(res, lerVisitas());
  }

  // Apaga todas as visitas (painel, com senha) - use depois da apresentação
  if (url.pathname === '/api/visitas' && req.method === 'DELETE') {
    if (!autorizado(req)) return enviarJSON(res, { erro: 'Senha incorreta' }, 401);
    salvarVisitas([]);
    return enviarJSON(res, { ok: true });
  }

  res.writeHead(404); res.end('Nao encontrado');
});

servidor.listen(PORT, () => {
  console.log(`Site rodando em http://localhost:${PORT}`);
  console.log(`Painel em       http://localhost:${PORT}/painel`);
});
