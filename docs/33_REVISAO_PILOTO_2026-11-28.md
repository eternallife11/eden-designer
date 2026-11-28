# Revisão do piloto em português — 28 nov 2026

Para quem revê: uma pessoa que vive em Portugal, fala português do Brasil, interessa-se por permacultura e programa.
Pede-se que use a aplicação como principiante e depois dê feedback técnico.

## Lista de verificação (pt-BR, cinco minutos)

1. Abra o link e escolha **Experimentar um projeto de exemplo**. Você recebe uma cópia só sua.
2. Troque o idioma (🌐) entre *English*, *Português (Brasil)* e *Português (Portugal)*. Plantas, quantidades e calendário **não** podem mudar; só as palavras.
3. Percorra os passos. Em **A linha de plantio** digite `12,5` na largura (aceito) e depois `1.234` (precisa ser recusado, com explicação).
4. Em **Escolher plantas**, leia **Atenção** e **O que verificar**. Em "plantas deixadas de fora", as de restrição legal dizem o motivo.
5. Recarregue a página: o trabalho continua lá? Abra o relatório, use **Imprimir / PDF** e **Exportar**.
6. Pergunte algo ao Mentor em português. Depois, em **Ajuda e sobre → Copiar comentários**, cole o texto para quem enviou o link.

Como desenvolvedor, olhe também: texto com cara de tradução automática, o que não fica claro para um iniciante, salvamento e recuperação, velocidade no celular e qualquer coisa errada nos conselhos sobre plantas.

## O que está traduzido

| Área | en | pt-BR | pt-PT |
| --- | --- | --- | --- |
| Início (três ações), Aprender, Projetos, Abrir link, Ajuda e sobre | sim | sim | sim |
| Piloto da linha de plantação (7 passos + plano), sugestões, relatório, resumo | sim | sim | sim |
| Modo Mapa (controles, mensagens, coordenadas) | sim | sim | sim |
| Mentor local (respostas, rótulos, perguntas rápidas) | sim | sim | sim |
| Cautelas de plantas (54 textos, segurança) | sim | sim | sim |
| Telas avançadas (Quick advice, Photo plan, Systems, Plants, Canvas, Water, Compare, Foundations, Size rows, Field notes, Find help; ~1 700 textos) | sim | **não (inglês, com selo EN)** | **não (inglês, com selo EN)** |

A tradução aguarda revisão por falantes nativos (aviso mostrado uma vez e em *Ajuda e sobre*). Glossário: `docs/i18n/GLOSSARY_PT.md`. CSV para revisão: `node scripts/export-translations.mjs > traducoes.csv`.

## Como a revisão é servida

- `scripts/review-container.sh review` guarda os projetos num volume Docker nomeado (`eden_review_db`); parar/reiniciar **não** apaga nada.
- `scripts/review-container.sh sample` é descartável: base de dados em memória, apagada ao parar, com aviso em todas as páginas.
- O script **não abre nenhum túnel**. Imprime o comando `cloudflared tunnel --url …` e explica: quem tiver o endereço pode abrir a aplicação; só funciona com este computador ligado e os comandos a correr; o endereço muda cada vez; não é uma aplicação alojada de forma permanente.
- `scripts/review-smoke.sh <url> <commit>` confirma página, API e versão em conjunto.
- Cada "Experimentar um projeto de exemplo" cria um projeto independente (com o seu próprio token). Um link privado dá acesso de edição a quem o tiver.

## Resultados dos testes e limites

Ver a descrição do pull request (preenchida com o commit exato). Fica **por testar** neste ambiente: tiles reais do mapa-base, telefone e impressora físicos, qualidade nativa do português, e a construção da imagem Docker (sem daemon Docker aqui; é construída e testada no CI).
O estado legal da lista de espécies invasoras (DL 92/2019, Anexo II, ficheiro ICNF de 2023-10-04) **não foi confirmado como atual**: o texto consolidado no DRE não pôde ser lido. A aplicação diz isso e pede confirmação ao ICNF.
