# FUSE MCP Platform (FUSE Criativos): plano de produto
> Gerado em 13/12/2026 a partir da auditoria FUSE e de pesquisa de mercado. Commit: 56744c6 (main, 11/12/2026). Para implementar com o Claude Code: comece pela seção 9.

Este arquivo é para morar em `docs/produto/PLANO-DE-PRODUTO.md` do repositório `fusesite`. Caminhos relativos à raiz desse repositório.

---

## 1. Resumo em uma página

**O que é.** Um monorepo (pnpm, TypeScript) que nasceu para ser a "plataforma de plugins MCP da FUSE". A primeira e única entrega é a prova de conceito do **FUSE Criativos**: um servidor MCP que, dentro do ChatGPT (ou outro host compatível com MCP Apps), abre um pequeno estúdio visual em 7 etapas (campanha, conceito, marca, produtos, mensagem, formatos, revisão) e monta um briefing de direção de arte para o próprio ChatGPT gerar as imagens. O mesmo processo Node serve a landing do `fusesite.com.br`. Há ainda uma cópia arquivada da landing antiga ("Landing Pages Profissionais por R$ 375", feita no Lovable).

**Para quem.** Pequenos e médios empresários, agências e freelancers sem formação em design que querem peças de campanha com cara profissional (público descrito em `FUSE_MCP_PLATAFORMA_PLANO_MESTRE.md`, seção 4.3).

**Por que alguém pagaria.** Peças geradas por IA costumam sair "genéricas"; um roteiro guiado de direção de arte (hierarquia, contraste, fidelidade ao logo e ao preço) resolve isso. Mas Canva e Adobe Express já têm apps dentro do ChatGPT (seção 5), e o ChatGPT ainda não permite vender bens digitais dentro do app (só checkout externo, aprovado por enquanto para bens físicos).

**Estado atual em uma frase.** Prova de conceito com 4 ferramentas MCP, 11 testes na main, domínio `fusesite.com.br` **expirado em 10/12/2026**, um defeito grave de estabilidade já corrigido na main em 13/12/2026, mas ainda não publicado na VPS (o deploy não alcançou o servidor), e deploy por senha SSH.

**Nota da matriz:** 36/100 (classe E, "inicial").

**Recomendação: juntar com o ZapFuse (módulo Campanhas, Estúdio).** O Estúdio do ZapFuse já tem marcas com acervo, artes em camadas editáveis, 10 modelos, remoção de fundo, vídeos e um MCP com 141 ferramentas (ver plano do ZapFuse). O FUSE Criativos vira a **porta de entrada visual dentro do ChatGPT e do Claude** para esse Estúdio: os 12 conceitos visuais e o briefing guiado entram como recurso do Estúdio, e o pacote "MCP Apps" deste repositório vira a base técnica reaproveitável. Não renovar `fusesite.com.br`. Se o Charles preferir manter um produto separado, o nome sugerido é **FUSE Criativos** em `fusecriativos.com.br` (livre, assim como o `.com`).

**Três próximos passos.**
1. Fazer as duas correções que já estão na main (estabilidade do servidor e volta do deploy) chegarem à VPS e trocar a senha SSH por chave no deploy (tarefas 1 a 3).
2. Decidir: juntar ao Estúdio do ZapFuse (recomendado) ou manter separado (seção 11).
3. Se juntar: mover os conceitos e o motor de briefing para `fuse-control/services/campanhas` e expor o estúdio visual como recurso MCP Apps do MCP do Campanhas (tarefas 6 e 7).

---

## 2. Nome, marca e domínio

**Situação.** O domínio `fusesite.com.br` expirou em 10/12/2026. A consulta de 13/12/2026 o mostra como não disponível (provavelmente no período de renovação do antigo titular; inferido). O nome "FuseSite" vem da antiga oferta de landing pages e não descreve mais o produto (MCP de criativos).

**Nomes conferidos em 13/12/2026 (Hostinger, operação de leitura `domains_availability_check`):**

