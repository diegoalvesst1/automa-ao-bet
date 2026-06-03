# 🤖 Bac Bo Casino AutoBot 

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=Playwright&logoColor=white)
![Telegram API](https://img.shields.io/badge/Telegram-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)

Um bot de automação web desenvolvido em **Node.js** com **Playwright** para interagir em tempo real com a plataforma de jogos ao vivo (mesa Bac Bo). O bot escuta sinais através de um grupo do Telegram e executa as entradas (apostas) automaticamente na interface web, gerenciando stop-win, stop-loss e estratégias de recuperação (Gale).

> **⚠️ Aviso:** Este projeto foi desenvolvido para fins **estritamente educacionais e de portfólio**, demonstrando habilidades avançadas em automação web (Web Scraping, manipulação de DOM, Iframes e integração de APIs). 

## 🚀 Desafios Técnicos Superados

Este projeto não é uma simples automação baseada em cliques de coordenadas. Ele lida com desafios avançados de frontend, incluindo:

*   **Manipulação de Iframes Aninhados:** A interface do jogo roda dentro de um iframe protegido. O bot localiza e interage com elementos específicos (fichas, botões de aposta) diretamente no DOM do iframe.
*   **Web Scraping em Tempo Real:** Leitura constante do DOM para identificar o status da mesa (Aberta/Fechada), extrair o saldo atualizado e ler os resultados (histórico) que aparecem na tela, convertendo dados visuais em lógica de código.
*   **Gestão de Estado Assíncrono:** Utilização de um *Store* (`signalStore.js`) em memória para sincronizar os sinais recebidos via Telegram com o *Event Loop* do navegador Playwright.
*   **Integração com Telegram (MTProto):** Uso da biblioteca `telegram` (GramJS) para interceptar mensagens de um grupo VIP em tempo real, parsear o texto e disparar gatilhos para o navegador.

## 🏗️ Arquitetura do Projeto

O sistema foi modularizado para separar a lógica de comunicação da lógica de interface:

*   `start.js`: Ponto de entrada (Entrypoint). Orquestra a inicialização do navegador, do Telegram e do monitor de histórico.
*   `browser.js`: Motor do Playwright. Faz login, lida com configurações do usuário (banca, gale), e executa a lógica principal de apostas baseada no DOM.
*   `telegram.js`: Cliente MTProto do Telegram. Escuta o grupo alvo e filtra palavras-chave (WIN, LOSS, G1, Entrada Confirmada).
*   `history.js`: Trabalhador assíncrono que observa a tela do jogo em background para ler a cor que saiu no último sorteio.
*   `signalStore.js`: Gerenciador de estado global (State Management) para que os módulos se comuniquem sem dependências circulares.

## ⚙️ Pré-requisitos e Instalação

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado em sua máquina.

1. Clone o repositório:
```bash
git clone [https://github.com/diegoalvesst1/automa-ao-bet.git](https://github.com/diegoalvesst1/automa-ao-bet.git)
