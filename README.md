# Defesa do bairro

Tower defense sobre vacinação, em português, para jogar no navegador (celular ou computador). A heroína é Dona Dose, uma capivara agente de saúde.

## Como jogar

Na primeira vez, o jogo oferece um tutorial de um minuto que guia a primeira onda. Depois, ele fica disponível na abertura e no fim da partida.

Abra `index.html` no navegador. Não há instalação nem etapa de build.

- Escolha uma torre e toque num terreno claro para construir. Toque numa torre para melhorar, desligar ou vender.
- Dona Dose ronda as ruas sozinha e vacina quem estiver por perto.
- **Mutirão** atinge e atrasa os inimigos em volta da Dona Dose e reativa as torres caladas por perto. O círculo tracejado mostra o alcance: espere ela chegar perto de um grupo.
- Cada onda vencida aumenta a cobertura vacinal. A partir de 65%, 80% e 90%, as doenças chegam 10%, 20% e 30% mais fracas. Abaixo de 45%, a pólio volta.
- As fases ficam num mapa do Brasil. Cada uma vale até três estrelas, que ativam melhorias permanentes, e parte da cobertura final passa para a fase seguinte.
- Cada torre que usa refrigeração ocupa uma vaga da rede de frio. UBS ampliam a rede.
- A gripe muda a cada onda e passa a resistir à torre que mais a atingiu.
- Vencer dá uma estrela, com 80% de cobertura são duas e com 95%, três.

## Fases

1. **Bairro:** sarampo, gripe, pólio e boatos.
2. **Comunidade ribeirinha:** mosquitos da febre amarela voam em linha reta até a escola, a energia cai em algumas ondas e a UBS fluvial navega sozinha, vacinando quem passa perto e protegendo as torres ao redor.
3. **Escola:** o HPV anda invisível até ser descoberto por um laboratório, pela Dona Dose ou pelo mutirão. A meningite é rara e muito grave.
4. **Fronteira:** duas entradas, sarampo importado que gera surtos e uma torre nova, o bloqueio vacinal.
5. **Metrópole:** um vírus novo resiste a tudo até os laboratórios terminarem a pesquisa da vacina.

Atalhos: `1` a `5` escolhem torres, `espaço` chama a onda, `M` faz o mutirão, `P` pausa e `Esc` cancela.

A partida é salva no navegador entre as ondas.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `regras.js` | Regras, fases, torres, inimigos, ondas e números de equilíbrio |
| `desenho.js` | Personagens e mapa, desenhados em canvas |
| `interface.js` | Toques, painel, tutorial, sons e laço principal |
| `campanha.js` | Mapa de fases, estrelas, melhorias e progresso salvo |
| `index.html` | Página e estilos |
| `testes/simular.js` | Partidas automáticas para calibrar a dificuldade: `node testes/simular.js` |

## Fontes dos fatos sobre vacinação

Os fatos exibidos entre as ondas foram conferidos em 23/12/2026.

