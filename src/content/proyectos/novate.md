---
# fuente: brief §6, github.com/santinohicke/novate README y SECURITY.md (hackathon nov. 2026; último push 2026-11-30)
# rol en equipo pendiente de confirmación de Santino (marcado en docs/sdd/changes/contenido/faltantes.md)
titulo: "Novate"
linea: "Revenue-share con opción de compra que se ejecuta solo, en Solana."
orden: 6
fecha: "2026-11"
estado: activo
equipo: true
rol: ""
capas: [web3, software]
stack: [Rust, Anchor, Solana, Next.js]
lenguajes: [Rust, TypeScript]
links:
  demo: "https://novate.pages.dev"
  codigo: "https://github.com/santinohicke/novate"
  video: "https://youtu.be/D5NabyqE2Bg"
  otros:
    - etiqueta: "Revisión de seguridad"
      etiqueta_en: "Security review"
      url: "https://github.com/santinohicke/novate/blob/main/SECURITY.md"
media:
  imagen: ../../assets/proyectos/novate/cover.jpg
  alt: "Imagen de arranque de Novate: acuerdos de revenue-share con opción de compra en Solana"
  marco: navegador
schema: WebApplication
---

## El problema

Miles de side projects (micro-SaaS) terminan frenados porque el dev no tiene tiempo para marketing y ventas, mientras que un operador de growth no quiere comprar a ciegas un producto sin comprobar antes que factura.

## Cómo funciona

Construido con el equipo EdUCA para la Dev3pack Global Hackathon 2026 sobre Solana devnet con USDC de prueba. Convierte cada producto en un acuerdo on-chain (`Deal`) entre dev y operador:

1. **Publicación y licencia:** el dev fija reparto de ingresos, meta por período, racha requerida, ventana de inactividad y fórmula de buyout (`Fixed`, `Tiered` o `Multiple`). El operador acepta la versión publicada o negocia en privado (`open_negotiation` / `counter_offer`) hasta bloquear los términos y recibir la licencia operativa.
2. **Reparto instantáneo sin bóveda:** cada venta en USDC se divide en la misma transacción vía `transfer_checked` entre plataforma (3%), dev y operador; el programa nunca retiene fondos.
3. **Buyout o reversión:** al cumplir la racha consecutiva de meta, el operador puede comprar el producto (`buyout`); si no paga, el 100% de su parte va al dev hasta cubrir el precio (compra forzosa). Si pasa la ventana de inactividad sin ventas antes del desbloqueo, `revert` devuelve la licencia al dev.

## Decisiones técnicas

- **Solana y SPL USDC sin vault:** las comisiones de fracción de centavo hacen viable dividir suscripciones chicas en una sola transacción sin custodia intermedia, con aritmética entera (`u128`, `checked_*`) donde `fee + dev + operator == amount` y el resto de redondeo va al dev.
- **Cierre perezoso de períodos:** los períodos vencidos se cierran dentro de la siguiente llamada a `pay`, `buyout` o `revert`, evitando cron jobs o keepers off-chain.
- **Frontend estático + almacenamiento privado de portadas:** export estático de Next.js con `@solana/kit` y cliente TypeScript generado con Codama desde el IDL de Anchor. Las imágenes de portada se suben con firma Ed25519 (válida 5 min), chequeo de magic bytes (≤ 1 MB) a un bucket privado R2 con límites en KV (5/h por wallet, 20/día por IP, 10.000/mes, 1 GB total).

## Qué salió mal

- **Bug bloqueante `S1` detectado en la revisión de seguridad:** si un dev cerraba un acuerdo y creaba otro con el mismo `deal_id`, la PDA coincidía y una negociación vieja podía contraofertarse o aceptarse en el nuevo acuerdo. Se corrigió guardando el slot de creación en `Deal` y validando `StaleNegotiation` en `counter_offer` y `accept_negotiation`, junto con `S2` (exigir `Open` en `counter_offer`) y `S9` (ignorar query strings en la caché de imágenes).
- **Límite abierto `S10`:** hallado cerca del cierre del hackathon; cualquier `pay` mínimo (polvo) reinicia la ventana de inactividad. Quedó documentado en `SECURITY.md` para exigir un monto mínimo o la meta del período en una próxima versión.

## Resultados

- **2.º puesto en Argentina** en la Dev3pack Global Hackathon 2026 (equipo EdUCA) y entrada a la aceleradora de Dev3pack.
- **65 tests en Rust** con LiteSVM (`anchor/programs/novate/tests/`) cubriendo invariantes, saltos temporales, buyout forzoso, reversión y regresión de seguridad, más revisión documentada en `SECURITY.md` (sin auditoría externa).

## Preguntas frecuentes

### ¿Cómo se le cede un side project a otra persona y se reparten los ingresos on-chain?

Novate, el proyecto del equipo EdUCA (con Santino Hickethier) para la Dev3pack Global Hackathon 2026, lo resuelve con un acuerdo on-chain en Solana: el dev publica el reparto de ingresos, la meta por período y la fórmula de compra; cada venta en USDC se divide en la misma transacción entre plataforma (3%), dev y operador, sin que el programa retenga fondos. Si el operador cumple la racha de metas puede comprar el producto (buyout), y si deja de vender, la licencia vuelve al dev. Corre en Solana devnet con USDC de prueba; la demo está en [novate.pages.dev](https://novate.pages.dev).
