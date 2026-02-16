# 📚 Learnings - Todo List App

Este documento captura los aprendizajes, desafíos y reflexiones que tuve durante el desarrollo del proyecto.

---

##  [Nimsi Gabriela Reyes Esparza]

###  Fecha: [16/02/2026]

###  ¿Qué aprendí?: 

#### Conceptos Técnicos
- **Webhooks bidireccionales:** Implementé webhooks tanto de Stripe como de Sanity, entendiendo cómo sincronizar sistemas externos con mi aplicación
- **Server Components vs Client Components:** Aprendí la diferencia crucial en Next.js 16 y cuándo usar cada uno
- **Convex como BaaS:** Primera vez usando Convex - me sorprendió lo simple que es configurarlo
- **Sanity CMS:** Entendí el concepto de CMS headless y cómo separar contenido de presentación
- **Stripe Subscriptions:** Implementé suscripciones recurrentes, no solo pagos únicos

#### Patrones de Arquitectura
- **Separation of Concerns:** Mantener la lógica de negocio en Convex, UI en React, y contenido en Sanity
- **Role-Based Access Control (RBAC):** Implementar permisos a nivel de backend, no solo frontend
- **Optimistic UI Updates:** Usar hooks de Convex para actualizaciones instantáneas

#### DevOps y Herramientas
- **ngrok para desarrollo local:** Esencial para probar webhooks sin deployar
- **Variables de entorno:** Gestión segura de secrets y configuración por ambiente
- **GitHub Flow:** Trabajo con branches, PRs y code reviews

### ¿Qué fue difícil?

1. **Configurar webhooks en desarrollo local**
   - **Problema:** Stripe y Sanity necesitan URLs públicas, pero trabajo en localhost
   - **Solución:** Usar ngrok y Stripe CLI para túneles locales
   - **Aprendizaje:** En producción esto es más simple, pero en dev requiere múltiples terminales corriendo

2. **Entender el flujo de autenticación con Clerk + Convex**
   - **Problema:** Clerk maneja auth, pero Convex necesita saber quién es el usuario
   - **Solución:** Clerk provee tokens JWT que Convex valida automáticamente
   - **Aprendizaje:** La integración ya está hecha, solo necesito usar `ctx.auth.getUserIdentity()`

3. **TypeScript con Sanity Image URLs**
   - **Problema:** Errores de tipos al construir URLs de imágenes
   - **Solución:** Usar tipos correctos sin usar any
   - **Aprendizaje:** A veces es mejor avanzar con any para hacer pruebas de funcionamiento y refinar después quitando any.

4. **Sincronización Sanity → Convex**
   - **Problema:** Cambiar límite en Sanity no se reflejaba en Convex
   - **Solución:** Crear webhook que llama a API de Next.js, que actualiza Convex
   - **Aprendizaje:** Los sistemas separados necesitan "puentes" explícitos

5. **Manejo de estados de pago**
   - **Problema:** Usuario paga pero no se actualiza a Premium
   - **Solución:** Debuggear webhook de Stripe, verificar que llegue correctamente
   - **Aprendizaje:** Los webhooks pueden fallar silenciosamente - siempre agregar logs

### ¿Qué haría distinto?

#### Si empezara de nuevo:

1. **Testing desde el inicio**
   - Agregar tests unitarios para funciones de Convex


2. **Documentación incremental**
   - Documentar decisiones arquitectónicas mientras las tomo, no al final
   - README actualizado con cada feature nueva

3. **Mejor manejo de errores**
   - Implementar error boundaries en React
   - Logging centralizado (Sentry o similar)
   - Mensajes de error más descriptivos para usuarios

4. **Definir el schema de Convex completo antes de empezar**
   - Tuve que agregar campos después (isPremium, subscriptionStatus)
   - Mejor planear la base de datos desde el inicio

#### Mejoras futuras que implementaría:

- **Modo offline:** Usar Service Workers para que funcione sin internet
- **Notificaciones push:** Recordatorios de tareas pendientes
- **Colaboración:** Compartir tareas con otros usuarios
- **Tags y categorías:** Organizar tareas por proyectos
- **Estadísticas:** Gráficas de productividad
- **Modo oscuro:** Theme switcher
- **Internacionalización:** Soporte multi-idioma


### Consejos para futuros desarrolladores

1. **Lee la documentación oficial primero** - Ahorré tiempo cuando dejé de buscar en Stack Overflow y fui directo a docs de Next.js/Convex
2. **Usa TypeScript desde el inicio** - Los errores en compile-time son mejores que bugs en producción
3. **Git commits descriptivos** - Tu yo del futuro te lo agradecerá
4. **Console.log es tu amigo** - Especialmente en webhooks, loggea TODO
5. **Empieza simple, itera** - MVP primero, features fancy después

### Logros personales

-  Primera app full-stack completa de inicio a fin
-  Implementé pagos reales (modo test pero funcional)
-  Integré 4 servicios externos (Clerk, Convex, Stripe, Sanity)
-  Configuré webhooks correctamente
-  Aprendí Next.js 16 (App Router)
-  Trabajo con Git Flow profesional

### Tiempo invertido

- **Setup inicial:** 4 horas
- **Autenticación y roles:** 6 horas
- **CRUD de tareas:** 4 horas
- **Integración Stripe:** 8 horas (incluyendo debugging de webhooks)
- **Integración Sanity:** 6 horas
- **Panel de admin:** 4 horas
- **Documentación:** 3 horas
- **Total:** ~35 horas

### 🔗 Recursos útiles que usé

- [Next.js Docs](https://nextjs.org/docs)
- [Convex Docs](https://docs.convex.dev)
- [Clerk Docs](https://clerk.com/docs)
- [Stripe Docs - Subscriptions](https://stripe.com/docs/billing/subscriptions/overview)
- [Sanity Docs](https://www.sanity.io/docs)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

##  [Nombre del siguiente contributor]

###  Fecha: 

###  ¿Qué aprendí?

...

### ¿Qué fue difícil?

...

###  ¿Qué haría distinto?

...

---

## Reflexiones del Equipo

### Decisiones Arquitectónicas Clave

1. **¿Por qué Convex y no Firebase?**
   - Convex tiene mejor TypeScript support
   - Queries reactivas out-of-the-box
   - Más simple para tiempo real

2. **¿Por qué Sanity y no un CMS tradicional?**
   - Headless = flexibilidad total en frontend
   - Mejor developer experience
   - Webhooks nativos

3. **¿Por qué validar límites en backend?**
   - Seguridad - el usuario no puede bypassear
   - Fuente única de verdad
   - Facilita cambios dinámicos

### Challenges técnicos superados

1. Configurar múltiples webhooks en desarrollo
2. Sincronizar 3 bases de datos (Clerk → Convex, Stripe → Convex, Sanity → Convex)
3. Manejo de estados asíncronos en pagos
4. TypeScript strict mode con librerías externas

---

**Última actualización:** [12/02/2026]