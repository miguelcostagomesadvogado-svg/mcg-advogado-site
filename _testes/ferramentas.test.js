// Testes dos cálculos das ferramentas MCG. Correr com: node _testes/ferramentas.test.js
'use strict';
const path = require('path');
const js = (f) => require(path.join(__dirname, '..', 'ferramentas', 'js', f));
js('mcg-engine.js'); js('tabela-remicao.js'); js('regras-acidentes-trabalho.js'); js('regras-despedimento.js'); js('regras-acidentes-viacao.js'); js('regras-creditos-laborais.js'); js('config-envio.js'); js('mcg-relatorio.js');
const MCG = globalThis.MCG;
let falhas = 0, n = 0;
function igual(nome, obtido, esperado, tol = 0.01) {
  n++;
  if (Math.abs(obtido - esperado) > tol) { falhas++; console.log('FALHA  ' + nome + ': obtido ' + obtido + ', esperado ' + esperado); }
  else console.log('ok     ' + nome);
}
function ok0(nome, cond) { n++; if (!cond) { falhas++; console.log('FALHA  ' + nome); } else console.log('ok     ' + nome); }
const parc = (r, re) => r.parcelas.filter(p => re.test(p.titulo)).reduce((s, p) => s + p.valor, 0);

/* ---------- Acidentes de trabalho ---------- */
// Caso 1: salário 1000 €, subsídios 1000 + 1000 → RA 14 000 €. ITA 100 dias. IPP 10%. Nasceu 1975-06-10, alta 2025-06-01 → 50 anos.
let r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2025-01-15', dataAlta: '2025-06-01', dataNascimento: '1975-06-10', salarioBase: 1000, subsidioFerias: '', subsidioNatal: '', diasITA: 100, tipo: 'IPP', coefIPP: 10 });
igual('AT RA', parc(r, /Retribuição anual/), 14000);
igual('AT ITA 100 dias (14000/365×70%×100)', parc(r, /temporária absoluta/), 14000 / 365 * 0.7 * 100);
igual('AT pensão IPP 10% (14000×70%×10%)', parc(r, /Pensão anual/), 980);
igual('AT capital de remição 50 anos (980×13,636)', parc(r, /Capital de remição/), 980 * 13.636);
// Caso 2: ITA de 400 dias → 365 a 70% + 35 a 75%
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2024-03-01', salarioBase: 1000, diasITA: 400, tipo: 'nenhuma' });
igual('AT ITA 400 dias', parc(r, /temporária absoluta/), 14000 / 365 * (0.7 * 365 + 0.75 * 35));
// Caso 3: IPA com 2 pessoas a cargo → 100% RA; subsídio elevada incapacidade = 12×1,1×IAS 2024 (509,26)
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2024-03-01', salarioBase: 1000, tipo: 'IPA', pessoasACargo: 2 });
igual('AT IPA 2 pessoas a cargo', parc(r, /Pensão anual/), 14000);
igual('AT subsídio elevada incapacidade IPA (IAS 2024)', parc(r, /elevada incapacidade/), 12 * 1.1 * 509.26);
// Caso 4: IPATH → máximo da escala, 70% (na dúvida, a favor do trabalhador)
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', salarioBase: 1000, tipo: 'IPATH' });
igual('AT IPATH 70% (máximo da escala)', parc(r, /Pensão anual/), 14000 * 0.70);
// Bonificação 1,5 automática a partir dos 50 anos
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', dataAlta: '2026-08-01', dataNascimento: '1970-01-01', salarioBase: 1000, tipo: 'IPP', coefIPP: 10 });
igual('AT bonificação automática aos 56 anos (10% × 1,5)', parc(r, /Pensão anual/), 14000 * 0.7 * 0.15);
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', dataAlta: '2026-08-01', dataNascimento: '1970-01-01', salarioBase: 1000, tipo: 'IPP', coefIPP: 10, bonificacao: 'nao' });
igual('AT bonificação desligada pelo utilizador', parc(r, /Pensão anual/), 14000 * 0.7 * 0.10);
// Caso 5: IPP 35% → não há remição obrigatória
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', dataAlta: '2026-08-01', dataNascimento: '1980-01-01', salarioBase: 1500, tipo: 'IPP', coefIPP: 35 });
igual('AT IPP 35% sem capital obrigatório', parc(r, /Capital de remição/), 0);
// Caso 6: IPP 20% mas pensão > 6×RMMG (salário 5000 → RA 70000 → pensão 9800 > 5520) → sem remição
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', dataAlta: '2026-08-01', dataNascimento: '1980-01-01', salarioBase: 5000, tipo: 'IPP', coefIPP: 20 });
igual('AT IPP 20% pensão acima de 6 RMMG: sem remição', parc(r, /Capital de remição/), 0);
// Caso 7: morte — cônjuge 30% + 2 filhos 40%; subsídio por morte 12×1,1×IAS 2026
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', salarioBase: 1000, tipo: 'morte', morte: { conjuge: '30', filhos: 2, funeral: 5000 } });
igual('AT morte cônjuge 30%', parc(r, /Cônjuge/), 4200);
igual('AT morte 2 filhos 40%', parc(r, /Filhos/), 5600);
igual('AT subsídio por morte', parc(r, /Subsídio por morte/), 12 * 1.1 * 537.13);
igual('AT funeral limitado a 4×1,1 IAS', parc(r, /funeral/), 4 * 1.1 * 537.13);
// Caso 8: art. 18.º — IPP 10% → RA × 10%
r = MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2026-02-01', salarioBase: 1000, tipo: 'IPP', coefIPP: 10, culpa: true });
igual('AT art. 18.º IPP 10%', parc(r, /Pensão anual/), 1400);
// Erros
n++; if (!MCG.regras.acidentesTrabalho.calcular({ dataAcidente: '2009-05-01', salarioBase: 1000 }).erro) { falhas++; console.log('FALHA  AT recusa acidentes anteriores a 2010'); } else console.log('ok     AT recusa acidentes anteriores a 2010');
// Idade no aniversário mais próximo
const D = MCG.data;
igual('Idade aniversário mais próximo (49a 7m → 50)', D.idadeAniversarioMaisProximo(D.parse('1975-06-10'), D.parse('2025-01-20')), 50, 0);
igual('Idade aniversário mais próximo (49a 4m → 49)', D.idadeAniversarioMaisProximo(D.parse('1975-06-10'), D.parse('2024-10-01')), 49, 0);

