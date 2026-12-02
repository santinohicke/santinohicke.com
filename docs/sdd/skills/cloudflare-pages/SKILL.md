# Skill: cloudflare-pages (santinohicke.com)

Fuente: https://developers.cloudflare.com/pages/configuration/headers/ · https://developers.cloudflare.com/pages/configuration/redirects/ · https://github.com/cloudflare/wrangler-action · https://github.com/cloudflare/skills (README, skill `cloudflare`), leídas el 2026-12-01. Cubre: Cloudflare Pages, wrangler 4.x, wrangler-action v4.
No se instaló la skill oficial (trae un MCP remoto con acceso a la API de Cloudflare): este resumen alcanza.

## Deploy
- Proyecto `santinohicke` (si está tomado, `santinohicke-web`). La primera vez, a mano: `npx wrangler pages project create santinohicke --production-branch main`.
- Workflow `.github/workflows/deploy.yml`:
```yaml
permissions: { contents: read, deployments: write }
steps:
  - name: Exigir secrets
    run: test -n "$CF_TOKEN" && test -n "$CF_ACCOUNT" || { echo "Faltan secrets de Cloudflare"; exit 1; }
    env: { CF_TOKEN: "${{ secrets.CLOUDFLARE_API_TOKEN }}", CF_ACCOUNT: "${{ secrets.CLOUDFLARE_ACCOUNT_ID }}" }
  - uses: cloudflare/wrangler-action@v4
    with:
      apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
      command: pages deploy dist --project-name=santinohicke --branch=${{ github.head_ref || github.ref_name }}
```
- **Si falta un secret, el job falla** (lección de Icarus: nunca saltear el deploy en silencio).
- Después de cada deploy de `main`: curl al sitio en vivo (brief §13). El CI verde no alcanza.

## `public/_headers`
- Formato: línea con el path (splat `*`, placeholder `:name`) y debajo `  Nombre: valor` indentado. `! Nombre` quita un header.
- Límites: 100 reglas, 2.000 caracteres por línea. Se aplican en orden; los duplicados se juntan con coma.
- Los redirects se aplican antes que los headers: si una ruta matchea las dos, gana el redirect.
- Del brief: `/_astro/*` y `/vendor/*` con `Cache-Control: public, max-age=31536000, immutable`; `/*.wasm` con `Content-Type: application/wasm`; `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y una CSP que permita `'wasm-unsafe-eval'`.
- Mientras el sitio no se indexa: `X-Robots-Tag: noindex` en `/*` (además del `<meta name="robots">`), y se saca al indexar.

## `public/_redirects`
- `origen destino [código]`, uno por línea; código por defecto 302. Límite: 2.000 estáticos + 100 dinámicos. Gana la primera regla que matchea.
- Del brief: `/cv`, `/en/cv`, `/github`, `/linkedin`, `/x` (links cortos, 302).

## Trampas
- Pages saca el `.html` de las URLs con un 308.
- En el dominio, verificar que estén apagados "Block AI bots" y "managed robots.txt", porque pisan nuestro robots.txt.