| Nome | .com.br | .com | Comentário |
|---|---|---|---|
| **FUSE Criativos** (recomendado se ficar separado) | livre | livre | É o nome que o código e a landing já usam; amarra à marca FUSE |
| ArteBrief | livre | livre | Diz o que faz (briefing de arte); neutro, serve fora da FUSE |
| Briefeiro | livre | livre | Brasileiro e lembrável; tom informal |
| FuseApps | livre | ocupado | Para a "plataforma" de apps MCP da FUSE, não para o produto |
| DiretorAI | ocupado | livre | Sem o .com.br, descartar |
| PeçaPronta (pecapronta) | ocupado | ocupado | Descartar |
| FuseSite (atual) | não disponível | ocupado | Expirado; não renovar |

**Recomendação.** Juntar ao Estúdio do ZapFuse e não registrar nada agora. Se for produto separado: registrar `fusecriativos.com.br` e `fusecriativos.com`.

---

## 3. O que o produto faz hoje

| Funcionalidade | Evidência |
|---|---|
| Servidor MCP por Streamable HTTP sem sessão em `POST /criativos/mcp` | `apps/fuse-criativos/server/src/index.ts` |
| Ferramenta `open_creative_studio` que anuncia um recurso de UI (`ui://fuse-criativos/studio-v1.html`, tipo `text/html;profile=mcp-app`) com `_meta.ui.resourceUri` e o alias `openai/outputTemplate` | `apps/fuse-criativos/server/src/studio.ts` |
| Ferramentas `get_creative_catalog` (12 conceitos, 6 nichos, 5 formatos), `validate_campaign_brief` (Zod) e `compose_campaign_brief` (briefing determinístico, não gera imagem) | `apps/fuse-criativos/server/src/studio.ts`, `apps/fuse-criativos/server/src/brief.ts` |
| Estúdio em React com 7 etapas, validação do que falta e envio do briefing ao host por `ui/message`; atualiza o contexto do modelo por `ui/update-model-context` | `apps/fuse-criativos/web/src/main.tsx` |
| 12 miniaturas SVG dos conceitos (não usadas pela interface ainda) | `apps/fuse-criativos/content/concepts/thumbnails/*.svg` |
| Landing do FUSE Criativos servida só para os hosts `fusesite.com.br` e `www.fusesite.com.br` | `apps/fuse-landing/index.html`, `apps/fuse-criativos/server/src/index.ts` (variável `isLandingHost`) |
| `/health` e conector Fuse Admin v1 (health) para o Fuse Control | `apps/fuse-criativos/server/src/index.ts`, `apps/fuse-criativos/server/src/fuseAdmin.ts` |
| Testes vitest (brief, studio, fuseAdmin) | `apps/fuse-criativos/server/src/*.test.ts`, `apps/fuse-criativos/server/package.json` |
| Deploy por push: testes, imagem por digest no GHCR, SSH com chave de host conferida, mas autenticação por senha (`sshpass`) | `.github/workflows/container-deploy.yml` linhas 82 e 91 |
| Documento mestre com visão, decisões, arquitetura multi-plugin, fases e prompt para agente | `FUSE_MCP_PLATAFORMA_PLANO_MESTRE.md` (1.002 linhas) |
| Landing antiga recuperada (Vite, React, shadcn, Lovable), não publicada | `legacy/fusesite-landing/README.md` |
| Fotografia da VPS (portas, limites iniciais de 384 MiB e 0,5 CPU) | `docs/VPS-OPT-BASELINE.md`, `docs/VPS-OPT-INVENTORY.md` |

---

## 4. O que falta ou está quebrado

