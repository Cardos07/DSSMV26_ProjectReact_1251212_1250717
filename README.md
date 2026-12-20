# DSSMV26_ProjectReact_1251212_1250717

Projeto de React Native da unidade curricular DSSMV.

## Equipa

| Nome | Número |
|---|---|
| Marco Cardoso | 1251212 |
| Afonso Teixeira | 1250717 |

## Tema

**MapaISEP**

## Como correr

Projeto React Native 0.88 (React Native CLI, sem Expo).

1. Instalar as dependências (só na primeira vez): `npm install`
2. Arrancar o Metro: `npm start`
3. Noutro terminal, com o emulador aberto ou o telemóvel ligado: `npm run android`

## Arquitetura (Flux com Context API)

Segue o Flux dado nas aulas (T12/TP12): Context API + `useReducer`. O fluxo de dados é unidirecional:

```
View → dispatch(Action) → Reducer → novo State → View
```

1. A **View** (ecrã ou componente) lê o `state` e o `dispatch` com `useContext(AppContext)`.
2. Quando é preciso dados do servidor, a View chama um **service** (`fetch`) e espera pela resposta.
3. A View cria uma **ação** com um action creator (`{ type, payload }`) e faz `dispatch(acao)`.
4. O **Reducer** recebe o estado atual e a ação e devolve um estado novo (nunca altera o antigo).
5. O **AppProvider** (a store) guarda o novo estado e todas as Views que o usam voltam a renderizar.

## Estrutura de pastas

| Pasta | Papel |
|---|---|
| `src/context/` | Flux: `AppContext` (contexto), `AppProvider` (store com `useReducer`), `EstadoInicial`, `Reducer` e as actions (`Actions` e um ficheiro por tema, ex.: `AmigosActions`) |
| `src/services/` | `Service` (pedidos REST com `fetch`) e `SessaoStorage` (sessão guardada no telemóvel) |
| `src/components/` | Componentes reutilizáveis |
| `src/screens/` | Ecrãs da aplicação |
| `src/hooks/` | Código que não desenha nada: sessão, presença na biblioteca e app à frente ou em fundo |
| `src/handler/` | `JsonHandler`: passa o JSON do Firebase a DTO e os DTO a JSON |
| `src/dto/` | Dados com a forma em que o Firebase os envia e recebe |
| `src/mappers/` | Passam os DTO a classes de domínio e vice-versa |
| `src/model/` | Classes de domínio |
| `src/helper/` | Funções de apoio: permissão de localização, Wi-Fi da biblioteca e tempo |
| `src/config/` | Configuração (ex.: chaves do Firebase, que não vão para o git) |
| `assets/images/` | Imagens |
| `__tests__/` | Testes |
| `docs/` | Documentação: diagramas e relatório |
