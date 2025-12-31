# BiSound (beta)

BiSound es una app web que permite reproducir dos audios distintos a la vez:

- Track A → solo canal izquierdo (L)
- Track B → solo canal derecho (R)

La solución es universal porque mezcla ambos en un único stream estéreo usando Web Audio API.

## Requisitos

- Node.js 20+
- (Opcional V1) Docker

## Correr solo el MVP (web)

```bash
cd apps/web
npm i
npm run dev
```

Abre: [http://localhost:3000](http://localhost:3000)

## Correr con Docker (web + api + postgres)

```bash
docker compose up --build
```

Web: [http://localhost:3000](http://localhost:3000)
API: [http://localhost:8080/health](http://localhost:8080/health)

## Notas importantes

- El audio requiere interacción del usuario por políticas del navegador (haz click en Play).
- En iOS/PWA el audio en segundo plano no está garantizado.