| # | Problema | Evidência | Gravidade |
|---|---|---|---|
| M1 | **Estabilidade do servidor diante de pedidos malformados.** Corrigido na main em 13/12/2026 (94f1767); falta o deploy chegar à VPS. | `apps/fuse-criativos/server/src/index.ts` | Crítica até publicar |
| M2 | Corpo do pedido sem limite de tamanho. | idem | Alta |
| M3 | Deploy sem volta: versão nova que não responde fica no ar. Corrigido na main em 13/12/2026 (4813561); vale a partir do próximo deploy. | `.github/workflows/container-deploy.yml`; registro do piloto | Alta |
| M4 | Deploy entra na VPS por senha (`sshpass`). O piloto não mexeu por regra de preservar o login por senha; é decisão do Charles. | `.github/workflows/container-deploy.yml` linhas 82 e 91 | Média |
| M5 | Domínio expirado; a landing só responde nos hosts `fusesite.com.br`, então hoje ela está fora do ar. O botão "Abrir plataforma" da landing aponta para a URL técnica do MCP, que não serve para pessoas. | ficha; `apps/fuse-landing/index.html` | Alta |
| M6 | Os 12 conceitos estão duplicados no servidor e na interface (risco de divergência); as miniaturas SVG existem, mas a interface mostra só o nome. | `apps/fuse-criativos/server/src/brief.ts`, `apps/fuse-criativos/web/src/main.tsx`, `content/concepts/thumbnails/` | Média |
| M7 | Upload de logo e fotos não envia nada: a interface só guarda o nome dos arquivos locais e avisa que o host fornecerá IDs (honesto, mas o fluxo principal do plano mestre, "envie logo e fotos", não funciona). | `apps/fuse-criativos/web/src/main.tsx` etapa "Marca e materiais" | Alta |
| M8 | A ponte com o host usa `postMessage(..., "*")` e `id: Date.now()` sem o aperto de mão inicial do protocolo MCP Apps (inferido pela leitura de `main.tsx`; conferir na especificação). | `apps/fuse-criativos/web/src/main.tsx` função `bridge` | Média |
| M9 | Sem contas, sem autenticação, sem cobrança, sem limites de uso: qualquer um que souber a URL usa. | `apps/fuse-criativos/server/src/index.ts` | Alta para venda |
| M10 | O ChatGPT só aprova checkout externo para bens físicos por enquanto; vender o acesso exige conta e cobrança fora do ChatGPT. | https://developers.openai.com/apps-sdk/build/monetization | Alta para venda |
| M11 | O plano mestre fala em "ChatGPT Work"; não confirmei esse nome de plano nas fontes oficiais consultadas, que falam de apps no ChatGPT em geral. Revisar o texto para não prometer algo que não existe com esse nome. | `FUSE_MCP_PLATAFORMA_PLANO_MESTRE.md` seção 2 | Baixa |
| M12 | Sem `CLAUDE.md` (o plano mestre foi escrito para o Codex). | listagem de arquivos | Baixa |
| M13 | Sobreposição com o Estúdio do ZapFuse (marcas, artes, modelos, MCP), mantida em dois repositórios. | `fuse-control/services/campanhas/src/studio.js`, `src/arte.js` | Alta (custo de manter duas coisas) |

---

## 5. Pesquisa de mercado

### 5.1 Público e problema

Pequenos negócios que precisam de peças para Instagram, encartes e anúncios toda semana e não têm designer. Usam Canva ou pedem para a IA "fazer um post", e o resultado sai genérico ou com preço e logo errados. O plano mestre lista bem o problema (seção 4.1): falta de hierarquia, texto demais, logo redesenhado, sem público nem canal definidos.

### 5.2 Concorrentes

| Nome | País | O que faz | Preço público | Ponto forte | Ponto fraco | Fonte |
|---|---|---|---|---|---|---|
| Canva (inclusive o app no ChatGPT) | Austrália | Design de peças; no ChatGPT, cria posts, apresentações e material de marketing a partir da conversa e redimensiona | Grátis; Pro R$ 35/mês; Pro+ R$ 49 por pessoa/mês | Marca dominante, modelos sem fim, já está no ChatGPT | Genérico, sem direção de arte guiada por nicho brasileiro | https://openai.com/business/apps/canva/ ; https://www.canva.com/pt_br/precos/?countryCode=br |
| Adobe Express para ChatGPT | EUA | Criação de designs dentro do ChatGPT | Não conferi o preço nesta rodada | Marca Adobe, recursos de imagem | Mesmo ponto: genérico | https://helpx.adobe.com/express/web/create-with-templates/express-gpt.html |
| Geração de imagem nativa do ChatGPT | EUA | O próprio ChatGPT gera a imagem | Incluído no plano do usuário | Grátis para quem já paga | Sem roteiro de direção de arte | inferido |
| Estúdio do ZapFuse (interno) | Brasil | Marcas, artes em camadas editáveis, modelos, vídeo, MCP | Não vendido | Já faz mais do que o FUSE Criativos | Ainda não está no ChatGPT como app visual | `fuse-control/services/campanhas/src/studio.js` |

