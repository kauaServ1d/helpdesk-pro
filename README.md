# 🎧 HelpDesk Pro — Sistema de Chamados

Sistema web de abertura e gestão de chamados de suporte técnico, com dashboard de indicadores, SLA por prioridade e histórico de atendimento. Desenvolvido com **HTML, CSS e JavaScript puro** (sem frameworks), com persistência no navegador via `localStorage`.

> **Modo demonstração:** os chamados ficam salvos apenas no navegador de quem abre a página. Não há servidor nem banco de dados nesta versão — ela serve para demonstrar o fluxo completo de um help desk.

## Funcionalidades

- **Dashboard** com indicadores: total de chamados, abertos, em atendimento, resolvidos e chamados com SLA vencendo/vencido
- **Chamados ativos por prioridade** em barras (Urgente, Alta, Média e Baixa)
- **Abertura de chamado** com título, solicitante, setor, categoria, prioridade e descrição — com **número de protocolo automático** (ex.: `CH-0009`)
- **SLA por prioridade**: Urgente 4h, Alta 8h, Média 24h e Baixa 48h, com alerta visual de prazo vencendo (⏳) ou vencido (⏰), atualizado a cada minuto
- **Busca** por título, solicitante, setor ou protocolo (ignora acentos) e **filtros** por status, prioridade e categoria
- **Ordenação** por mais recentes, mais antigos, maior prioridade ou SLA mais apertado
- **Detalhe do chamado** ao clicar: descrição, prazo, alteração de status, responsável pelo atendimento e **histórico de comentários/atualizações com data e hora**
- **Exclusão** de chamado com confirmação
- **Chamados de exemplo** realistas de suporte de TI, com botão para restaurar
- Layout **responsivo** para celular, tablet e computador

## Tecnologias

- HTML5 semântico
- CSS3 (variáveis, grid/flexbox, responsividade, `prefers-reduced-motion`)
- JavaScript (DOM, eventos, `localStorage`, renderização dinâmica, cálculo de SLA)

## Como executar

Abra o arquivo `index.html` no navegador. Não é necessário instalar nada nem ter servidor.

## Estrutura

```
helpdesk-pro/
├── index.html   # Estrutura da página (dashboard, formulário, lista e detalhe)
├── style.css    # Estilos e responsividade
└── app.js       # Regras do sistema, SLA, filtros, histórico e persistência
```

## Próximos passos

- [ ] Autenticação de usuários (técnico e solicitante)
- [ ] Backend com API REST e banco de dados (PHP/MySQL)
- [ ] Notificações de mudança de status
- [ ] Relatório de chamados por categoria e período

## 👤 Autor

**Kauã Silva de Souza Levino** — Técnico em Desenvolvimento de Sistemas

- GitHub: https://github.com/kauaServ1d
- LinkedIn: https://www.linkedin.com/in/kauã-silva-de-souza-levino-679a1b322
