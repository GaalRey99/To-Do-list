# 🎯 Decisiones Técnicas

Registro de decisiones arquitectónicas importantes (ADRs).

---

## ADR-001: Convex como Backend

**Fecha:** 

### Decisión
Usar **Convex** como backend y base de datos.

### ¿Por qué?
- TypeScript end-to-end
- Queries reactivas automáticas
- Setup en minutos vs horas
- No necesita configurar WebSockets

### Alternativas descartadas
- **Firebase:** Más maduro pero menos TypeScript-friendly
- **Supabase:** Requiere más configuración manual
- **Backend custom (Express + PostgreSQL):** Demasiado tiempo de setup

### Consecuencias
-  Menos código boilerplate
-  Hot reload de funciones
-  Comunidad más pequeña
-  Vendor lock-in

---

## ADR-002: Clerk para Autenticación

**Fecha:** 

### Decisión
Usar **Clerk** para autenticación.

### ¿Por qué?
- Componentes UI pre-hechos
- OAuth (Google) out-of-the-box
- Integración nativa con Next.js 16
- Session management automático

### Alternativas descartadas
- **NextAuth.js:** Más flexible pero más complejo
- **Auth0:** Más caro en escala
- **Custom (Passport.js):** Mucho tiempo de desarrollo

### Consecuencias
-  Setup en 10 minutos
-  Menos bugs de seguridad
-  Costo después de 10k usuarios ($0.02/MAU)
-  Menos customizable

---

## ADR-003: Stripe para Pagos

**Fecha:** 

### Decisión
Usar **Stripe** para pagos recurrentes.

### ¿Por qué?
- Estándar de la industria
- Mejor documentación
- Webhooks confiables
- Dashboard potente

### Alternativas descartadas
- **PayPal:** UX menos fluida
- **Mercado Pago:** Menos internacional

### Consecuencias
-  Checkout fluido
-  Fácil testear con tarjetas de prueba
-  Comisión 2.9% + $0.30
-  No disponible en todos los países

---

## ADR-004: Sanity como CMS

**Fecha:** 

### Decisión
Usar **Sanity** para contenido dinámico.

### ¿Por qué?
- Headless (desacoplado del frontend)
- Webhooks nativos
- Marketing puede editar sin devs
- CDN de imágenes incluido

### Alternativas descartadas
- **Contentful:** Similar pero más caro
- **Strapi:** Self-hosted, más mantenimiento
- **Hardcoded:** Requiere redeploy para cambios

### Consecuencias
-  Cambios sin redeploy
-  Curva de aprendizaje para schemas
-  Costo después de cierto uso

---

## ADR-005: Next.js App Router

**Fecha:** 2025-02-01

### Decisión
Usar **App Router** (no Pages Router).

### ¿Por qué?
- Es el futuro de Next.js
- Server Components mejoran performance
- Mejor estructura de carpetas
- Layouts anidados más fáciles

### Alternativas descartadas
- **Pages Router:** Legacy, menos performance

### Consecuencias
-  Mejor SEO con Server Components
-  Menos JavaScript al cliente
-  Menos ejemplos en internet
-  Algunos packages incompatibles

---

## ADR-006: Validación en Backend

**Fecha:** 2025-02-03

### Decisión
Validar límite de tareas en **Convex** (backend), no solo frontend.

### ¿Por qué?
- **Seguridad:** Usuario no puede bypassear con DevTools
- **Consistencia:** Una fuente de verdad
- **Flexibilidad:** Fácil cambiar límite sin redeploy

### Alternativas descartadas
- **Solo frontend:** Inseguro, fácil de hackear
- **Ambos:** Redundante

### Consecuencias
-  Imposible hacer trampa
-  Admin puede cambiar límite dinámicamente
-  Latencia extra por network request
-  Mitigado con optimistic UI updates

---

## ADR-007: Límite Configurable desde Sanity

**Fecha:** 2025-02-06

### Decisión
El límite de tareas (5) es editable en **Sanity** y se sincroniza a **Convex** vía webhook.

### ¿Por qué?
- Admin no técnico puede cambiarlo
- Sin redeploy
- Permite A/B testing de límites
- UI visual (Sanity Studio)

### Alternativas descartadas
- **Hardcoded:** Requiere cambiar código
- **Variable de entorno:** Requiere redeploy
- **Solo Convex:** Admin necesita acceso a DB

### Consecuencias
-  Marketing/Product pueden experimentar
-  Cambio se refleja en ~1-2 segundos
-  Más complejo (webhook intermedio)
-  Requiere ngrok en desarrollo local

---

## ADR-008: Roles en Convex

**Fecha:** 

### Decisión
Guardar roles (admin/user) en **Convex**, no en Clerk metadata.

### ¿Por qué?
- Convex es nuestra fuente de verdad
- Más fácil hacer queries ("todos los admins")
- No depende de Clerk para lógica de negocio
- Fácil agregar más campos (isPremium, etc)

### Alternativas descartadas
- **Clerk publicMetadata:** Acoplamiento con Clerk
- **Ambos (sincronizados):** Redundante y complejo

### Consecuencias
-  Un solo lugar para datos de usuario
- Queries más simples
- Clerk dashboard no muestra rol
- Latencia extra al validar

---

## ADR-009: Mono-repo

**Fecha:** 2025-02-01

### Decisión
Mantener Next.js y Sanity Studio en el **mismo repositorio**.

### Estructura:
```
todo-list-app/
├── todo-list/       # Next.js
└── todo-list-cms/   # Sanity
```

### ¿Por qué?
- Más fácil para desarrollo local
- Cambios sincronizados en un solo PR
- Historia de Git unificada

### Alternativas descartadas
- **Multi-repo:** Más complejidad en sincronización

### Consecuencias
-  Menos complejidad
-  Deploys más simples
-  Repo más grande
-  Sanity no es "independiente"

---

## Decisiones Futuras (Pendientes)

### Testing
- [ ] ¿Unit tests con Jest o Vitest?
- [ ] ¿E2E tests con Playwright o Cypress?
- [ ] ¿Coverage mínimo requerido?

### Monitoring
- [ ] ¿Sentry, LogRocket, o alternativa?
- [ ] ¿Qué métricas trackear?

### Analytics
- [ ] ¿Google Analytics, Mixpanel, Posthog?

### Internacionalización
- [ ] ¿Implementar i18n desde inicio o después?
- [ ] ¿next-intl o react-i18next?

---

**Última actualización:** 