### 5.3 Tamanho e tendências

- **MCP Apps** virou extensão oficial do MCP em 26/01/2026, com suporte em Claude (web e desktop), ChatGPT, VS Code (Insiders) e Goose (blog oficial do MCP). Isso valida a aposta técnica do repositório.
- **Diretório de apps do ChatGPT:** submissões abertas desde 17/12/2025; monetização inicial só com redirecionamento para o site do desenvolvedor, para bens físicos; bens digitais "em estudo" (OpenAI). A página de monetização do Apps SDK confirma, em 13/12/2026, que a aprovação de checkout externo ainda está limitada a bens físicos.
- Não achei número de mercado para "apps de design dentro de assistentes de IA".

### 5.4 O que faz o cliente pagar e o que reclama

- **Paga por (inferido):** peça certa na primeira tentativa, preço e logo preservados, formatos prontos de uma vez, e economia em relação a um designer.
- **Reclamações:** não levantadas nesta rodada.

### 5.5 Diferencial possível

1. **Direção de arte guiada por nicho brasileiro** (encarte de supermercado, oferta varejista, perfumaria), com regras contra "cara de IA" (plano mestre, seção 5.2).
2. **Fidelidade:** logo original do acervo e preço exato, o que o Estúdio do ZapFuse já garante com artes em camadas.
3. **Do briefing ao agendamento:** a peça criada no ChatGPT vai direto para o calendário do ZapFuse (WhatsApp, Instagram, Facebook). Nenhum concorrente da tabela faz isso.

---

## 6. Proposta de produto

**Posicionamento em uma frase (dentro do ZapFuse/Cadenzap).** "Peça a campanha na conversa: o Estúdio monta a direção de arte, cria as peças com a sua marca e já deixa tudo agendado."

**Cliente ideal.** O mesmo do ZapFuse: pequeno negócio e agência que já usam ChatGPT ou Claude.

**Proposta de valor.** Abrir o estúdio visual dentro do assistente que o cliente já usa, sem aprender uma ferramenta nova.

**Preço.** Não cobrar à parte: entra no plano Pro e Agência do ZapFuse/Cadenzap (ver plano do ZapFuse). Lógica: o ChatGPT não permite vender bens digitais dentro do app hoje, e um produto separado concorreria de frente com Canva (R$ 35/mês) já presente no ChatGPT.

**Canais.** Diretório de apps do ChatGPT e conectores do Claude, apontando para o cadastro do ZapFuse/Cadenzap; conteúdo mostrando "do pedido à peça agendada em 2 minutos".

**Funil.** Usuário instala o app no ChatGPT, abre o estúdio, monta 1 campanha grátis com marca d'água ou limite, cria conta para salvar a marca e agendar (checkout externo no site).

**Se o Charles preferir produto separado (alternativa).** FUSE Criativos em `fusecriativos.com.br`, plano único de R$ 29/mês (abaixo do Canva Pro) com 30 campanhas por mês, contas e cobrança no site. Risco alto pela concorrência citada.

---

## 7. Inventário completo de melhorias

