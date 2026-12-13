# Projeto Escolar — Segurança nas Redes

Site de demonstração: quando a pessoa entra, o site registra o **IP** e a
**localização aproximada** (cidade/estado/país/operadora, pelo IP).
A **localização exata (GPS)** só é registrada se a pessoa clicar no botão
e permitir no navegador. Tudo aparece num **painel protegido por senha**.

A página avisa que é uma demonstração educacional e mostra pra pessoa
exatamente o que foi registrado dela.

## Como rodar no seu computador

Precisa do Node.js instalado (nodejs.org). Não precisa instalar nada além disso.

```bash
cd projeto-seguranca-redes
ADMIN_PASSWORD=minha-senha node server.js
```

- Site (link pra turma entrar): http://localhost:3000
- Painel (só você): http://localhost:3000/painel

No Windows (PowerShell):

```powershell
$env:ADMIN_PASSWORD="minha-senha"; node server.js
```

## Como colocar online pra turma acessar pelo celular

Opções gratuitas: **Render** (render.com) ou **Railway** (railway.app).

1. Crie uma conta e um novo "Web Service" apontando pra esta pasta
   (ou suba os arquivos num repositório do GitHub e conecte).
2. Comando de start: `node server.js`
3. Crie a variável de ambiente `ADMIN_PASSWORD` com a sua senha do painel.
4. O serviço te dá um link público (ex.: `https://seu-projeto.onrender.com`).
   É esse link que você manda pra turma / mostra em QR code na apresentação.
5. Seu painel fica em `https://seu-projeto.onrender.com/painel`.

Observação: no plano gratuito do Render o site "dorme" depois de um tempo
sem acesso e demora ~30s pra acordar no primeiro acesso. Abra o link uns
minutos antes da apresentação.

## O que explicar na apresentação

- **IP:** todo site que você visita recebe seu IP — é assim que a resposta
  volta pra você. Com ele dá pra estimar cidade e operadora, sem permissão.
  É aproximado: não mostra sua casa, e pode errar a cidade.
- **GPS:** localização exata só com a sua permissão no navegador.
  Por isso o cuidado ao clicar em "permitir" em site desconhecido.
- **Outros dados:** idioma, tamanho da tela e navegador também são enviados
  automaticamente e ajudam a identificar ("impressão digital") um aparelho.
- **Como se proteger:** VPN esconde o IP real, negar permissões de
  localização, usar navegador com proteção contra rastreamento, desconfiar
  de links encurtados e QR codes desconhecidos.

## Depois da apresentação

Entre no painel e clique em **"Apagar todas"** pra deletar os dados
registrados da turma.
