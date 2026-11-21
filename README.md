# DSSMV26_ProjectReact_1251212_1250717

Projeto de React Native da unidade curricular DSSMV.

## Equipa

| Nome | Número |
|---|---|
| Marco Cardoso | 1251212 |
| Afonso Teixeira | 1250717 |

## Tema

**MapaISEP**

## Arquitetura (Flux)

O fluxo de dados é unidirecional:

```
View → Action → Dispatcher → Store → View
```

1. A **View** (ecrã ou componente) chama um action creator.
2. A **Action** chama os services quando é preciso e faz dispatch do resultado.
3. O **Dispatcher** entrega a ação a todas as stores registadas.
4. A **Store** atualiza o seu estado e emite um evento `change`.
5. A **View** recebe o `change`, lê o novo estado da store e volta a renderizar.

## Estrutura de pastas

| Pasta | Papel |
|---|---|
| `src/dispatcher/` | Dispatcher único do Flux |
| `src/constants/` | Tipos de ação |
| `src/actions/` | Action creators: chamam os services e fazem dispatch |
| `src/stores/` | Guardam o estado e emitem `change` para as views |
| `src/services/` | Chamadas REST (`fetch`) ao Firebase e a outras APIs |
| `src/components/` | Componentes reutilizáveis |
| `src/screens/` | Ecrãs da aplicação |
| `src/model/` | Classes de domínio |
| `src/config/` | Configuração (ex.: chaves do Firebase, que não vão para o git) |
| `assets/images/` | Imagens |
| `__tests__/` | Testes |
| `docs/` | Documentação: diagramas e relatório |