| ID | Área | Melhoria | Por que importa | Prio | Esforço | Critério de pronto |
|---|---|---|---|---|---|---|
| MP-001 | segurança | Correção de estabilidade do servidor (94f1767, já na main) publicada na VPS | M1, M2 | P0 | P | Versão nova no ar e `/health` respondendo |
| MP-002 | infraestrutura | Volta do deploy (4813561, já na main) em uso | M3 | P0 | P | Teste 17/17 no job de testes |
| MP-003 | segurança | Deploy por chave SSH em vez de senha | M4 | P1 | P | Workflow sem `sshpass`; decisão e chave criadas pelo Charles |
| MP-004 | qualidade | `CLAUDE.md` e README atualizados (estado real, decisão de juntar ou não) | M12 | P0 | P | Arquivos revisados |
| MP-005 | produto | Decidir juntar ao Estúdio do ZapFuse ou manter separado | M13 | P0 | P | Decisão registrada no README |
| MP-006 | infraestrutura | Tirar a landing do ar de forma limpa (domínio expirado) ou movê-la para um subdomínio da agência | M5 | P1 | P | Nenhum host antigo configurado; nginx limpo |
| MP-007 | produto | Fonte única dos conceitos (um JSON com id, nome, descrição, miniatura, regras) lida pelo servidor e pela interface | M6 | P1 | P | Teste confere que servidor e interface usam a mesma lista |
| MP-008 | UX | Mostrar as miniaturas SVG nos cartões de conceito, com descrição curta | Escolha visual é o coração do estúdio (M6) | P1 | P | 12 cartões com miniatura |
| MP-009 | produto | Upload real de logo e fotos usando o mecanismo de arquivos do host MCP Apps, com fallback por link | M7 | P1 | M | Arquivo enviado aparece no briefing com o identificador do host |
| MP-010 | qualidade | Ponte MCP Apps conforme a especificação (inicialização, ids únicos, origem conferida) usando o SDK oficial `@modelcontextprotocol/ext-apps` se disponível | M8 | P1 | M | Teste da ponte com host falso; nenhuma mensagem com destino `*` |
| MP-011 | produto | Briefing por formato (uma peça por formato, mesma família visual), com regras por nicho | Qualidade das peças | P2 | M | Briefing gera seções por formato; testes de snapshot |
| MP-012 | produto | Regras de nicho (saúde e publicidade médica, bebidas, imobiliário) com avisos | Evitar peça proibida | P2 | M | Avisos aparecem para os nichos listados |
| MP-013 | produto | Revisão automática do texto da peça (preço, condição, CTA, tamanho do texto) antes de enviar ao host | Menos retrabalho | P2 | P | Validação acusa texto acima do limite por formato |
| MP-014 | produto | Integração com o Estúdio do ZapFuse: salvar a marca, buscar logo do acervo, salvar a peça gerada em Mídias | Juntar (seção 1) | P1 | G | Peça gerada no ChatGPT aparece na biblioteca do ZapFuse |
| MP-015 | produto | Agendar a peça direto do estúdio (ferramenta `agendar_lote` do MCP do ZapFuse) | Diferencial 5.5 | P2 | M | Botão "Agendar" cria programado no ZapFuse |
| MP-016 | segurança | Autenticação OAuth do MCP (conta FUSE) para ferramentas que salvam ou agendam | M9 | P1 | G | Sem login, só catálogo e briefing; com login, salvar e agendar |
| MP-017 | segurança | Limite de uso por IP e por conta | Abuso | P1 | P | Acima do limite, 429 com mensagem |
| MP-018 | segurança | CORS e CSP compatíveis com os hosts (Claude, ChatGPT) sem curingas | Plano mestre 11.1 | P2 | P | Teste confere cabeçalhos |
| MP-019 | LGPD | Não guardar briefings nem imagens no servidor sem conta; com conta, política de retenção | Plano mestre 11.1 | P1 | P | Logs sem conteúdo de briefing; teste |
| MP-020 | vendas/cobrança | Cobrança só pelo plano do ZapFuse/Cadenzap (checkout externo) | M10 | P2 | M | Conta sem plano vê o limite e o link para assinar |
| MP-021 | marketing/SEO | Publicar no diretório de apps do ChatGPT (após MP-001, MP-010, MP-016) | Canal de aquisição | P2 | M | App aprovado |
| MP-022 | marketing/SEO | Conector listado para o Claude (MCP remoto) | Canal | P2 | P | Instruções públicas de instalação |
| MP-023 | qualidade | Testes da interface (React Testing Library ou Playwright) para as 7 etapas | Regressão | P2 | M | Testes cobrem avanço, validação e envio |
| MP-024 | qualidade | Teste que impede regressão do recurso de UI (ferramenta sem `resourceUri` falha o build), como o plano mestre pede | Plano mestre 3.1 | P1 | P | Teste existente revisado e reforçado |
| MP-025 | infraestrutura | Separar a landing do processo do MCP (hoje o mesmo processo serve os dois) | Isolamento | P3 | P | Landing em nginx estático ou no site da agência |
| MP-026 | infraestrutura | Limites de memória e CPU validados com medição real (`docker stats`) | `docs/VPS-OPT-BASELINE.md` diz "não medido" | P3 | P | Valores medidos registrados |
| MP-027 | qualidade | Remover ou mover `legacy/fusesite-landing` para um repositório arquivado | Código morto no monorepo | P3 | P | Pasta removida ou movida, com nota no README |
| MP-028 | qualidade | Revisar o plano mestre: trocar "ChatGPT Work" pelo nome correto do plano, atualizar decisões com o estado de 2026 | M11 | P2 | P | Documento revisado |
| MP-029 | produto | Biblioteca de exemplos por nicho (encarte de supermercado, perfumaria) para testes manuais do plano mestre (seção 19) | Qualidade | P3 | M | 6 exemplos com resultado esperado |
| MP-030 | produto | Exportar o briefing em PDF para quem não usa o ChatGPT | Alcance | P3 | P | Botão gera PDF do briefing |
| MP-031 | infraestrutura | Se juntar: mover o código para `fuse-control/services/campanhas` (ou pacote compartilhado) e arquivar o repositório `fusesite` | M13 | P2 | M | Repositório arquivado com link para o novo lugar |
| MP-032 | produto | Plataforma multi-plugin (Prospecta, DEV, Branding do plano mestre): adiar até o Criativos ter uso real | Foco | P3 | n/a | Decisão registrada |