/* ---------- Despedimento ---------- */
const desp = MCG.regras.despedimento;
// Caso A: contrato de 2024-01-01 a 2025-12-31, 1000 €, extinção → 14 dias × 2 anos = 933,33
r = desp.calcular({ modalidade: 'extincao', admissao: '2024-01-01', cessacao: '2025-12-31', rb: 1000, avisoDias: 30, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP compensação 2 anos a 14 dias', r.kpis[0].valor, 1000 / 30 * 14 * 2);
// Caso B: contrato de 2015-01-01 a 2025-12-31 → 12 dias até 30/4/2023 + 14 dias depois
r = desp.calcular({ modalidade: 'coletivo', admissao: '2015-01-01', cessacao: '2025-12-31', rb: 1500, avisoDias: 75, diasFeriasNaoGozados: 0, subFeriasPago: true });
const anos12 = D.anosEntre(D.parse('2015-01-01'), D.parse('2023-04-30')), anos14 = D.anosEntre(D.parse('2023-05-01'), D.parse('2025-12-31'));
igual('DESP 12+14 dias (2015–2025)', r.kpis[0].valor, 1500 / 30 * (12 * anos12 + 14 * anos14));
// Caso C: contrato antigo de 2005-01-01 a 2025-12-31, 1000 € → 30 dias até 31/10/2012 = 7,83 anos × 1000 = 7833 < 12000; + 20 dias 11 meses; + 12 dias até abr/2023; + 14 dias depois; limite 12 000
r = desp.calcular({ modalidade: 'extincao', admissao: '2005-01-01', cessacao: '2025-12-31', rb: 1000, diasFeriasNaoGozados: 0, subFeriasPago: true });
const segC = desp.compensacao(D.parse('2005-01-01'), D.parse('2025-12-31'), 1000, 920, 'sem_termo');
const esperadoC = Math.min(12000, 1000 * D.anosEntre(D.parse('2005-01-01'), D.parse('2012-10-31')) + 1000 / 30 * 20 * D.anosEntre(D.parse('2012-11-01'), D.parse('2013-09-30')) + 1000 / 30 * 12 * D.anosEntre(D.parse('2013-10-01'), D.parse('2023-04-30')) + 1000 / 30 * 14 * D.anosEntre(D.parse('2023-05-01'), D.parse('2025-12-31')));
igual('DESP contrato antigo (2005–2025) com limite', r.kpis[0].valor, esperadoC);
igual('DESP contrato antigo: 4 segmentos', segC.segmentos.length, 4, 0);
// Caso D: contrato antigo enorme: 1990-01-01 → período até 2012 = 22,8 anos × 1000 ≥ 12 000 → mantém o valor do 1.º período
r = desp.calcular({ modalidade: 'extincao', admissao: '1990-01-01', cessacao: '2025-12-31', rb: 1000, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP 1990: mantém 1.º período acima do limite', r.kpis[0].valor, 1000 * D.anosEntre(D.parse('1990-01-01'), D.parse('2012-10-31')));
// Caso E: transitório 18 dias — contrato de 2012-01-01 (tinha <3 anos a 1/10/2013): 20 dias até 30/9/2013; 18 dias até 31/12/2014; 12 dias até 30/4/2023; 14 depois
const segE = desp.segmentos(D.parse('2012-01-01'), D.parse('2025-12-31'), 'sem_termo');
igual('DESP transitório 2012: 18 dias até 31/12/2014', segE.find(s => s.dias === 18).anos, D.anosEntre(D.parse('2013-10-01'), D.parse('2014-12-31')), 1e-9);
// Caso F: caducidade termo certo 2024-01-01 a 2025-12-31 → 24 dias × 2 anos
r = desp.calcular({ modalidade: 'termo_certo', admissao: '2024-01-01', cessacao: '2025-12-31', rb: 1000, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP termo certo 24 dias × 2 anos', r.kpis[0].valor, 1000 / 30 * 24 * 2);
// Caso G: ilícito 2 anos e 3 meses → 3 anos (fração conta como ano) × 30 dias = 3000; mínimo 3 meses = 3000
r = desp.calcular({ modalidade: 'ilicito', admissao: '2023-01-01', cessacao: '2025-03-31', rb: 1200, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP ilícito 3 anos × 45 dias (1200 €)', r.kpis[0].valor, 5400);
// Termo iniciado antes de 1/5/2023: 24 dias por todo o contrato
r = desp.calcular({ modalidade: 'termo_certo', admissao: '2021-01-01', cessacao: '2025-12-31', rb: 1000, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP termo anterior a 2023: 24 dias × 5 anos', r.kpis[0].valor, 1000 / 30 * 24 * 5);
// Subsídio de férias vencido presume-se em falta
r = desp.calcular({ modalidade: 'denuncia', admissao: '2020-01-01', cessacao: '2025-06-30', rb: 1000, diasFeriasNaoGozados: 0 });
igual('DESP subsídio de férias vencido em falta por defeito', parc(r, /Subsídio de férias vencido/), 1000);
// Caso H: proporcionais — cessação a 30/6/2025, admissão 2020, 1000 €: férias prop = 1000×181/365, Natal idem
r = desp.calcular({ modalidade: 'denuncia', admissao: '2020-01-01', cessacao: '2025-06-30', rb: 1000, diasFeriasNaoGozados: 22, subFeriasPago: false });
igual('DESP férias proporcionais (181/365)', parc(r, /^Férias proporcionais/), 1000 * 181 / 365);
igual('DESP Natal proporcional', parc(r, /Natal/), 1000 * 181 / 365);
igual('DESP férias vencidas 22 dias', parc(r, /vencidas/), 1000);
igual('DESP subsídio de férias vencido', parc(r, /Subsídio de férias vencido/), 1000);
// Caso I: limite 20 RMMG e 240 RMMG: salário 25 000 €, 2015-2025, RMMG 920 → base limitada a 18 400
r = desp.calcular({ modalidade: 'coletivo', admissao: '2015-01-01', cessacao: '2025-12-31', rb: 25000, diasFeriasNaoGozados: 0, subFeriasPago: true });
igual('DESP base limitada a 20 RMMG (2025: 870)', r.kpis[0].valor, Math.min(240 * 870, 20 * 870 / 30 * (12 * anos12 + 14 * anos14)));
// Caso J: conferência do recibo
r = desp.calcular({ modalidade: 'extincao', admissao: '2024-01-01', cessacao: '2025-12-31', rb: 1000, avisoDias: 30, diasFeriasNaoGozados: 0, subFeriasPago: true, recibo: { compensacao: 500, propFerias: 1000, propSubFerias: 1000, natal: 1000 } });
igual('DESP conferência: falta 433,33 de compensação', r.conferencia.diferenca, 1000 / 30 * 14 * 2 - 500);

/* ---------- Acidentes de viação ---------- */
const av = MCG.regras.acidentesViacao;
ok0('AV esperança de vida: mulher à nascença = 84,26', Math.abs(av.anosRestantes(0, 'F') - 84.26) < 1e-9);
ok0('AV esperança de vida: homem aos 65 = 18,49', Math.abs(av.anosRestantes(65, 'M') - 18.49) < 1e-9);
// Caso AV1: homem, 40 anos na consolidação, 1200 € × 14, ITA 120 + ITP 60 a 50 %, 8 pontos, fisioterapia 20×25 + 2 consultas × 50
const anos40 = Math.round(av.anosRestantes(40, 'M') * 100) / 100;
r = av.calcular({ dataAcidente: '2025-03-10', dataNascimento: '1985-05-01', sexo: 'M', dataConsolidacao: '2026-01-15', rendimento: 1200, meses: 14, diasITA: 120, diasITP: 60, pctITP: 50, pontosDFP: 8, fisioSessoes: 20, fisioPreco: 25, consultasAno: 2, consultaPreco: 50, danosMateriais: 3000 });
igual('AV rendimentos perdidos (16800/365 × 150)', parc(r, /Rendimentos perdidos/), 16800 / 365 * 150);
igual('AV dano biológico (16800 × 8% × anos × 0,8)', parc(r, /défice funcional/), 16800 * 0.08 * anos40 * 0.8);
igual('AV tratamentos futuros (600 × anos × 0,8)', parc(r, /futuras/), 600 * anos40 * 0.8);
// Caso AV2: sem rendimento → dano biológico com 14 × RMMG 2026 (920)
r = av.calcular({ dataAcidente: '2026-01-10', dataNascimento: '2006-01-01', sexo: 'F', dataConsolidacao: '2026-06-01', pontosDFP: 5 });
igual('AV sem rendimento: base 14 × RMMG', parc(r, /défice funcional/), 920 * 14 * 0.05 * Math.round(av.anosRestantes(20, 'F') * 100) / 100 * 0.8);
// Caso AV3: ajuda de terceira pessoa futura 10 h/semana, valor/hora = 920×14/2080
r = av.calcular({ dataAcidente: '2026-01-10', dataNascimento: '1956-01-01', sexo: 'M', dataConsolidacao: '2026-06-01', ajudaHorasFuturo: 10 });
igual('AV ajuda futura', parc(r, /no futuro/), 10 * 52 * 920 * 14 / 2080 * Math.round(av.anosRestantes(70, 'M') * 100) / 100 * 0.8);
// Caso AV4: proposta parcial → diferença e alerta
r = av.calcular({ dataAcidente: '2025-03-10', dataNascimento: '1985-05-01', sexo: 'M', dataConsolidacao: '2026-01-15', rendimento: 1200, diasITA: 100, pontosDFP: 4, proposta: { perdas: 4602.74, dfp: 5000 } });
igual('AV conferência: diferença só no dano biológico', r.conferencia.diferenca, parc(r, /défice funcional/) - 5000);
ok0('AV conferência: alerta de proposta abaixo da estimativa', /abaixo da estimativa/.test(r.alertas[0].texto));
ok0('AV conferência: perguntas incluem danos não patrimoniais', /não atribui valor aos danos não patrimoniais/.test(r.conferencia.html));
// Caso AV5: morte — alimentos 1000×14×2/3×20×0,8 + funeral; proposta global sem discriminação
r = av.calcular({ morte: true, dataAcidente: '2026-02-01', dataNascimento: '1980-01-01', rendimento: 1000, anosDependencia: 20, funeral: 3000, proposta: { global: 50000 } });
igual('AV morte: perda de alimentos (sem dedução de 1/3)', parc(r, /alimentos/), 14000 * 20 * 0.8);
ok0('AV morte: proposta global pede discriminação', /discriminação/.test(r.conferencia.html));
// Erros e prescrição
ok0('AV recusa sem data de nascimento', !!av.calcular({ dataAcidente: '2026-01-01' }).erro);
ok0('AV alerta de prescrição passada', /prescrição/.test(av.calcular({ dataAcidente: '2020-01-01', dataNascimento: '1980-01-01' }).alertas[0].texto));

// DNP: máximos da jurisprudência
r = av.calcular({ dataAcidente: '2025-03-10', dataNascimento: '1985-05-01', dataConsolidacao: '2026-01-15', pontosDFP: 8 });
igual('AV DNP referência, 6 a 15 pontos (TRE 3210/23.9)', r.dnpMaxTotal, 80000);
r = av.calcular({ dataAcidente: '2025-03-10', dataNascimento: '1985-05-01', pontosDFP: 31 });
igual('AV DNP referência, 16 a 40 pontos (TRP 1662/19.0)', r.dnpMaxTotal, 150000);
r = av.calcular({ morte: true, dataAcidente: '2026-02-01', dataNascimento: '1980-01-01', conjuge: true, filhos: 2, progenitores: 2, sofrimento: true });
igual('AV DNP morte: vida + sofrimento + cônjuge + 2 filhos (pais excluídos)', r.dnpMaxTotal, 110000 + 20000 + 50000 + 100000);
r = av.calcular({ morte: true, dataAcidente: '2026-02-01', dataNascimento: '2004-01-01', progenitores: 2 });
igual('AV DNP morte sem cônjuge nem filhos: vida + 2 pais', r.dnpMaxTotal, 110000 + 100000);

/* ---------- Relatório por email: link e limites ---------- */
function ok(nome, cond) { n++; if (!cond) { falhas++; console.log('FALHA  ' + nome); } else console.log('ok     ' + nome); }
const P = MCG.pedido, CFG = MCG.envio;
const dadosD = { modalidade: 'coletivo', admissao: '2015-03-01', cessacao: '2025-02-28', rb: 1200, recibo: {} };
const cod = P.codificar({ f: 'desp', e: 'joão@exemplo.pt', t: '2026-12-21T10:00:00Z', d: dadosD });
const dec = P.descodificar(cod);
ok('Link: só usa caracteres seguros para URL', /^[A-Za-z0-9_-]+$/.test(cod));
ok('Link: descodifica email com acentos e dados', dec && dec.e === 'joão@exemplo.pt' && dec.d.rb === 1200);
igual('Link: o cálculo refeito a partir do link é igual ao original', MCG.regras.despedimento.calcular(dec.d).kpis[0].valor, MCG.regras.despedimento.calcular(dadosD).kpis[0].valor);
ok('Link: recusa link inválido', P.descodificar('xx') === null && P.descodificar('') === null);
ok('Link: recusa ferramenta desconhecida', P.descodificar(P.codificar({ f: 'zz', e: 'a@b.pt', t: '2026-12-21', d: {} })) === null);
ok('Link: expira ao fim de 7 dias', P.expirado(dec, Date.parse('2026-12-28T10:00:01Z'), CFG.validadeDias) && !P.expirado(dec, Date.parse('2026-12-28T09:00:00Z'), CFG.validadeDias));
let t0 = Date.parse('2026-12-21T09:00:00Z'), e = null, rr;
for (let i = 0; i < CFG.limiteDiario; i++) { rr = P.podePedir(e, 'a@b.pt', t0 + i * 60000, CFG); ok('Limite: pedido ' + (i + 1) + ' aceite', rr.ok); e = rr.estado; }
ok('Limite: pedido acima do limite diário recusado', !P.podePedir(e, 'outro@b.pt', t0 + 300000, CFG).ok);
ok('Limite: pedido com menos de 30 s recusado', !P.podePedir(P.podePedir(null, 'a@b.pt', t0, CFG).estado, 'a@b.pt', t0 + 5000, CFG).ok);
ok('Limite: no dia seguinte volta a aceitar', P.podePedir(e, 'a@b.pt', t0 + 86400000, CFG).ok);

/* ---------- Créditos laborais (contas feitas à mão, com a fórmula ao lado) ---------- */
const CL = MCG.regras.creditosLaborais;
const cl = (o) => CL.calcular(Object.assign({ cessou: false, admissao: '2020-01-01', regiao: 'C', horas: 40, dias: 5, dataRef: '2026-12-22', salarios: [{ de: '2020-01', base: 1040 }] }, o));
const HR = 1040 * 12 / 2080; // 6,00 € por hora
igual('CL valor da hora: 1040 × 12 ÷ (52 × 40) = 6 €', CL.valorHora(1040, 40), 6);
// Um mês: 10 dias com 3 horas extra + 8 h em folga → 10×6×1,25 + 20×6×1,375 + 8×6×1,5 = 75 + 165 + 72
r = cl({ extras: [{ de: '2025-03', ate: '2025-03', dias: 10, hdia: 3, hdesc: 8 }] });
igual('CL horas extra até 100 h/ano', parc(r, /Horas extra\/trabalho suplementar em 2025/), 312);
igual('CL juros: 312 × 4% × 631 dias ÷ 365 (31/3/2025 a 22/12/2026)', r.juros, 312 * 0.04 * 631 / 365);
igual('CL total = capital + juros', r.total, r.capital + r.juros);
// Mais de 100 h: 20 dias × 2 h em janeiro, fevereiro e março (120 h). Março: 100 − 80 = 20 h na 1.ª hora ao valor baixo; as 20 h seguintes a +75%
r = cl({ extras: [{ de: '2025-01', ate: '2025-03', dias: 20, hdia: 2 }] });
igual('CL horas extra acima de 100 h/ano (2 × 315 + 20×6×1,25 + 20×6×1,75)', parc(r, /Horas extra\/trabalho suplementar em 2025/), 2 * (20 * 6 * 1.25 + 20 * 6 * 1.375) + 150 + 210);
// Antes de 1/5/2023 não há acréscimo reforçado; depois, contam as horas de janeiro a abril
r = cl({ mesFerias: false, media: false, extras: [{ de: '2023-01', ate: '2023-05', dias: 20, hdia: 2 }] });
igual('CL 2023: jan-abr ao valor antigo, maio já acima das 100 h', parc(r, /Horas extra\/trabalho suplementar em 2023/), 4 * 315 + 20 * 6 * 1.5 + 20 * 6 * 1.75);
// Regime até 31/7/2012: 50% / 75% / 100%; desde 1/8/2012: 25% / 37,5% / 50%
r = cl({ admissao: '2010-01-01', salarios: [{ de: '2010-01', base: 1040 }], extras: [{ de: '2012-07', ate: '2012-08', dias: 10, hdia: 2, hdesc: 8 }] });
igual('CL julho/2012 (50/75/100) + agosto/2012 (25/37,5/50)', parc(r, /Horas extra\/trabalho suplementar em 2012/), (90 + 105 + 96) + (75 + 82.5 + 72));
ok0('CL horas com mais de 5 anos: aviso da prova por documento', r.maisDe5Anos === r.capital && r.alertas.some(a => /cinco anos/.test(a.texto)));
// Hora extra à noite: 25% sobre a hora já com o acréscimo → 10 h × 6 × 1,25 = 75; 4 h à noite: 4 × 7,5 × 25% = 7,50
r = cl({ extras: [{ de: '2025-03', dias: 10, hdia: 1, noite: 4 }] });
igual('CL horas extra à noite', parc(r, /Horas extra\/trabalho suplementar em 2025/), 82.5);
// Já pago: desconta-se mês a mês e o excesso de um mês não passa para outro
r = cl({ extras: [{ de: '2025-03', dias: 10, hdia: 1, pago: 50 }, { de: '2025-04', dias: 1, hdia: 1, pago: 500 }] });
igual('CL desconta o que já foi pago (75 − 50; 7,50 − 7,50)', parc(r, /Horas extra\/trabalho suplementar em 2025/), 25);
// Folga compensatória não dada: 2 dias × 8 h × 6 €
r = cl({ extras: [{ de: '2025-03', hdesc: 16, folgas: 2 }] });
igual('CL folgas compensatórias em falta', parc(r, /Folgas compensatórias/), 96);
igual('CL trabalho nesses dias de folga (16 × 6 × 1,5)', parc(r, /Horas extra\/trabalho suplementar em 2025/), 144);
// Feriados: 8 h no horário normal → 50% = 24 €; fora do horário → 8 × 6 × 1,5 = 72 €
r = cl({ feriados: [{ de: '2025-06', horas: 8, tipo: 'normal' }, { de: '2025-12', horas: 8, tipo: 'extra' }] });
igual('CL feriado no horário normal', parc(r, /no horário normal em 2025/), 24);
igual('CL feriado fora do horário', parc(r, /fora do horário em 2025/), 72);
r = cl({ extras: [{ de: '2025-01', ate: '2025-02', dias: 20, hdia: 2.5 }], feriados: [{ de: '2025-03', horas: 8, tipo: 'extra' }] });
igual('CL feriado fora do horário já depois das 100 h: +100%', parc(r, /fora do horário em 2025/), 96);
// Trabalho noturno: 80 h × 6 × 25% = 120 €
r = cl({ noite: [{ de: '2025-03', horas: 80 }] });
igual('CL trabalho noturno', parc(r, /Trabalho noturno em 2025/), 120);
r = cl({ noite: [{ de: '2025-03', horas: 80 }], noiteExc: true });
ok0('CL trabalho noturno nas exceções do art. 266.º, n.º 3: não soma, mas informa', r.total === 0 && r.alertas.some(a => /120,00/.test(a.texto)));
// Ano completo de horas extra: 11 meses (agosto de férias) e média nas férias e no subsídio
r = cl({ extras: [{ de: '2025-01', ate: '2025-12', dias: 8, hdia: 1 }] });
igual('CL ano completo: 11 meses × 8 h × 6 × 1,25 (88 h)', parc(r, /Horas extra\/trabalho suplementar em 2025/), 660);
igual('CL média nas férias e no subsídio de férias: 660 ÷ 12 × 2', parc(r, /Média/), 110);
r = cl({ extras: [{ de: '2025-01', ate: '2025-10', dias: 8, hdia: 1 }] });
igual('CL menos de 11 meses no ano: sem média', parc(r, /Média/), 0);
// Isenção de horário: 1 h por dia: 5 × 52 ÷ 12 = 21,6667 h × 6 × 1,25 = 162,50 €
r = cl({ iht: [{ de: '2025-03', tipo: 'dia' }] });
igual('CL isenção de horário, 1 hora por dia', parc(r, /Isenção de horário em/), 162.5);
r = cl({ iht: [{ de: '2025-03', tipo: 'semana' }] });
igual('CL isenção de horário, 2 horas por semana (4,3333 × 6 × (1,25 + 1,375))', parc(r, /Isenção de horário em/), 52 / 12 * 6 * 2.625);
// Salário mínimo: 2025 = 870 €. Recebia 820 €: 50 × 12 + Natal 50 + férias 50 = 700 €
r = cl({ admissao: '2024-01-01', cessou: true, cessacao: '2025-12-31', salarios: [{ base: 820 }], diferencas: true });
igual('CL diferenças para o salário mínimo de 2025', r.capital, 700);
r = cl({ admissao: '2025-07-01', cessou: true, cessacao: '2025-12-31', salarios: [{ base: 820 }], diferencas: true });
igual('CL diferenças: 6 meses × 50 + Natal proporcional 184/365', r.capital, 300 + 50 * 184 / 365);
r = cl({ admissao: '2025-02-15', cessou: true, cessacao: '2025-03-31', salarios: [{ base: 820 }], diferencas: true });
igual('CL diferenças: mês incompleto (14 de 28 dias) + 1 mês', r.capital, 25 + 50);
r = cl({ admissao: '2025-01-01', cessou: true, cessacao: '2025-03-31', horas: 20, parcial: true, salarios: [{ base: 435 }], diferencas: true });
ok0('CL tempo parcial: metade do salário mínimo está certo', !!r.erro);
r = cl({ salarios: [{ base: 800 }], extras: [{ de: '2025-03', dias: 1, hdia: 1 }] });
igual('CL salário abaixo do mínimo: a hora calcula-se pelo mínimo (870 × 12 ÷ 2080 × 1,25)', parc(r, /Horas extra/), 870 * 12 / 2080 * 1.25);
igual('CL salário mínimo dos Açores 2026 (920 × 1,05)', CL.minimo(D.parse('2026-03-01'), 'A').valor, 966);
igual('CL salário mínimo da Madeira 2026', CL.minimo(D.parse('2026-03-01'), 'M').valor, 980);
igual('CL salário mínimo da Madeira 2016 (530 × 1,02)', CL.minimo(D.parse('2016-03-01'), 'M').valor, 540.6);
r = cl({ salarios: [{ de: '2020-01', base: 1040 }], diferencas: true, devidos: [{ de: '2026-01', ate: '2026-03', base: 1100 }] });
igual('CL diferenças para o contrato coletivo: 60 × 3 meses', r.capital, 180);
// Salários em atraso: 3 meses × 1000; Natal de 2025 vence a 15/12
r = cl({ atrasos: [{ tipo: 'salario', de: '2026-01', ate: '2026-03', valor: 1000 }, { tipo: 'natal', de: '2025-12', valor: 1040 }] });
igual('CL salários e Natal em atraso', r.capital, 4040);
igual('CL juros com o vencimento de cada um', r.juros, [325, 297, 266].reduce((t, d) => t + 1000 * 0.04 * d / 365, 0) + 1040 * 0.04 * 372 / 365, 0.02);
// Caso real: TRE 02/10/2025, proc. 2141/24.0T8FAR.E1 — 824 €, 9 dias de férias: 342,28 € (dias) e 1.026,84 € (triplo)
r = cl({ admissao: '2023-02-13', cessou: true, cessacao: '2024-05-21', salarios: [{ base: 824 }], ferias: [{ ano: 2024, dias: 9, impediu: true }] });
igual('CL caso real TRE 2/10/2025: valor de 9 dias de férias', parc(r, /valor dos dias/), 342.28);
igual('CL caso real TRE 2/10/2025: triplo', parc(r, /triplo/), 1026.84, 0.011);
r = cl({ ferias: [{ ano: 2025, dias: 10, impediu: false }] });
ok0('CL férias por gozar com contrato em vigor: não entram no total', r.total === 0 && r.parcelas[0].valor === 480);
r = cl({ ferias: [{ ano: 2024, dias: 10, impediu: true }] });
igual('CL férias impedidas, contrato em vigor: só o triplo (48 × 10 × 3)', r.capital, 1440);
// Formação: contrato de 2015 a 30/6/2026 → 2021 a 2025 (40 h) + 2026 (181/365 × 40); 2020 já caducou a 31/12/2025
r = cl({ admissao: '2015-01-01', salarios: [{ base: 1040 }], cessou: true, cessacao: '2026-06-30', formacao: true, formDada: [{ ano: 2023, horas: 15 }] });
igual('CL formação na cessação', r.capital, (200 - 15 + 40 * 181 / 365) * 6, 0.03);
ok0('CL formação de 2020 já caducada', !r.parcelas.some(p => /2020/.test(p.titulo)));
r = cl({ admissao: '2015-01-01', salarios: [{ base: 1040 }], formacao: true });
ok0('CL formação com contrato em vigor: só informa', r.total === 0 && r.alertas.some(a => /formação em falta/.test(a.texto)));
// Prescrição: cessação a 15/3/2026 → conta de 16/3/2026 → último dia 16/3/2027
r = cl({ cessou: true, cessacao: '2026-03-15', extras: [{ de: '2025-03', dias: 1, hdia: 1 }] });
ok0('CL prescrição: um ano a partir do dia seguinte', r.prescricao === '2027-03-16');
r = cl({ cessou: true, cessacao: '2025-03-15', extras: [{ de: '2025-03', dias: 1, hdia: 1 }] });
ok0('CL prescrição já passada: aviso no topo', /prescritos/.test(r.alertas[0].texto));
// Aumentos de salário: cada mês usa o salário desse mês
r = cl({ salarios: [{ de: '2020-01', base: 1040 }, { de: '2025-02', base: 1040, diut: 52 }], extras: [{ de: '2025-01', ate: '2025-02', dias: 10, hdia: 1 }] });
igual('CL salário diferente em cada mês e diuturnidades na hora', parc(r, /Horas extra/), 75 + 10 * (1092 * 12 / 2080) * 1.25);
r = cl({ salarios: [{ de: '2020-01', base: 1040, outras: 200 }], extras: [{ de: '2025-01', dias: 10, hdia: 1 }] });
igual('CL outras prestações não entram na hora extra (STJ 24/5/2023)', parc(r, /Horas extra/), 75);
// Erros de preenchimento
ok0('CL erro: período antes da admissão', /antes da admissão/.test(cl({ extras: [{ de: '2019-12', dias: 1, hdia: 1 }] }).erro));
ok0('CL erro: período depois do fim', /mês atual/.test(cl({ extras: [{ de: '2026-01', ate: '2027-01', dias: 1, hdia: 1 }] }).erro));
ok0('CL erro: nada preenchido', !!cl({}).erro);
ok0('CL erro: horas à noite a mais', /noite/.test(cl({ extras: [{ de: '2025-01', dias: 1, hdia: 1, noite: 3 }] }).erro));
ok0('CL erro: novo salário com data anterior à admissão', cl({ salarios: [{ base: 1040 }, { de: '2010-01', base: 1200 }] }).passo === 1);
ok0('CL aviso: um só salário para vários anos', cl({ salarios: [{ base: 1040 }], extras: [{ de: '2024-01', ate: '2025-03', dias: 1, hdia: 1 }] }).alertas.some(a => /um só salário/.test(a.texto)));
// Exemplo publicado na página: 1.200 €, 10 dias × 2 h por mês em 2025 (agosto de férias)
r = cl({ salarios: [{ base: 1200 }], extras: [{ de: '2025-01', ate: '2025-12', dias: 10, hdia: 2 }] });
igual('CL exemplo da página: horas extra', parc(r, /Horas extra\/trabalho suplementar em/), 2258.65);
igual('CL exemplo da página: total sem juros', r.capital, 2635.09);
r = cl({ extras: [{ de: '2022-03', ate: '2026-11', dias: 12, hdia: 1.5, hdesc: 8, folgas: 1, noite: 6, pago: 40 }], noite: [{ de: '2024-01', ate: '2024-12', horas: 30 }], feriados: [{ de: '2024-01', ate: '2024-12', horas: 40, tipo: 'normal' }], iht: [{ de: '2021-01', ate: '2021-12', tipo: 'dia' }], diferencas: true });
igual('CL o mapa mensal bate com as parcelas (capital)', Object.values(r.mapa).reduce((t, x) => t + x.falta, 0), r.capital, 0.005);
igual('CL o mapa mensal bate com as parcelas (juros)', Object.values(r.mapa).reduce((t, x) => t + x.juros, 0), r.juros, 0.01);
const codCL = P.descodificar(P.codificar({ f: 'cl', e: 'a@exemplo.pt', t: '2026-12-22T10:00:00Z', d: { cessou: false, admissao: '2020-01-01', horas: '40', dias: '5', dataRef: '2026-12-22', salarios: [{ de: '2020-01', base: '1040' }], extras: [{ de: '2025-03', ate: '', dias: '10', hdia: '3', hdesc: '8' }] } }));
igual('CL link do relatório refaz o mesmo cálculo', CL.calcular(codCL.d).capital, 312);

/* ---------- «Ainda vou a tempo?» (prazos) ---------- */
js('regras-prazos.js');
const PZ = MCG.regras.prazos, H = { hoje: '2026-12-30' };
const lim = (id, d, o) => { const x = PZ.calcular(id, d, Object.assign({}, H, o || {})); return x.erro ? 'ERRO ' + x.erro : MCG.data.iso(x.limite); };
const eq = (nome, a, b) => ok0(nome + ' (' + a + ')', a === b);
eq('PZ despedimento: 1/12/2026 + 60 dias', lim('despedimento', '2026-12-01'), '2027-01-30');
eq('PZ despedimento coletivo: 31/8/2026 + 6 meses (fevereiro não tem dia 31)', lim('despedimento-coletivo', '2026-08-31'), '2027-02-28');
eq('PZ acordo de saída: 28/12/2026 + 7 dias', lim('acordo-saida', '2026-12-28'), '2027-01-04');
eq('PZ créditos laborais: 28/2/2026 + 1 ano', lim('creditos-laborais', '2026-02-28'), '2027-02-28');
eq('PZ créditos laborais: 29/2/2024 + 1 ano (ano comum)', lim('creditos-laborais', '2024-02-29'), '2025-02-28');
eq('PZ nota de culpa: quarta 30/12/2026 + 10 dias úteis', lim('nota-de-culpa', '2026-12-30'), '2027-01-13');
eq('PZ multa de trânsito: segunda 7/12/2026 + 15 dias úteis', lim('multa-transito', '2026-12-07'), '2026-12-28');
eq('PZ justa causa: 15/12/2026 + 30 dias', lim('justa-causa', '2026-12-15'), '2027-01-14');
eq('PZ acidente de trabalho, participação: 29/12/2026 + 48 horas', lim('at-participar', '2026-12-29'), '2026-12-31');
eq('PZ acidente de trabalho, tribunal: alta a 10/3/2026 + 1 ano', lim('at-tribunal', '2026-03-10'), '2027-03-10');
eq('PZ acidente de viação: 15/1/2024 + 3 anos', lim('viacao', '2024-01-15'), '2027-01-15');
eq('PZ pensão de alimentos: 8/1/2022 + 5 anos', lim('pensao-alimentos', '2022-01-08'), '2027-01-08');
eq('PZ herança: 20/5/2017 + 10 anos', lim('heranca', '2017-05-20'), '2027-05-20');
eq('PZ queixa-crime: 31/8/2026 + 6 meses', lim('queixa-crime', '2026-08-31'), '2027-02-28');
eq('PZ fraude bancária: 30/11/2025 + 13 meses', lim('fraude-bancaria', '2025-11-30'), '2026-12-30');
eq('PZ contestar ação: 10/12/2026 + 30 dias seguidos, sem descontar férias judiciais', lim('contestar-acao', '2026-12-10'), '2027-01-09');
eq('PZ embargos: 10/12/2026 + 20 dias', lim('embargos', '2026-12-10'), '2026-12-30');
eq('PZ senhorio opõe-se à renovação: 30/6/2027 menos 120 dias', lim('renovacao-senhorio', '2027-06-30', { opcao: 1, futuro: true }), '2027-03-02');
eq('PZ inquilino opõe-se à renovação: 30/6/2027 menos 90 dias', lim('renovacao-inquilino', '2027-06-30', { opcao: 1, futuro: true }), '2027-04-01');
eq('PZ impostos: facto em 15/6/2018 → fim de 2018 + 8 anos', lim('impostos', '2018-06-15'), '2026-12-31');
eq('PZ renda: última atualização a 1/2/2026 → a partir de 1/2/2027', lim('renda-atualizacao', '2026-02-01'), '2027-02-01');
eq('PZ óbito às Finanças: óbito em março → fim de junho', lim('obito-financas', '2026-03-31'), '2026-06-30');
eq('PZ óbito às Finanças: 10/10/2026 → 31/1/2027', lim('obito-financas', '2026-10-10'), '2027-01-31');
eq('PZ óbito às Finanças: 5/11/2026 → 28/2/2027 (fevereiro)', lim('obito-financas', '2026-11-05'), '2027-02-28');
eq('PZ compra online: recebida a 20/12/2026 + 14 dias', lim('compra-online', '2026-12-20'), '2027-01-03');
eq('PZ garantia: entrega a 15/1/2024 + 3 anos', lim('garantia', '2024-01-15'), '2027-01-15');
eq('PZ fatura de serviços: consumo até 31/8/2026 + 6 meses', lim('fatura-servicos', '2026-08-31'), '2027-02-28');
eq('PZ Segurança Social: 20/1/2022 + 5 anos', lim('seguranca-social', '2022-01-20'), '2027-01-20');
ok0('PZ fatura de serviços com consumo até 31/5/2026: já prescreveu a 30/12/2026', (x => x.estado === 'ja' && x.sentido === 'apartir' && x.dias === -30)(PZ.calcular('fatura-servicos', '2026-05-31', H)));
ok0('PZ garantia de 3 anos já terminada: estado «passou»', PZ.calcular('garantia', '2023-06-01', H).estado === 'passou');
ok0('PZ são 34 situações em 8 áreas, todas com fichas', PZ.LISTA.length === 34 && PZ.AREAS.length === 8 && PZ.AREAS.every(a => PZ.LISTA.some(f => f.area === a.id)));
let pz = PZ.calcular('despedimento', '2026-10-01', H);
ok0('PZ estado «passou» quando o limite já ficou para trás', pz.estado === 'passou' && pz.dias === -30);
pz = PZ.calcular('despedimento', '2026-11-10', H);
ok0('PZ estado «urgente» com 15 dias ou menos', pz.estado === 'urgente' && pz.dias === 10);
pz = PZ.calcular('impostos', '2018-06-15', H);
ok0('PZ impostos: ainda não prescreveu a 30/12/2026', pz.estado === 'ainda' && pz.sentido === 'apartir');
ok0('PZ recusa datas futuras nos prazos que contam para a frente', !!PZ.calcular('despedimento', '2027-02-01', H).erro);
ok0('PZ pede a duração do contrato na oposição à renovação', !!PZ.calcular('renovacao-senhorio', '2027-06-30', { hoje: '2026-12-30', futuro: true }).erro);
ok0('PZ todas as fichas têm regra, norma, lei conhecida e pergunta', PZ.LISTA.every(f => f.regra && f.norma && PZ.LEIS[f.lei] && f.pergunta && PZ.AREAS.some(a => a.id === f.area)));
ok0('PZ ids únicos', new Set(PZ.LISTA.map(f => f.id)).size === PZ.LISTA.length);
// lado seguro: nenhum prazo «até» dá mais dias do que a regra seca
ok0('PZ prazos em dias nunca dão tempo a mais', PZ.LISTA.filter(f => f.tipo === 'dias').every(f => { const x = PZ.calcular(f.id, '2026-06-01', H); return Math.round((x.limite - x.inicio) / 86400000) === f.n; }));

console.log('\n' + (n - falhas) + '/' + n + ' testes passaram.');
process.exit(falhas ? 1 : 0);
