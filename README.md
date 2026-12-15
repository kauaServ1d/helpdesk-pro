# HelpDesk Pro — Sistema de Chamados

Sistema web de abertura e gestão de chamados de suporte técnico, desenvolvido com HTML, CSS e JavaScript puro (sem frameworks), com persistência de dados no navegador via `localStorage`.

## Funcionalidades

- Abertura de chamados com título, solicitante, categoria e prioridade
- Acompanhamento por status: **Aberto**, **Em andamento** e **Resolvido**
- Indicadores no topo: total de chamados, abertos, em andamento e resolvidos
- Busca por título ou solicitante e filtro por status
- Alteração de status e exclusão de chamados
- Dados salvos automaticamente no navegador

## Tecnologias

- HTML5 semântico
- CSS3 (layout responsivo, variáveis CSS)
- JavaScript (DOM, eventos, `localStorage`, renderização dinâmica)

## Como executar

Abra o arquivo `index.html` no navegador. Não é necessário instalar nada.

## Estrutura

```
helpdesk-pro/
├── index.html   # Estrutura da página
├── style.css    # Estilos e responsividade
└── app.js       # Regras do sistema e persistência
```

## Próximos passos

- [ ] Autenticação de usuários (técnico e solicitante)
- [ ] Backend com API REST e banco de dados
- [ ] Notificações de mudança de status
- [ ] Relatório de chamados por categoria e período