---

## 8. Roteiro em fases

**Fase 0: arrumar a casa (2 a 3 dias).** Itens: MP-001, MP-002, MP-004, MP-005, MP-006. Saída: servidor não cai com pedido inválido, deploy com volta, decisão registrada, nada servindo em domínio expirado.

**Fase 1: estúdio que funciona de verdade (2 a 3 semanas).** Itens: MP-003, MP-007, MP-008, MP-009, MP-010, MP-017, MP-019, MP-024, MP-028. Saída: upload real, ponte conforme a especificação, miniaturas, testado no Claude e no ChatGPT em modo desenvolvedor.

**Fase 2: junto do ZapFuse (3 a 5 semanas).** Itens: MP-014, MP-015, MP-016, MP-020, MP-011, MP-012, MP-013, MP-023, MP-031. Saída: peça criada na conversa vai para a biblioteca e para o calendário do ZapFuse; acesso pela conta do ZapFuse/Cadenzap.

**Fase 3: distribuição.** Itens: MP-021, MP-022, MP-018, MP-025, MP-026, MP-027, MP-029, MP-030, MP-032. Saída: app aprovado num diretório e primeiros cadastros vindos dele.

---

## 9. Plano de execução para o Claude Code

Regras: `pnpm build`, `pnpm check` e `pnpm test` antes de cada PR; push na `main` faz deploy; não colocar senha, chave ou `.env` no repositório (o `.env.example` só com nomes). O plano mestre foi escrito para o Codex; para o Claude Code, a tarefa 4 cria o `CLAUDE.md`.

### Tarefas 1 e 2: estabilidade do servidor e deploy com volta
Já feitas na main em 13/12/2026 (94f1767 e 4813561). Falta o deploy alcançar a VPS; depois, confira que `/health` responde com a versão nova.

