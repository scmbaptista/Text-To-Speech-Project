# VozFala — App de Texto para Voz (Text-to-Speech)

App de navegador que converte texto escrito em áudio falado, usando a **Web Speech API**. Projeto desenvolvido em **JavaScript, HTML e CSS**, sem dependências externas nem necessidade de servidor — basta abrir o `index.html` no navegador.

## Índice

1. [Visão geral](#visão-geral)
2. [Funcionalidades](#funcionalidades)
3. [Como usar](#como-usar)
4. [Estrutura do projeto](#estrutura-do-projeto)
5. [Como foi implementado](#como-foi-implementado)
6. [Compatibilidade com navegadores](#compatibilidade-com-navegadores)
7. [Para documentar no CV](#para-documentar-no-cv)

## Visão geral

**O que é:** uma app de navegador que converte texto escrito em áudio falado através da Web Speech API.

**Porquê:** demonstra o uso prático de APIs do navegador, design de interface (UI) e programação do lado do cliente (client-side scripting).

## Funcionalidades

- **Área de introdução de texto** — campo para escrever ou colar texto, com contador de caracteres e botão para limpar.
- **Seleção de voz** — lista todas as vozes instaladas no navegador/sistema; as vozes em português aparecem em primeiro lugar.
- **Controlos ajustáveis** — velocidade (0,5× a 2×), tom (0 a 2) e volume (0 a 100%), com o valor atual sempre visível.
- **Controlos de reprodução** — botões **Ouvir**, **Pausar/Continuar** e **Parar**, com estados ativos/desativados conforme a fase da leitura.
- **Feedback visual:**
  - indicador de estado ("A falar…", "Em pausa", "Leitura concluída") com ponto pulsante e equalizador animado;
  - painel "A ler agora" que destaca a palavra atual em tempo real e desliza automaticamente para a acompanhar.
- **Preferências persistentes** — voz, velocidade, tom, volume e o último texto são guardados em `localStorage` e restaurados ao reabrir a app.
- **Atalho de teclado** — `Ctrl` + `Enter` (ou `Cmd` + `Enter` no Mac) inicia a leitura.
- **Design responsivo** — funciona em telemóvel, tablet e desktop.

## Como usar

1. Abra o ficheiro `index.html` num navegador moderno (Chrome ou Edge recomendados).
2. Escreva ou cole o texto na área de texto.
3. Escolha a voz e ajuste velocidade, tom e volume ao seu gosto.
4. Clique em **▶ Ouvir** (ou use `Ctrl`/`Cmd` + `Enter`).
5. Use **⏸ Pausar** para interromper temporariamente e **⏹ Parar** para terminar a leitura.

> Nota: as vozes disponíveis dependem do navegador e do sistema operativo. Na primeira utilização, algumas vozes podem demorar alguns segundos a carregar.

## Estrutura do projeto

```
app/
├── index.html   # Estrutura (HTML), estilos (CSS) e lógica (JavaScript) num único ficheiro
└── README.md    # Esta documentação
```

Não há processo de build, dependências npm nem backend: a síntese de voz é feita integralmente pelo navegador.

## Como foi implementado

- **HTML** para a estrutura e **CSS** para um layout limpo e responsivo (tema escuro, grelhas flexíveis, animações CSS para o indicador de estado).
- **JavaScript** com os objetos `SpeechSynthesis` e `SpeechSynthesisUtterance` para gerar a fala:
  - `speechSynthesis.getVoices()` + evento `voiceschanged` para listar as vozes (incluindo carregamento assíncrono);
  - propriedades `rate`, `pitch` e `volume` do utterance ligadas aos controlos deslizantes;
  - evento `onboundary` (com `charIndex`) para destacar a palavra atual no painel de leitura;
  - eventos `onend` / `onerror` para gerir o fim da leitura e erros;
  - `speechSynthesis.pause()` / `resume()` / `cancel()` para os controlos de reprodução.
- **Event handlers** em todos os controlos (botões, sliders, dropdown, textarea, atalho de teclado).
- **`localStorage`** para guardar e restaurar as preferências do utilizador entre sessões.

## Compatibilidade com navegadores

| Navegador | Suporte |
|---|---|
| Chrome / Edge | ✔ Completo (recomendado) |
| Firefox | ✔ Suportado (destaque palavra a palavra pode variar) |
| Safari | ✔ Suportado |
| Navegadores antigos sem Web Speech API | ✘ A app deteta e mostra aviso |

## Para documentar no CV

> "Desenvolvi uma app de texto para voz baseada no navegador, usando JavaScript e a Web Speech API; funcionalidades incluem seleção de voz, controlo de velocidade/tom e definições de utilizador persistentes."
