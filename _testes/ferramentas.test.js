// Testes dos cálculos das ferramentas MCG. Correr com: node _testes/ferramentas.test.js
'use strict';
const path = require('path');
const js = (f) => require(path.join(__dirname, '..', 'ferramentas', 'js', f));
js('mcg-engine.js'); js('tabela-remicao.js'); js('regras-acidentes-trabalho.js'); js('regras-despedimento.js'); js('regras-acidentes-viacao.js'); js('config-envio.js'); js('mcg-relatorio.js');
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

// Aviso de atualização anual: só com os valores do ano carregados e só de janeiro a março
ok0('Valores do ano: 2026 carregado, mostrado em fevereiro de 2026', MCG.valoresDoAno(D.parse('2026-02-10')).rmmg === 920);
ok0('Valores do ano: não mostra em dezembro', MCG.valoresDoAno(D.parse('2026-12-21')) === null);
ok0('Valores do ano: 2027 ainda não publicado, não mostra em janeiro de 2027', MCG.valoresDoAno(D.parse('2027-01-05')) === null);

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
// Código de seguidor: mais um relatório por dia
{ let s1 = P.podePedir(null, 'c@d.pt', t0, CFG, '').estado;
  ok('Seguidor: sem código, o segundo pedido é recusado e explica o código', !P.podePedir(s1, 'c@d.pt', t0 + 60000, CFG, '').ok && /código de seguidor/.test(P.podePedir(s1, 'c@d.pt', t0 + 60000, CFG, '').motivo));
  let r2 = P.podePedir(s1, 'c@d.pt', t0 + 60000, CFG, 'SIGAMCG');
  ok('Seguidor: com código, o segundo pedido é aceite', r2.ok);
  ok('Seguidor: o terceiro pedido é recusado mesmo com código', !P.podePedir(r2.estado, 'c@d.pt', t0 + 120000, CFG, 'SIGAMCG').ok); }
ok('Limite: no dia seguinte volta a aceitar', P.podePedir(e, 'a@b.pt', t0 + 86400000, CFG).ok);

console.log('\n' + (n - falhas) + '/' + n + ' testes passaram.');
process.exit(falhas ? 1 : 0);