### Tarefa 3: deploy por chave SSH
- **Fecha:** MP-003 (só depois do sim do Charles). **Arquivos:** `.github/workflows/container-deploy.yml`, `docs/deployment/github-actions.md`.
- **Aceite:** workflow sem `sshpass`, usando secret de chave privada e `known_hosts` fixado.
- **Prompt para o Claude Code:**
```
No fusesite, o deploy entra na VPS com senha via sshpass (.github/workflows/container-deploy.yml). Troque para chave SSH: use um secret FUSESITE_DEPLOY_SSH_KEY (só o nome; eu crio), mantenha a conferência da chave de host, remova a instalação do sshpass e a variável de senha. Atualize docs/deployment/github-actions.md com os passos que eu preciso fazer na VPS (adicionar a chave pública ao authorized_keys). Não remova o login por senha da VPS em si: isso é decisão minha.
```

### Tarefa 4: CLAUDE.md e estado real
- **Fecha:** MP-004, MP-028. **Arquivos:** `CLAUDE.md`, `README.md`, `FUSE_MCP_PLATAFORMA_PLANO_MESTRE.md`.
- **Prompt para o Claude Code:**
```
No fusesite, crie CLAUDE.md em português: o que é o monorepo, apps/fuse-criativos (server e web), apps/fuse-landing, legacy/, comandos pnpm, a regra de que push na main faz deploy, e que o servidor nunca pode cair por causa de um pedido. Atualize o README com o estado atual (prova de conceito, domínio fusesite.com.br expirou em 10/12/2026, decisão pendente de juntar ao Estúdio do ZapFuse). No plano mestre, só marque com uma nota no topo os pontos desatualizados (ex.: o nome "ChatGPT Work", o domínio), sem reescrever o documento.
```

### Tarefa 5: conceitos numa fonte só, com miniaturas
- **Fecha:** MP-007, MP-008. **Arquivos:** `apps/fuse-criativos/content/concepts/concepts.json` (novo), `server/src/brief.ts`, `web/src/main.tsx`, `web/vite.config.ts`, testes.
- **Aceite:** servidor e interface leem o mesmo JSON; cartões mostram a miniatura SVG; teste confere ids iguais.
- **Prompt para o Claude Code:**
```
No fusesite, os 12 conceitos estão duplicados em apps/fuse-criativos/server/src/brief.ts e em web/src/main.tsx, e as miniaturas em content/concepts/thumbnails/*.svg não aparecem. Crie content/concepts/concepts.json (id, nome, descricao curta, arquivo da miniatura, regras de direção de arte em 3 a 5 tópicos tiradas do plano mestre seção 6 ou 7). O servidor importa o JSON; a interface também (o Vite embute no bundle; as miniaturas entram como dados inline porque o recurso de UI é um HTML único). Mostre a miniatura e a descrição em cada cartão. Teste que confere que todo id tem miniatura e que servidor e interface usam a mesma lista.
```

### Tarefa 6 (se juntar): estúdio visual como recurso MCP Apps do Campanhas
- **Fecha:** MP-014 (parte), MP-031 (parte). **Repositório:** `fuse-control`. **Arquivos:** `services/campanhas/src/mcp.js`, `services/campanhas/public/criativos/` (novo, bundle do estúdio), `services/campanhas/src/criativos.js` (novo, conceitos e briefing portados de `brief.ts`).
- **Aceite:** o MCP do Campanhas anuncia uma ferramenta que abre o estúdio visual por `_meta.ui.resourceUri`; o briefing usa as marcas do Estúdio (logo do acervo por id).
- **Prompt para o Claude Code:**
```
No fuse-control, services/campanhas, o MCP (src/mcp.js) é JSON-RPC por HTTP com chave zf_. Quero trazer o estúdio visual do FUSE Criativos (repositório fusesite, apps/fuse-criativos) para cá. (1) Porte os conceitos e a função de briefing de apps/fuse-criativos/server/src/brief.ts para src/criativos.js (CommonJS), lendo as marcas do Estúdio (ver_marca) para usar o logo do acervo por id. (2) Adicione ao MCP o suporte a resources/list e resources/read para um recurso ui://zapfuse/criativos.html com mimeType text/html;profile=mcp-app, e uma ferramenta abrir_estudio_criativo com _meta.ui.resourceUri apontando para ele. (3) O HTML é o bundle do estúdio React gerado no fusesite (copie o build para public/criativos/ por enquanto, com um script de cópia). Escreva testes do MCP para tools/list, resources/read e para o briefing. Leia a especificação de MCP Apps antes e me diga se o transporte atual (sem SSE) é suficiente.
```