- Sarampo (meta de 95% e transmissão antes do exantema): [Guia de Vigilância em Saúde, Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/sarampo/arquivos/guia-de-vigilancia-em-saude.pdf); Colburn, 2025, [10.1016/j.mcna.2024.12.002](https://doi.org/10.1016/j.mcna.2024.12.002)
- Criação do PNI: [PNI 50 anos, Ministério da Saúde](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vacinacao-imunizacao-pni/programa-nacional-de-imunizacoes-50-anos.pdf); Domingues et al., 2020, [10.1590/0102-311X00222919](https://doi.org/10.1590/0102-311X00222919)
- Atualização da vacina da gripe: [Nota Técnica nº 3/2026, Ministério da Saúde](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2026/nota-tecnica-no-3-2026-cggi-dpni-svsa-ms.pdf); Presa et al., 2025, [10.1183/16000617.0144-2024](https://doi.org/10.1183/16000617.0144-2024)
- Conversa com as famílias: Kaufman et al., 2018 (Cochrane), [10.1002/14651858.CD010038.pub3](https://doi.org/10.1002/14651858.CD010038.pub3)
- Último caso de pólio por vírus selvagem: [Biblioteca do Ministério da Saúde](https://bibliosus.saude.gov.br/vamos-manter-a-regiao-das-americas-livre-da-poliomielite-24-10-dia-mundial-da-poliomielite-2026/); Sousa et al., 2017, [10.1080/21645515.2016.1236164](https://doi.org/10.1080/21645515.2016.1236164)
- Esquema só com a vacina injetável: [Ministério da Saúde, 2026](https://www.gov.br/saude/pt-br/assuntos/saude-com-ciencia/noticias/2026/abril/vacina-inativada-poliomielite-vip-nao-causa-paralisia)
- Conservação entre 2 °C e 8 °C: [Manual de Rede de Frio do PNI, 2025](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/guias-e-manuais/2025/rede-de-frio-pni.pdf)
- Erradicação da varíola: [Biblioteca Virtual em Saúde, Ministério da Saúde](https://bvsms.saude.gov.br/cinco-vacinas-que-transformaram-a-historia-da-infectologia-e-salvaram-milhoes-de-vidas/)

Fase ribeirinha:

- UBS fluviais e dias de funcionamento: [Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/saps/ubsf)
- Transmissão da febre amarela e papel dos macacos: [Ministério da Saúde, perguntas frequentes](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/f/febre-amarela/faq/faq)
- Últimos casos urbanos em 1942: [Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/f/febre-amarela); Possas et al., 2018, [10.1590/0074-02760180278](https://doi.org/10.1590/0074-02760180278)
- Vacina dez dias antes e proteção de 90% a 98%: [Febre amarela: guia para profissionais de saúde](https://bvsms.saude.gov.br/bvs/publicacoes/febre_amarela_guia_profissionais_saude.pdf)
- Operação Gota: [Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/svsa/pni/operacao-gota/operacao-gota)

Escola:

- HPV, dose única e ausência de sintomas: [Ministério da Saúde, 2025](https://www.gov.br/saude/pt-br/assuntos/saude-com-ciencia/noticias/2025/marco/vacina-e-a-medida-mais-eficaz-de-prevencao-contra-o-hpv) e [campanha HPV](https://www.gov.br/saude/pt-br/campanhas-da-saude/vacinacao/hpv)
- HPV 16 e 18 e vacinação antes do contato com o vírus: [INCA](https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/controle-do-cancer-do-colo-do-utero/acoes/prevencao); Henschke et al., 2025 (Cochrane), [10.1002/14651858.CD015363.pub2](https://doi.org/10.1002/14651858.CD015363.pub2)
- Meningite, sintomas e transmissão: [Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/m/meningite)
- Vacina ACWY de 11 a 14 anos e vacinação nas escolas: [Estratégia de vacinação na escola, 2026](https://bvsms.saude.gov.br/bvs/publicacoes/estrategia_vacinacao_escola_2026.pdf) e [Ministério da Saúde, 2026](https://www.gov.br/saude/pt-br/assuntos/noticias/2026/abril/governo-do-brasil-intensifica-vacinacao-nas-escolas-publicas-e-busca-alcancar-27-milhoes-de-estudantes)

Fronteira:

- Notificação, investigação, bloqueio vacinal e sintomas do sarampo: [Nota Técnica Conjunta nº 124/2025](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2025/nota-tecnica-conjunta-no-124-2025-cgvdi-dpni-svsa-ms)
- Contágio de até 9 em cada 10 suscetíveis: [Guia de Vigilância em Saúde, 6ª edição](https://prefeitura.sp.gov.br/documents/d/saude/guia-de-vigilancia-em-saude-vol-1-sarampo-1-pdf)
- Certificação de eliminação e casos importados: [Situação epidemiológica](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/sarampo/situacao-epidemiologica) e [Ministério da Saúde, novembro de 2026](https://www.gov.br/saude/pt-br/assuntos/noticias/2026/novembro/transmissao-de-casos-importados-de-sarampo-e-encerrada-em-sao-paulo-apos-tres-meses-sem-novos-registros)

Metrópole:

- Sequenciamento em 48 horas: [Jornal da USP](https://jornal.usp.br/ciencias/ciencias-da-saude/tecnologia-que-sequenciou-coronavirus-em-48-horas-permitira-monitorar-epidemia-em-tempo-real/)
- Fases dos estudos, avaliação e farmacovigilância: [Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2020/andamento-da-analise-das-vacinas-na-anvisa) e [Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/covid-19/vacinas/pdfs/20210514_cgpclin_decit_sctie_ms_vacinas_em_desenvolvimento_contra_covid-19_v17-1.pdf)
- Prazo clássico de 10 a 15 anos: [Bio-Manguinhos/Fiocruz](https://www.bio.fiocruz.br/index.php/br/vacinas-seguranca-e-eficacia-em-prol-da-populacao)
- Autorização em 17/1/2021: [Faculdade de Medicina da USP](https://limhc.fm.usp.br/portal/lim-no-combate-a-covid-19/)
- Mortes evitadas: Watson et al., 2022, [10.1016/S1473-3099(22)00320-6](https://doi.org/10.1016/S1473-3099%2822%2900320-6)

O contorno do Brasil vem do Natural Earth (domínio público).

As regras são uma simplificação para fins de jogo, não um modelo epidemiológico.
