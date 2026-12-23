# Defesa do bairro

Tower defense sobre vacinação, em português, para jogar no navegador (celular ou computador). A heroína é Dona Dose, uma capivara agente de saúde.

## Como jogar

Na primeira vez, o jogo oferece um tutorial de um minuto que guia a primeira onda. Depois, ele fica disponível na abertura e no fim da partida.

Abra `index.html` no navegador. Não há instalação nem etapa de build.

- Escolha uma torre e toque num terreno claro para construir. Toque numa torre para melhorar, desligar ou vender.
- Dona Dose ronda as ruas sozinha e vacina quem estiver por perto.
- **Mutirão** atinge e atrasa os inimigos em volta da Dona Dose e reativa as torres caladas por perto. O círculo tracejado mostra o alcance: espere ela chegar perto de um grupo.
- Cada onda vencida aumenta a cobertura vacinal. A partir de 65%, 80% e 90%, as doenças chegam 10%, 20% e 30% mais fracas. Abaixo de 45%, a pólio volta.
- Cada torre que usa refrigeração ocupa uma vaga da rede de frio. UBS ampliam a rede.
- A gripe muda a cada onda e passa a resistir à torre que mais a atingiu.
- Vencer dá uma estrela, com 80% de cobertura são duas e com 95%, três.

Atalhos: `1` a `5` escolhem torres, `espaço` chama a onda, `M` faz o mutirão, `P` pausa e `Esc` cancela.

A partida é salva no navegador entre as ondas.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `regras.js` | Regras, torres, inimigos, ondas e números de equilíbrio |
| `desenho.js` | Personagens e mapa, desenhados em canvas |
| `interface.js` | Toques, painel, sons e laço principal |
| `index.html` | Página e estilos |
| `testes/simular.js` | Partidas automáticas para calibrar a dificuldade: `node testes/simular.js` |

As regras são uma simplificação para fins de jogo, não um modelo epidemiológico.