### Tarefa 7 (se juntar): salvar e agendar a peça
- **Fecha:** MP-014, MP-015. **Repositório:** `fuse-control`. **Arquivos:** interface do estúdio, `services/campanhas/src/mcp.js`.
- **Aceite:** depois que o host gera a imagem, o estúdio oferece "Salvar na biblioteca" (ferramenta `subir_midia_por_link` ou base64) e "Agendar" (`agendar_lote` com simulação antes).
- **Prompt para o Claude Code:**
```
No estúdio criativo dentro do MCP do Campanhas (tarefa anterior), adicione na etapa final dois botões que chamam ferramentas do próprio MCP pela ponte MCP Apps: "Salvar na biblioteca" (usa subir_midia_por_link ou o envio em base64 já existente, pasta "Criativos - <marca>") e "Agendar" (agendar_lote com simular=true, mostra o resultado e só confirma com um segundo clique). Testes das duas chamadas com host falso.
```

Tarefas seguintes, uma por PR: MP-009, MP-010, MP-017, MP-019, MP-024, MP-016, MP-020, MP-011, MP-012, MP-013, MP-023. Modelo: "No fusesite (ou no fuse-control, se já migrado), implemente o item MP-0XX do plano de produto: [melhoria]. Critério: [critério]. pnpm build, check e test passando."

---

## 10. Métricas de sucesso

| Métrica | Hoje | Meta Fase 1 | Meta Fase 2 |
|---|---|---|---|
| Versão com a correção de estabilidade no ar | ainda não | sim | sim |
| Testes | 11 na main | 20 | 35 |
| Campanhas montadas no estúdio por semana (uso interno e clientes) | 0 | 10 | 50 |
| Peças salvas na biblioteca do ZapFuse vindas do estúdio | n/a | n/a | 70% das campanhas |
| Hosts testados (Claude, ChatGPT) | nenhum em produção | 2 em modo desenvolvedor | 1 diretório aprovado |

---

## 11. Riscos, dependências e decisões do Charles

1. **Juntar ao Estúdio do ZapFuse (recomendado) ou manter produto separado.**
2. Deixar `fusesite.com.br` expirar (recomendado) ou renovar.
3. Ver por que o deploy de 13/12/2026 não alcançou a VPS e publicar as duas correções.
4. Trocar o login do deploy de senha para chave SSH.
5. Conta de desenvolvedor no ChatGPT e no Claude para publicar o app e o conector.
6. Se separado: registrar `fusecriativos.com.br` e definir preço.

**Riscos.** Canva e Adobe Express já ocupam o espaço dentro do ChatGPT; regras de monetização do ChatGPT para bens digitais ainda não abertas; a especificação MCP Apps é nova e pode mudar; manter dois estúdios (aqui e no ZapFuse) dobra o trabalho.

---

## 12. Fontes

Consultadas em 12 e 13/12/2026.

- MCP Apps como extensão oficial (26/01/2026): https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/
- OpenAI, submissão de apps ao ChatGPT (17/12/2025): https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/
- OpenAI Apps SDK, monetização: https://developers.openai.com/apps-sdk/build/monetization
- Canva no ChatGPT: https://openai.com/business/apps/canva/
- Canva, preços no Brasil: https://www.canva.com/pt_br/precos/?countryCode=br
- Adobe Express para ChatGPT: https://helpx.adobe.com/express/web/create-with-templates/express-gpt.html
- Disponibilidade de domínios: ferramenta `domains_availability_check` da Hostinger, 13/12/2026.
- Dados internos: `27-planos-de-produto/_contexto/fusesite.md`, `26-pilots/fusesite/REGISTRO.md`, código no commit 56744c6, `fuse-control/services/campanhas` no commit 522770b.
