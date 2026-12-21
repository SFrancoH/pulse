# Plan de desarrollo y memoria de Pulse

> Documento operativo: leerlo antes de modificar Pulse y actualizarlo con cada cambio funcional, migración, prueba relevante, commit de implementación, integración, despliegue o reversión.
>
> **Prioridad inicial: desbloquear el build, integrar la corrección de disponibilidad del PR #34 y verificarla en producción.** Las demás fases se ejecutan en el orden de este documento.
>
> **Flujo autorizado desde 2026-10-02 15:58 America/Bogota:** validación local → `main` → build de **Production** en Vercel → verificación en producción. El usuario no utiliza Preview ni autoriza crear otro proyecto Supabase para esta publicación. Esta decisión sustituye el requisito anterior de configurar/verificar Preview.

> **Decisión nueva documentada 2026-10-13 (D00):** el usuario aprueba **planificar** migración de formularios a un webhook privado por empresa para Oficina (único intento por reserva), alertas manuales individuales por boleta/usuario y copia de comprobantes. Vendedores con números asignados quedan sin webhook. **AÚN NO IMPLEMENTADO:** el producto en producción conserva el contrato previo hasta desarrollo y verificación. Ver [plan específico](PLAN_RESERVAS_WEBHOOK_ALERTAS.md). Se conserva el contexto histórico de la reversión del 2026-10-03 y no se reactivan indiscriminadamente preparaciones anteriores.

## 1. Estado actual: empezar a leer aquí

| Campo | Estado registrado |
| --- | --- |
| Repositorio | [SFrancoH/pulse](https://github.com/SFrancoH/pulse) |
| Rama vigente de esta memoria | `main`; historial documental original en `docs/plan-desarrollo-pulse` |
| PR documental de origen | [#35 — Plan de desarrollo y memoria operativa](https://github.com/SFrancoH/pulse/pull/35), cerrado/merged por incorporación de su historial en `e4165c58751ebb928930323f37da9b42c2d098a2` |
| Commit inicial de la memoria | `3b966483ffa103c9fa914af3e6e36a4b0228540c`; los cambios documentales posteriores se consultan en el historial Git |
| Creación y última revisión de esta versión | Creado 2026-10-02; revisión documental 2026-10-13, zona horaria America/Bogota |
| Último checkpoint de ejecución | 2026-10-04; DEL-01 activado en `10b0e326202ef8efd312617fa51f7ecac5dbdd0a`, Vercel Production success; botón/popup/API ya forman parte de `main` |
| Flujo de publicación | Local → main → Production → verificación; Preview no aplica |
| Incidente de reservas en Oficina (2026-11-16) | M-039: retiro de Google Sheets publicado en Production; prueba de reserva autenticada pendiente. Supabase sigue siendo la fuente de disponibilidad y estado. |
| Fuente | Auditoría técnica integral de Pulse, 2026-10-02, 31 páginas; hallazgos F01–F22 |
| Versión auditada | `23dfededd0bbb19bd9372e53cc04d594f50811ce` |
| Main de integración funcional verificado | `10b0e326202ef8efd312617fa51f7ecac5dbdd0a` para DEL-01; commits documentales posteriores se consultan en el historial del archivo |
| Commit de corrección de disponibilidad | `b3a00c764c1d4a8011574ac71b2fac16e06fa749` |
| Rama de esa corrección | `fix/exclude-occupied-tickets` |
| PR de corrección | [#34 — Excluir boletas con cliente o abonos de la disponibilidad](https://github.com/SFrancoH/pulse/pull/34) |
| Estado del PR #34 | **Integrado** el 2026-10-02; commit de merge `726f99f5251940fe7b6e38e46bc428eda11c40cd` |
| Estado de integración de GitHub | `merged=true`; SHA y árbol de main comprobados después del merge |
| Build histórico de la rama/Preview descartado | **Vercel: failure** por URL Supabase ausente; no corresponde al nuevo build de main |
| Build del merge funcional | **Vercel: success**, SHA `726f99f5251940fe7b6e38e46bc428eda11c40cd`; [deployment completado](https://vercel.com/soy-sebastian-franco-s-projects/pulse/HK2CZgTuz6Lg8xuLKCLXMYu2ipJk) |
| Último deployment funcional de main comprobado | **Vercel success**, DEL-01 `10b0e326202ef8efd312617fa51f7ecac5dbdd0a`; [deployment](https://vercel.com/soy-sebastian-franco-s-projects/pulse/2S8WRQYZ287wB8VRZfVZ6uyRVXvu). Incluye botón, popup y endpoint de eliminación; no modifica tablas |
| Check `Vercel Preview Comments` | Success: sólo confirma que no hay comentarios pendientes; no confirma un build correcto |
| Check `Supabase Preview` | Skipped: no detectó cambios en el directorio `supabase` |
| Deployment fallido identificado | `dpl_8GDk9mWaeq1TaZavqSc31qriNKNQ` |
| SHA y dominio efectivo de producción | CSV-01 `3566b8ce40d1e4f289175b8ca9508457bae55103`: Vercel success desde main; alias/entorno efectivo e importación real no expuestos por ese status. P00 tenía confirmación manual del usuario |
| Fase activa | `DEL-01` — UI/API integradas y build de Production correcto. Pendiente únicamente evidencia de que `eliminar_proyecto_pulse` existe en el Supabase productivo y una prueba operativa controlada; no se borró ningún proyecto real durante esta implementación |
| Última evidencia recibida | DDL del usuario: boletas/asignaciones_vendedores/proyectos/seller_sales_links. 31/31 pruebas PostgreSQL locales y lint exit 0. Presencia/esquema de movimientos y catálogo adicional se verifican durante instalación |
| Paso siguiente | Confirmar en Supabase que `eliminar_proyecto_pulse` está instalada. Si no lo está, ejecutar `supabase/production/20261003_01_project_deletion.sql`. Después realizar una prueba controlada con un proyecto descartable; no usar datos reales como prueba |
| Bloqueo actual | GitHub no da acceso al Supabase productivo: la existencia real de `eliminar_proyecto_pulse` sigue sin evidencia independiente. El endpoint falla de forma segura con 503 si la RPC no existe |
| Regresión local del parche | 7/7 pruebas con fixtures; fuentes probadas verificadas por hash contra `b3a00c764c1d4a8011574ac71b2fac16e06fa749`; no acredita build, DB real ni producción |
| Confirmación manual del usuario | P00 confirmado con «listo»; evidencia declarada por el usuario, no una prueba independiente automatizada. No se solicitan de nuevo Preview ni otro Supabase |
| Preparación de P01 | Revertida por `df4ab0a1b3cc18665a6c6766e429a5be7ae0b27c`: módulos, tests y runbook de `fcbfd1590e19702a14780ef04db52af59d11c37b` retirados. Historial conservado; P01 aplazado. Nunca se conectó ese guard a los handlers |
| Verificación de reversión | 7/7 pruebas de disponibilidad y TypeScript exit 0; árbol de toda la aplicación igual a `570cf77acd8d3de461b1c632963a1b91e946c7db`, salvo AGENTS/memoria; root de reversión `68e9f4bb0387777e45a17876983a907db47c13dc` |
| Base de esta reversión | Main `6e6ade4ee05052fee7f05ace029ffccad3bb0fd5`, árbol `3e9bd6b089c2903566b903aecb41efa608e2b2bc`; referencia anterior a la preparación `570cf77acd8d3de461b1c632963a1b91e946c7db` |
| Contrato en producción | Formularios simples existentes. Cambio futuro aprobado en documento D00: webhook privado único por reserva de Oficina, sin retries, vendedor asignado sin webhook, alertas por boleta y comprobantes; **pendiente implementación/verificación** |
| Implementación CSV-01 | `3566b8ce40d1e4f289175b8ca9508457bae55103`; árbol `b76b7edae803b8eda77fc02a1042930816f4809c`, main directo, sin PR/merge nuevo |
| Candidato DEL-01 verificado local | `fdc1cceb9e10ff99199fedc693fe2c34f7b8f75e`; árbol `a8c01bfb5c1baa7f6cfaca1601c1d328e9bcc103`. Recuperar sólo app/components/lib y tests API/UI; NO recuperar su SQL/docs obsoletos. SQL v2 actual probado por separado |
| Cambios de aplicación realizados al crear este plan | Ninguno; se creó la documentación y la regla de mantenimiento de la memoria |

**Conclusión y evidencia:** la corrección `b3a00c764c1d4a8011574ac71b2fac16e06fa749` se integró por PR #34 en `726f99f5251940fe7b6e38e46bc428eda11c40cd`, y la memoria por PR #35 en `e4165c58751ebb928930323f37da9b42c2d098a2`. Vercel completó también el build documental `570cf77acd8d3de461b1c632963a1b91e946c7db`. La respuesta «listo» del usuario confirma el procedimiento solicitado de Production/alias y disponibilidad; P00 se cierra con esa evidencia manual. No se inventan dominio, boletas concretas, capturas, prueba de compra completa ni pruebas independientes de DB/navegador.

**Incidente y alcance actual:** el usuario reportó interrupción el 2026-10-03. Se retira por su instrucción la preparación de autenticación. La comparación de árboles acredita que aquella unidad no modificó ni importó el guard en formularios/handlers: no demuestra una causa de fallo de ejecución ni una reparación completa de una configuración externa. La reversión debe comprobarse por su build y el comportamiento habitual; no sustituir el reporte del usuario por una afirmación de que todo funciona.

**Separar los problemas:** la desalineación de `package.json`/`package-lock.json` encontrada en la auditoría continúa como tarea de reproducibilidad en P02; no explica el error fatal de este log. Los avisos de install scripts de `sharp@0.34.5` y `unrs-resolver@1.11.1` tampoco detuvieron este build. No se ha demostrado que falten variables en producción: se debe verificar el alcance de variables del deployment concreto, normalmente Preview para esta rama.

### 1.1 Evidencia que permite retomar sin volver a investigar desde cero

- [Estado combinado del commit de corrección](https://api.github.com/repos/SFrancoH/pulse/commits/b3a00c764c1d4a8011574ac71b2fac16e06fa749/status).
- [Checks del mismo commit](https://api.github.com/repos/SFrancoH/pulse/commits/b3a00c764c1d4a8011574ac71b2fac16e06fa749/check-runs).
- [Comparación `main` auditado → corrección](https://github.com/SFrancoH/pulse/compare/23dfededd0bbb19bd9372e53cc04d594f50811ce...b3a00c764c1d4a8011574ac71b2fac16e06fa749).
- [Deployment de Vercel con error](https://vercel.com/soy-sebastian-franco-s-projects/pulse/8GDk9mWaeq1TaZavqSc31qriNKNQ).
- Log aportado por el usuario: resumen y error conservados en P00 y registro M-002; confirma rama `fix/exclude-occupied-tickets` y commit abreviado `b3a00c7`.
- [Validación de Supabase en el commit exacto](https://github.com/SFrancoH/pulse/blob/b3a00c764c1d4a8011574ac71b2fac16e06fa749/lib/supabase-admin.ts).
- Pruebas de la rama de corrección: `tests/availability.test.mjs`, siete pruebas registradas en el trabajo previo; repetirlas sobre el HEAD que realmente se vaya a publicar.
- Auditoría: `auditoria-pulse.pdf`; paquete: `evidencias-auditoria-pulse.zip`. Los runs de auditoría son locales, usan datos ficticios y no certifican producción.

## 2. Cómo mantener esta memoria

### 2.1 Estados permitidos

| Estado | Significado |
| --- | --- |
| Pendiente | Todavía no se ha trabajado en la tarea |
| En curso | Existe una unidad de trabajo activa, con alcance y commit base registrados |
| Bloqueado | Falta un dato, acceso, decisión o falla técnica concreta, documentados |
| Implementado | Hay cambios de código; aún no se ha acreditado su funcionamiento |
| Verificado local | Las pruebas necesarias pasan sobre un SHA/árbol identificado |
| Preview verificado | Estado histórico/opcional; fuera del flujo autorizado actual y no es un gate de publicación |
| Integrado en main | El commit está en el historial de `main`; no significa desplegado |
| Desplegado en producción | El proveedor confirma SHA, entorno y deployment de producción |
| Verificado en producción | Se comprobó el comportamiento en el dominio que usan los usuarios |
| Revertido | Se deshizo un cambio; registrar tanto el commit original como la reversión |

Una tarea funcional que exige publicación sólo se marca `[x]` cuando alcanza **Verificado en producción**. Las tareas de análisis/documentación pueden cerrarse con su evidencia correspondiente. Los estados intermedios se conservan en la bitácora.

### 2.2 Protocolo obligatorio para cada cambio

1. **Antes de editar:** leer este documento, comprobar el HEAD remoto y el estado del PR/deployment relevante. Actualizar el panel de la sección 1 si la realidad cambió. Registrar ID de tarea, rama, commit base, objetivo y archivos previstos.
2. **Durante el trabajo:** limitar cada unidad a un problema comprobable. Actualizar la tarea y registrar decisiones, cambios de alcance o bloqueos al producirse. Las pruebas de regresión acompañan a cada corrección; no se posponen todas a la última fase.
3. **Antes del commit de implementación:** actualizar aquí qué cambió, qué se probó, resultado, archivos, riesgos materiales y siguiente paso. Código, pruebas y esa actualización inicial del plan deben viajar en el mismo PR.
4. **Después del commit:** añadir el SHA completo real del commit de implementación, no un hash abreviado supuesto. Cuando sea necesario, hacer un commit documental posterior que registre ese SHA.
5. **Antes de integrar:** revisar los checks del HEAD exacto y las pruebas locales. Preview no se usa: registrar su fallo de configuración como entorno descartado, sin llamarlo build de Production. Un check verde de comentarios tampoco sustituye al build. Registrar PR y dependencias; comprobar el build efectivo de Production después de integrar.
6. **Después de integrar:** registrar SHA de implementación y SHA de merge/squash por separado. Confirmar que `main` contiene el cambio y actualizar el panel.
7. **Después de desplegar:** registrar deployment ID, entorno, SHA publicado, dominio/alias observado, fecha y pruebas en producción. Si el deployment falla, cambiar a Bloqueado y conservar el error real.
8. **Al cerrar una sesión de trabajo:** dejar la fase y tarea activas, lo ya implementado, lo aún no publicado, bloqueos y una siguiente acción concreta. No dejar sólo “continuar mañana”.

**Evitar la circularidad del hash:** un archivo no puede contener el SHA del mismo commit que lo crea y mantener ese SHA. Esta memoria registra SHAs de **implementaciones ya existentes** y merges conocidos. Los commits exclusivamente documentales se consultan en el historial Git del archivo; no requieren otro commit recursivo para registrar su propio hash.

**Diferenciar dos hashes cuando corresponda:** un deployment puede incluir un commit posterior sólo de documentación. Registrar tanto el SHA servido por Vercel como el SHA de la corrección funcional incluida en su historial.

**Cambios de datos:** además del commit Git, registrar archivo/versión de migración, entorno, fecha de ejecución, resultado, validación de constraints y procedimiento de reversión. Una migración escrita no equivale a una migración aplicada.

**Higiene del registro:** no guardar contraseñas, claves, cookies, tokens de ventas, teléfonos o payloads reales de compradores. Usar referencias al sistema autorizado y fixtures anonimizados.

### 2.3 Ubicación y continuidad

Este archivo, `docs/PLAN_DESARROLLO_PULSE.md`, es la memoria operativa versionada. `AGENTS.md` debe indicar su lectura y actualización obligatorias. Cada PR funcional debe tocar esta memoria o justificar en su revisión por qué no cambia el estado del plan.

Las referencias posteriores a staging/DB aislada se ejecutan como entorno local o efímero con PostgreSQL real y datos de prueba, sin crear un proyecto Supabase adicional. No convertir las pruebas de migración, restore o carga en ensayos destructivos sobre la DB productiva. La equivalencia con Vercel/Supabase cloud debe medirse y sus límites documentarse.

Un archivo por sí solo no observa cambios externos ni se actualiza automáticamente: el desarrollador/agente que realiza el cambio es responsable de actualizarlo. En `P02` se añadirá un gate de CI para detectar PRs de implementación sin actualización del plan. Si otra persona trabaja fuera de ese flujo, reconciliar primero Git/DB/Vercel y registrar la diferencia; no reutilizar un estado obsoleto.

## 3. Orden de ejecución

**Reconciliación (2026-10-13):** el contrato de formularios sigue vigente **solo para el sistema aún desplegado**. El usuario ha cambiado la decisión de producto para una futura implementación: consultar `docs/PLAN_RESERVAS_WEBHOOK_ALERTAS.md` y ejecutar sus etapas D01–D07 cuando se solicite; esta documentación **no** activa por sí sola el cambio. El aplazamiento histórico de P01-01/02/03 y su implementación retirada siguen registrados, sin recuperarlos automáticamente. El resto del roadmap requiere reconciliarse con la nueva decisión antes de escribir código.

| Orden | Fase | Resultado exigido antes de continuar |
| --- | --- | --- |
| 0 | `P00` Publicación pendiente | Corrección de disponibilidad verificada en el dominio de producción |
| 1 | `P01` Autorización y datos públicos | Mutaciones anónimas cerradas; datos del comprador minimizados |
| 2 | `P02` Dependencias, instalación y CI | Checkout reproducible, build y puertas de calidad obligatorias |
| 3 | `P03` Login y protección de abuso | Sesiones revocables, permisos coherentes y límites distribuidos |
| 4 | `P04` Esquema y aislamiento de DB | Baseline, migraciones, integridad tenant y backup/restore verificados |
| 5 | `P05` Dominio de boletas, reservas y pagos | Invariantes únicas y operaciones transaccionales/idempotentes |
| 6 | `P06` Integraciones y outbox | Eventos por tenant, entrega duradera y reconciliación |
| 7 | `P07` Consultas, paginación y caché | Disponibilidad eficiente sin perder autoridad de DB |
| 8 | `P08` Importaciones y exportaciones | Jobs duraderos, cuotas, progreso y descargas autorizadas |
| 9 | `P09` Calidad, observabilidad y operación | Suite completa del dominio, runbooks y trazabilidad |
| 10 | `P10` Carga real y salida comercial | SLO y aislamiento validados; rollout y rollback ensayados |

Implementar cada fase en PRs pequeños. Después de cada parche urgente, publicar y verificar su comportamiento; no mantener las correcciones de seguridad esperando una entrega única al final. La ejecución mantiene este orden; la preparación de fixtures o lectura de infraestructura puede adelantarse sin modificar producción.

## 4. P00 — Desbloquear y publicar el último commit de corrección

**Prioridad:** primera. **Estado:** Verificado en producción por confirmación manual del usuario; cerrado el 2026-10-02 17:23 America/Bogota. **Hallazgos:** F05 y bloqueo de despliegue. **Rama inicial:** `fix/exclude-occupied-tickets`.

### Diagnóstico confirmado del build

Log recibido del usuario el 2026-10-02. Las horas siguientes son las que muestra Vercel; el fragmento no indica su zona horaria.

| Evidencia del log | Resultado |
| --- | --- |
| Checkout | Rama `fix/exclude-occupied-tickets`, commit `b3a00c7`, asociado al SHA completo registrado arriba |
| Builder | Vercel CLI 62.1.0, Next.js 16.2.4, Turbopack, región iad1, 2 cores / 8 GB |
| Instalación | 414 paquetes instalados; termina y continúa al build |
| Compilación | Correcta, 14,4 s |
| TypeScript | Correcto, 8,0 s |
| Primera falla fatal | 09:37:18: falta URL de Supabase al evaluar `lib/supabase-admin.ts` |
| Etapa/ruta que aborta | `Collecting page data`; `/api/admin/bootstrap` |
| Resultado | `next build` termina con código 1 |

```text
Error: Falta la URL de Supabase. Configura NEXT_PUBLIC_SUPABASE_URL o SUPABASE_URL en Vercel.
Error: Failed to collect page data for /api/admin/bootstrap
Error: Command "next build" exited with 1
```

El código del SHA exacto confirma la validación durante la importación. Quitar esa validación, usar una URL inventada o crear un cliente vacío sólo para obtener un build verde no restaura el acceso real a DB. La primera corrección es de configuración del entorno, y podría no requerir ningún commit de código.

| Variable aceptada por el código | Acción en P00 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` o `SUPABASE_URL` | Configurar la URL real del proyecto Supabase del entorno correspondiente; es la ausencia comprobada |
| `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SERVICE_KEY` o `SUPABASE_SECRET_KEY` | Verificar una credencial privada válida del mismo proyecto; el log abortó antes de comprobarla, por lo que su ausencia no está demostrada |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sólo requerida si se activa el cliente de `lib/supabase-public.ts`; no causó el error mostrado |
| `ADMIN_SESSION_SECRET` o `ADMIN_SECRET` | Verificar antes de probar login; no causó el error de este log |

Las credenciales privadas quedan únicamente en la configuración autorizada del proveedor; no añadir prefijo `NEXT_PUBLIC_` a una llave privada ni registrar su valor en este archivo.

### Tareas, en este orden

- [x] **P00-01 — Identificar el cambio pendiente.** Confirmado PR #34 abierto, HEAD `b3a00c764c1d4a8011574ac71b2fac16e06fa749`, ausente de `main`, Vercel failure. Guardar esta consulta como checkpoint; refrescarla antes de editar o integrar.
- [x] **P00-02 — Identificar el primer error del build.** Log recibido y contrastado con el código del commit. Causa confirmada: URL de Supabase ausente/vacía durante la importación; instalación, compilación y TypeScript correctos. Node/npm exactos no figuran en el fragmento: obtenerlos del proyecto/log completo si se necesita reproducir, sin inventarlos. Ver detalle anterior y M-002.
- [x] **P00-03 — Verificar la configuración de Production.** Preview queda descartado por el usuario. Publicar desde main con la configuración de Production existente y comprobar el nuevo build. El status del main previo es success, pero no sustituye esa comprobación. Si el build productivo informa una variable ausente, pedir al usuario que configure la URL/llave privada del Supabase activo en Settings → Environment Variables → Production y esperar confirmación antes del redeploy/verificación. Registrar la configuración externa sin valores privados; no modificar `lib/supabase-admin.ts` para ocultar un error real.
- [x] **P00-04 — Resolver el bloqueo de publicación.** El árbol del parche se reconstruyó y verificó localmente; Vercel completó instalación/build de main. No se hizo install/build limpio local. Esa comprobación de reproducibilidad se traslada explícitamente a P02-01; no se atribuye a P00 una prueba que no se ejecutó.
- [x] **P00-05 — Repetir la regresión de disponibilidad.** Ejecutar `node --test tests/availability.test.mjs` sobre el HEAD candidato. Verificar listado, búsqueda exacta, contiene, boletas iniciales y hold; un nombre, teléfono o abono excluyen la boleta. Oficina excluye vendedor asignado. El enlace de vendedor conserva únicamente su stock libre, conforme a la política comercial documentada. Comprobar refresco/pestaña en navegador. Las siete pruebas de fixture no sustituyen a Postgres ni a la prueba de navegador.
- [x] **P00-06 — Verificar código y build del SHA exacto.** Ejecutar regresión y TypeScript localmente, comprobar el árbol del parche y distinguir herramientas/dependencias existentes de una instalación limpia. El log de b3a00c7 ya acredita compilación y TypeScript en Vercel antes de fallar por una variable de Preview. Después de integrar, exigir build exitoso de Production para el SHA de main; no sustituirlo por pruebas locales ni por un check de comentarios. Repetir checks si cambia código y registrar lint preexistente como deuda pendiente.
- [x] **P00-07 — Integrar el PR y registrar ambos commits.** Incorporar a `main` el parche verificado localmente, por autorización del usuario para publicación directa. Guardar SHA de implementación, SHA de merge/squash y enlace al PR. No esperar un Preview que el usuario descartó; confirmar que el build de Production arranca para el SHA integrado. El merge por sí solo no cierra P00.
- [x] **P00-08 — Verificar el deployment de producción.** Comprobar proyecto, Production Branch, entorno y SHA en Vercel. Verificar que el alias/dominio que usan compradores apunta al deployment nuevo, y revisar respuesta efectiva sin usar como evidencia sólo la pantalla del PR. Registrar deployment ID, SHA y dominio; si `main` no dispara publicación, revisar integración/branch/configuración y resolver el mecanismo de deployment existente.
- [x] **P00-09 — Comprobar el comportamiento en producción.** Revisar mediante lecturas autorizadas que boletas con nombre, teléfono, abono o vendedor no aparecen en Oficina, incluyendo búsqueda y “ver más”. Para una compra/reserva completa, usar proyecto y boletas de prueba controlados; no alterar compradores o pagos reales para probar. Confirmar que la integración vigente conserva sus llamadas legítimas. Registrar evidencia anonimizada, fecha y resultado.
- [x] **P00-10 — Cerrar P00 y actualizar esta memoria.** Marcar Verificado en producción; guardar SHAs, pruebas y deployment. Dejar `P01-01` como siguiente acción. Si hay regresión, revertir el código de forma controlada y documentar que un rollback no restaura automáticamente datos modificados durante el intervalo.

### P00-03 — Procedimiento vigente para Production

La instrucción de las 15:58 cancela la espera de Preview registrada en M-004. La integración por main está autorizada. No pedir al usuario que cree otro Supabase ni que repita el deployment de la rama de preview.

1. Integrar el parche validado en main y consultar el status Vercel del SHA resultante.
2. Si Production falla por URL/llave ausente, abrir Pulse → Settings → Environment Variables, seleccionar **Production** y verificar `NEXT_PUBLIC_SUPABASE_URL` o `SUPABASE_URL`, más una llave privada válida del Supabase activo bajo los aliases aceptados. No reemplazar credenciales existentes válidas ni enviar sus valores al chat.
3. Para una operación manual, proporcionar al usuario el error y los pasos concretos, dejar estado Bloqueado y esperar su confirmación.
4. Después de confirmar una corrección externa, reconstruir el SHA de main para Production. Registrar ID/URL, SHA, estado y dominio/alias activo.
5. Confirmar el comportamiento del listado/búsqueda en la página de ventas mediante lecturas autorizadas. Para una prueba de reserva que escribe datos, usar únicamente boletas/proyecto de prueba controlados; no alterar compradores o pagos reales.

No ejecutar el procedimiento histórico siguiente; se conserva sólo para explicar M-004.

### Procedimiento anterior de Preview — cancelado, sólo histórico

**Responsable de esta acción:** usuario con acceso a Vercel/Supabase. **Estado:** Bloqueado, esperando confirmación. No hay acceso disponible desde esta sesión para editar las variables de ese proyecto. El usuario pidió explícitamente instrucciones y una pausa cuando fuera necesaria una operación manual.

1. Abrir el proyecto [Pulse en Vercel](https://vercel.com/soy-sebastian-franco-s-projects/pulse), entrar en **Settings → Environment Variables** y revisar **Preview**, incluidos valores específicos de la rama `fix/exclude-occupied-tickets`.
2. En el Supabase destinado a pruebas/preview, copiar la URL desde **Connect** y consultar la llave privada existente en **Settings → API Keys**. URL y llave deben pertenecer al mismo proyecto. Si sólo existe una DB de producción, detenerse aquí e informarlo para preparar el entorno de prueba antes de vincular sus credenciales.
3. En Vercel, agregar/corregir `NEXT_PUBLIC_SUPABASE_URL`, o conservar `SUPABASE_URL` si es el nombre válido existente. Verificar una llave privada bajo `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SERVICE_KEY` o `SUPABASE_SECRET_KEY`, según el tipo y nombre ya usado. El código prioriza esos aliases en ese orden: no dejar un alias anterior con credencial de otro proyecto. Una llave pública/anon no sustituye la privada.
4. Aplicar los valores al entorno **Preview** y, para esta entrega, a la rama `fix/exclude-occupied-tickets`. Mantener la configuración de Production independiente. Guardar los cambios; no enviar llaves por chat ni registrarlas en Git.
5. Antes de probar login, verificar que Preview tiene `ADMIN_SESSION_SECRET` o `ADMIN_SECRET` de al menos 24 caracteres. Conservar el secreto correcto si ya existe; si falta, establecer un secreto aleatorio propio del entorno de pruebas, usando un generador de contraseñas. No rotar el secreto productivo como parte de este paso.
6. En **Deployments**, abrir el deployment fallido de la rama `fix/exclude-occupied-tickets` / commit `b3a00c7`, ejecutar **Redeploy** y esperar su resultado. Este paso es un nuevo build de Preview; no un merge ni una promoción a Production. Registrar URL del nuevo deployment, entorno, commit y estado.
7. Confirmar por chat que se guardaron las variables y se ejecutó el redeploy. Enviar sólo URL del deployment y estado **Ready** o **Error**; si falla, adjuntar el primer error nuevo con secretos ocultos.

**Condición histórica para reanudar:** confirmación explícita del usuario más revisión del nuevo build. Este gate de Preview quedó cancelado por la instrucción de las 15:58; la espera manual sólo vuelve a aplicar si es necesaria una operación concreta de Production.

**Verificación realizada al cerrar P00:** `node --test tests/availability.test.mjs` pasó 7/7 y `tsc --noEmit` terminó con exit 0 sobre el árbol exacto del parche `42bce74aa4786428d4aad5602d64ff6368a47798`. Vercel completó los builds de main y el usuario confirmó el procedimiento de Production/ventas. No se ejecutó una instalación limpia local; reproducibilidad se completa en P02. PostgreSQL real, concurrencia y recorridos automatizados de navegador siguen pendientes en sus fases; no se presentaron los fixtures como esas pruebas.

Referencias: [configuración de variables](https://vercel.com/docs/environment-variables/managing-environment-variables), [alcance por entorno y rama](https://vercel.com/docs/environment-variables), [llaves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys).

### Archivos del parche ya preparado

El PR contiene 17 archivos: `lib/boleta-availability.ts`, `tests/availability.test.mjs`, `lib/temporary-reservations.ts`, los componentes `ProyectoVentaClient` y `ProyectoVentaReservaClient`, páginas `/o`, `/p` y ventas admin, y las rutas de listado/aleatorios/reserva/asignación/GHL. Revisar la comparación fijada de la sección 1.1 antes de cambiar el alcance.

### Criterio de salida y límite de este parche

El build exitoso, la integración y la verificación del dominio deben estar acreditados por separado. El PR #34 no soluciona por sí solo F01/F02/F03/F04, las transacciones grupales, el campo legado `cliente_id` ni todos los escritores de estado. Esos puntos se atienden en las fases siguientes.

**Referencia operativa:** [variables y alcance por entorno/rama en Vercel](https://vercel.com/docs/environment-variables) y [gestión de variables](https://vercel.com/docs/environment-variables/managing-environment-variables), consultadas el 2026-10-02. Los valores se aplican a deployments nuevos; la bitácora debe registrar la modificación externa y su deployment posterior.

## 5. P01 — Cerrar acceso no autorizado y exposición de compradores

**Hallazgos:** F01, F02, F03, F04, F06 y parte de F12. **Dependencia:** P00 verificado.

**Estado P01-01/02/03:** aplazados para el futuro por instrucción del usuario el 2026-10-03. La preparación de `fcbfd1590e19702a14780ef04db52af59d11c37b` y `docs/P01_WEBHOOKS.md` se retiran. Cancelados los pasos de `PULSE_PROJECT_WEBHOOK_KEYS`, Bearer, Custom Webhook y cambios de workflows. Mantener los formularios simples salientes y los webhooks entrantes existentes. Los hallazgos de auditoría se conservan como trabajo futuro; no se declaran corregidos ni se activan al retomar automáticamente el plan.

- [ ] **P01-01 — F01: proteger `actualizar-boleta`.** Inventariar quién la llama: panel o integración. Para panel, exigir sesión, rol y acceso al proyecto mediante `lib/require-admin.ts`. Para integración, exigir credencial/firma limitada a tenant y proyectos autorizados. Derivar el contexto en servidor; no usar `empresa_id` recibido como permiso. Denegar anónimo, vendedor sin facultad y empresa ajena antes de construir la consulta. Validar transición y monto; quitar eco de payload y errores DB crudos.
- [ ] **P01-02 — F02: proteger `reservar-boleta`.** Aplicar el mismo contrato de actor/tenant, conservar condición de estado en el UPDATE y exigir ámbito de vendedor o pool Oficina. Comprobar que un secreto de A tampoco puede reservar en B. No reemplazar autenticación por un ID de proyecto conocido. Documentar cómo se actualiza el workflow legítimo antes de retirar un contrato legado.
- [ ] **P01-03 — F04: autenticar `oportunidades-ghl`.** Usar firma del cuerpo original y timestamp/ID de evento si la integración puede emitirlos. Si no, usar una credencial por integración vinculada en servidor a su tenant/proyectos y un ID idempotente. Eliminar el matching ambiguo por primer nombre/teléfono como identidad de operación; vincular por reserva/evento validado. Rechazar eventos ajenos, vencidos o inválidos sin mutar boletas.
- [ ] **P01-04 — F03: minimizar `/api/public/boleta`.** El QR/UUID público debe devolver sólo datos comerciales mínimos y enmascarados. Reservar nombre/teléfono completo y cartera detallada para actor autorizado o una capacidad específica, limitada y revocable de comprobante. Revisar el listado legado que expone UUIDs. Mantener útil la lectura de QR ya impresos sin convertir el UUID en permiso para ver PII. Añadir `Cache-Control: no-store` a respuestas sensibles.
- [ ] **P01-05 — F06: proteger QR y códigos de barras.** Añadir guard de administrador del proyecto a `generar-qr` y `generar-barcodes`, validar rango/cantidad y un límite inicial de recursos. No permitir exportación anónima ni de proyecto ajeno. La conversión a jobs duraderos corresponde a P08; el cierre de autorización es inmediato.
- [ ] **P01-06 — Revisar las 33 APIs y páginas servidor.** Clasificar cada una como privada por rol, integración autenticada o pública por capacidad. Registrar actor, tenant, campos permitidos y tablas. Asegurar que rutas nuevas no heredan “pública” por omisión del guard. Añadir `server-only` a módulos privilegiados que carezcan de él, en particular `lib/supabase-admin.ts`.
- [ ] **P01-07 — Regresión negativa por superficie.** Probar sin cookie/credencial, empresa A→B, vendedor A→B, vendedor sin facultad, token revocado y requests legítimos en fixtures/DB aislada local. Esperar 401/403 según contrato; comprobar DB intacta tras rechazo y ausencia de PII pública. Después de main, verificar en producción con alcance controlado; no ensayar PoC de escritura anónima sobre compradores reales.

**Archivos principales:** `lib/require-admin.ts`, `lib/supabase-admin.ts`, `app/api/proyectos/[proyectoId]/{actualizar-boleta,reservar-boleta,oportunidades-ghl,generar-qr,generar-barcodes,boletas-disponibles}/route.ts`, `app/api/public/boleta/route.ts`, comprobantes y consumidores de integración.

**Salida:** cerrar los PoC de acceso de la auditoría y mantener la operación autorizada de GHL/panel. Registrar el commit y deployment de cada parche urgente.

## 6. P02 — Dependencias, entorno reproducible y CI mínima

**Hallazgos:** F11, F17 y base de F18. **Dependencia:** P01 cerrado. El arreglo mínimo de instalación que necesitara P00 se conserva; aquí se completa el control del entorno.

- [ ] **P02-01 — Fijar herramientas y manifests.** Documentar Node/npm soportados, regenerar un lockfile completo, instalar con `npm ci` desde cero y verificar que el lock no cambia durante CI. Separar variables de desarrollo/staging/producción; crear `.env.example` sin valores privados.
- [ ] **P02-02 — Actualizar componentes vulnerables.** Repetir SCA sobre el árbol instalable, comprobar advisories primarios y actualizar Next y `eslint-config-next` de forma coordinada; actualizar Sharp y transitivas según compatibilidad. La auditoría de 2026-10-02 proponía Next 16.3.8 y Sharp 0.35.5: verificar esos objetivos al ejecutar, sin tratar versiones históricas como “la última”. Registrar lockfile, SBOM y avisos cerrados/alcanzabilidad restante. No usar `audit fix --force` sin revisar el diff.
- [ ] **P02-03 — Resolver los dos errores de lint.** Corregir hooks/flujo de carga en la página `reasignar-numero` y en `OpportunityErrorRecovery`; revisar warnings por riesgo y comportamiento. No desactivar reglas globales para obtener un check verde. Ejecutar TypeScript, lint y build del árbol limpio.
- [ ] **P02-04 — Instalar la CI inicial.** En PRs: install limpio, TypeScript, lint, pruebas de disponibilidad/autorización ya incorporadas, SCA y build. Separar fixtures de datos privados. Los tests añadidos en cada fase entran a este pipeline.
- [ ] **P02-05 — Hacer exigible la memoria.** Añadir gate que exija actualización de `docs/PLAN_DESARROLLO_PULSE.md` cuando un PR cambia aplicación, tests de producto, schema/migraciones, dependencias, configuración de deploy o CI. Admitir sólo excepciones documentadas y revisadas; no exigir autorregistro recursivo a commits puramente documentales.
- [ ] **P02-06 — Proteger `main`.** Exigir revisión y checks de calidad/build sobre el HEAD actual dentro del flujo local/CI → main → Production; no hacer obligatorio Preview mientras no se use. Verificar qué automatiza Supabase, porque un check skipped no prueba schema ni migraciones. Configurar protección desde interfaz/API autorizada si el conector no dispone de administración.

**Archivos principales:** `package.json`, `package-lock.json`, configuración Node, `.github/workflows/*`, `.env.example`, `AGENTS.md`, las dos fuentes con lint y README.

**Salida:** checkout limpio ejecuta instalación, pruebas y build; CI rechaza errores y cambios de producto sin memoria actualizada.

## 7. P03 — Login desacoplado, revocación y límites de abuso

**Hallazgos:** F09, F10, F20 y acoplamiento del login. **Dependencia:** P02.

- [ ] **P03-01 — Revocar sesiones al cambiar credenciales.** Añadir `session_version` o sesiones persistentes revocables mediante migración versionada. Incluir/verificar la versión o sesión en cada resolución; incrementar/revocar en reset de contraseña y logout. Definir retirada controlada de cookies antiguas. Probar que una cookie válida anterior deja de dar acceso tras reset y que baja/cambio de rol se aplica.
- [ ] **P03-02 — Unificar verificación de identidad.** Crear contratos de identidad/sesión/cookies separados de persistencia: autenticar, resolver y revocar. Extraer un codec firmado compatible y probarlo en las runtimes usadas. El Proxy sólo puede hacer verificación optimista de navegación; cada operación protegida vuelve a autorizar. No llamar JWT al token HMAC propio ni migrar a OAuth/SSO sin una decisión adicional.
- [ ] **P03-03 — Alinear cookies y CSRF.** Mantener login embebido si forma parte del producto; verificar `HttpOnly`, `Secure`, `SameSite` y `Partitioned` en los navegadores soportados. El borrado debe usar atributos compatibles. Establecer validación Origin/CSRF para mutaciones de sesión y panel; integraciones server-to-server utilizan su propio contrato. Probar en iframe y navegación normal.
- [ ] **P03-04 — Limitar abuso de forma distribuida.** Aplicar límites por IP/actor/tenant para login, hold/reserva, búsqueda intensiva y exportación, con un almacén compartido adecuado a Vercel. Un Map de un proceso no es suficiente. Definir ventanas/cuotas iniciales, 429, backoff, métricas y challenge proporcional; probar el límite entre distintas instancias y que no bloquea la operación normal.
- [ ] **P03-05 — Endurecer administración de cuentas.** Documentar roles y campos editables, separar reset de cambio de rol/empresa y auditar actor/destino. Proteger bootstrap de ejecución accidental posterior y concurrencia de creación inicial. Evaluar MFA para administradores mediante el proveedor/contrato escogido; registrar decisión y compatibilidad del embedding.

**Archivos principales:** `lib/auth-token.ts`, `lib/admin-auth.ts`, `lib/require-admin.ts`, `proxy.ts`, rutas login/logout/bootstrap/usuarios/vendedores y migración de sesiones.

**Salida:** reset/logout revocan, permisos no dependen sólo de la cookie antigua, navegadores objetivo pasan login/logout y los límites se cumplen entre instancias.

## 8. P04 — Baseline, integridad tenant y recuperación de DB

**Hallazgos:** F12, F16, F19 y parte de F22. **Dependencia:** P03. No aplicar schema suponiendo que los scripts históricos ya se ejecutaron.

- [ ] **P04-01 — Capturar el schema real con lectura autorizada.** Obtener tablas, tipos, defaults, unique, FK, `convalidated`, índices, RLS, policies, grants, triggers, funciones, tamaños, stats y uso de `pg_stat_statements`. Partir de `schema-inspection.sql` del paquete de auditoría. Guardar resultados anonimizados; actualizar el diccionario y DER con evidencia real.
- [ ] **P04-02 — Verificar backup antes de cambiar datos/schema.** Documentar plan/retención/PITR reales, acceso y restauración en proyecto aislado. Registrar duración e integridad restaurada. Establecer RPO/RTO con el negocio; 15 min/60 min son objetivos propuestos, no garantías de Supabase ni resultados de la auditoría.
- [ ] **P04-03 — Crear baseline y migraciones ordenadas.** Hacer que una DB vacía de staging pueda reconstruirse. Separar cambios de schema, índices concurrentes, saneamiento y validación. Usar lock/statement timeouts, pasos compatibles y estrategia de reversión. Corregir README que declara ausencia de UPDATE aunque scripts posteriores sí los contienen.
- [ ] **P04-04 — Detectar cruces e inconsistencias.** Buscar proyecto/vendedor de otra empresa, huérfanos, números duplicados, estados no canónicos y Disponible con cliente/abono. Conciliar sin borrar dinero o comprador para “hacer disponible”. Los resultados de lectura guían una migración de datos identificada, revisada y respaldada.
- [ ] **P04-05 — Implementar integridad tenant.** Confirmar la clave única del número por proyecto y alinear `onConflict`. Crear claves candidatas/FK compuestas para empresa-proyecto y empresa-usuario, y referencias coherentes desde boletas/enlaces/asignaciones. Validar FK históricas después de sanear. Documentar el comportamiento al eliminar usuarios para que no cambie inadvertidamente el stock Oficina.
- [ ] **P04-06 — Definir y probar la frontera RLS/backend.** Bloquear acceso directo anónimo a tablas privadas y probarlo con los roles reales. Documentar el mecanismo que transmite una identidad tenant a DB: JWT compatible con Supabase/Auth o un acceso backend/RPC de privilegio mínimo con actor validado. El HMAC actual no se convierte automáticamente en `auth.uid()`. No declarar aislamiento completo sólo por habilitar RLS: el service role la omite. Mantener `TenantContext` obligatorio en el backend y reducir el uso del cliente privilegiado.
- [ ] **P04-07 — Probar migraciones y restore en CI/staging.** Crear DB vacía, aplicar historial, cargar fixtures multiempresa y validar consultas/constraints/policies. Ensayar rollback de código junto con compatibilidad de schema; un rollback de Vercel no deshace DML ni una migración.

**Tablas:** `empresas`, `proyectos`, `admin_users`, `boletas`, `asignaciones_vendedores`, `clientes`, `movimientos_boletas`, `seller_sales_links`, `ganadores`.

**Salida:** schema real documentado, baseline reproducible, restricciones/policies comprobadas y restauración medida. Bases por tenant o particionamiento sólo se reconsideran con requisitos/volumen medidos.

## 9. P05 — Disponibilidad única, reservas atómicas y pagos íntegros

**Hallazgos:** F05, F07, F15, F16. **Dependencia:** P04. Esta fase completa el parche publicado en P00.

- [ ] **P05-01 — Formalizar invariantes y audiencias.** Libre implica estado canónico, ausencia de comprador en campos denormalizados y `cliente_id`, abono cero, ausencia de hold activo y política de asignación. Oficina excluye cualquier vendedor; el vendedor sólo oferta su stock libre si el contrato comercial lo permite. Documentar cualquier decisión pendiente sin ampliar permisos mientras se resuelve.
- [ ] **P05-02 — Aplicar una única regla en todas las lecturas y escrituras.** Listados iniciales/API, búsqueda, aleatorios, asignación, hold, reserva directa/GHL, importación, pago/liberación y booleano `disponible` del comprobante. Una validación de UI nunca sustituye la condición de UPDATE/constraint. Cubrir `cliente_id` legado y valores vacíos/espacios conservadoramente.
- [ ] **P05-03 — Separar el hold del timestamp de actualización.** Crear identificador/capacidad aleatoria de hold y `expires_at`; no usar un ISO predecible como secreto. Vincularlo a tenant, proyecto, vendedor/pool, grupo y actor/capacidad de compra. Confirmar/cancelar sólo ese hold vigente y autorizado, sin borrar abonos históricos.
- [ ] **P05-04 — Transaccionar la toma y confirmación grupal.** Implementar funciones/RPC transaccionales, con locks/UPDATE condicional y orden estable. La reserva de un grupo es completa o devuelve una semántica parcial explícita elegida y probada; no responde `success=true` si confirmó cero. Cliente/reserva/boletas/historial deben quedar coherentes tras timeout o fallo parcial. Registrar eventos para la outbox de P06 en la misma transacción.
- [ ] **P05-05 — Idempotencia de comandos de reserva/pago.** Identificar cada operación, guardar resultado y rechazar colisiones de payload. Reintentar el mismo comando no crea clientes, reservas o pagos duplicados. Probar duplicado, reordenamiento y retry después de una respuesta perdida.
- [ ] **P05-06 — Establecer fuente única de comprador y ledger de pagos.** Definir relación/snapshot coherentes; migrar representaciones antiguas con conciliación. Crear movimientos de abono/reversión con actor, referencia, monto, fecha e idempotencia; calcular/proyectar `valor_pagado` de forma transaccional. Bloquear monto negativo o borrado de pago por cambio a Disponible. Separar liberación, reasignación, cancelación y reversión financiera.
- [ ] **P05-07 — Ejecutar pruebas de carrera con Postgres real.** Dos compradores y dos tenants compitiendo por una misma boleta; grupos superpuestos; expiración simultánea con confirmación; cancelación repetida; webhook repetido; fallo entre cliente y boletas; pago durante hold. Afirmar sólo lo medido, conservar seed/commit/log anonimizados y verificar cero venta duplicada/cero pérdida de pago.

**Archivos principales:** `lib/boleta-availability.ts`, `lib/temporary-reservations.ts`, rutas public/admin de reserva, `actualizar-boleta`, `reservar-boleta`, `ghl-reserva`, asignaciones, importador, `/api/public/boleta`, migraciones y suite de integración.

**Salida:** los escritores comparten dominio/invariantes, grupos y dinero son coherentes y los escenarios de carrera pasan en DB real.

## 10. P06 — Integraciones por tenant, outbox y privacidad de formularios

**Hallazgos:** F04, F07, F08, F14, F21 y configuración de F22. **Dependencia:** P05.

- **P06-01 — Cancelada por decisión del 2026-11-16.** M-039 retira la integración de Sheets de Pulse en lugar de versionar su contrato.
- [ ] **P06-02 — Crear outbox transaccional.** Persistir evento junto con el cambio de negocio. Worker con ack, reintentos/backoff, timeout, idempotencia, límite por tenant y cola de fallos. Evitar promesas sueltas o colas sólo en memoria de una función de Vercel. Evaluar la cola duradera disponible de Supabase antes de añadir infraestructura extra.
- [ ] **P06-03 — Evitar sync bloqueante en requests.** Confirmar la operación cuando DB/evento estén persistidos; entregar luego a GHL. Mostrar al operador un estado de integración real y alertar backlog/fallos, sin convertir un error remoto en pérdida del cambio de DB. Definir semántica si el negocio exige entrega externa antes de algún paso.
- [ ] **P06-04 — Reconciliar integraciones.** Aplicar versiones para no sobrescribir estado reciente con un evento viejo, replay controlado, reparación y comparación periódica por tenant/proyecto. Probar números iguales en dos empresas, caída del receptor y entrega duplicada/desordenada.
- [ ] **P06-05 — Reducir PII en URLs del formulario.** Sustituir nombre/teléfono/ciudad en querystring por referencia opaca e intercambio autorizado cuando la integración lo permita. Si hay una restricción del formulario, documentar campos mínimos, TTL, redacción de logs y eliminación; no afirmar que el historial/referer queda protegido por ocultar visualmente el campo.
- [ ] **P06-06 — Actualizar workflows legítimos y runbook.** Versionar mapeos de GHL, headers/capacidades, IDs de evento, y formularios por empresa. Probar alta/reserva/abono/error/reintento y rollback del contrato de ambos extremos.

**Archivos principales:** webhooks GHL, `components/ProyectoVentaReservaClient.tsx`, configuración de integraciones, migrations/outbox y worker.

**Salida:** una boleta de A nunca actualiza la fila de B; fallos remotos quedan pendientes/reintentables y el inventario no espera llamadas secuenciales por número.

## 11. P07 — Paginación SQL, consultas e invalidación de caché

**Hallazgos:** F13 y costo de lectura/polling. **Dependencia:** P06.

- [ ] **P07-01 — Capturar planes de los diez patrones.** Obtener ranking real de `pg_stat_statements` y planes JSON en staging representativo. `explain-top10.sql` de la auditoría es una lista de candidatos, no el top real ni planes ejecutados. Para ANALYZE de lecturas, usar entorno aislado y revisar costo; no ANALYZE de DML en producción para medir.
- [ ] **P07-02 — Paginar el inventario en DB.** Reemplazar diez consultas por prefijo y ordenación de hasta 10.000 filas en JS por página/RPC con orden comercial estable y cursor. Conservar balance/aleatoriedad y “ver más” sin repetición; no reshuffle que cambie el orden entre páginas. No recalcular todos los grupos por cada búsqueda/page.
- [ ] **P07-03 — Reducir llamadas/filas con evidencia.** Objetivo inicial para el patrón Oficina: 12→2 llamadas y sólo las filas necesarias para la página. Medir nuevamente tráfico, p95, CPU/IO y errores en el mismo montaje; los objetivos no son un ahorro de factura certificado.
- [ ] **P07-04 — Separar lectura de limpieza de holds.** Vencimiento lógico se evalúa en la transacción; limpieza física en batch/job. Un GET de listado no debe hacer hasta 100 UPDATE y llamadas externas. Evitar reofertar un hold aún activo por retraso del worker.
- [ ] **P07-05 — Mejorar otras consultas.** Página real para la base admin; membresías/DISTINCT para proyectos de vendedor; `has_more`/keyset donde el conteo exacto no sea necesario; batch para oportunidades. Validar índices compuestos/parciales con planes y volumen. No añadir pg_trgm/partición por intuición.
- [ ] **P07-06 — Reusar datos iniciales y optimizar polling.** Evitar el fetch completo duplicado al montar; cursor de cambios, pausa de pestaña oculta y refresco al foco. Validar los monitores actuales de 3 s y el refresco de 15 s de PR34. Realtime sólo si compensa su complejidad/volumen.
- [ ] **P07-07 — Cachear metadata segura por scope.** Keys incluyen tenant/proyecto/audiencia/versión; TTL e invalidación comprobados al cambio. No cachear una autorización revocable de forma que sobreviva al reset ni usar caché como verdad del saldo/reserva. Si se cachea lectura de disponibilidad brevemente, el UPDATE atómico decide el éxito final.

**Archivos principales:** APIs públicas de boletas, páginas `/o`/`/p`, componentes de venta/monitores, `lib/project-sales-links.ts`, `lib/seller-sales-links.ts`, consultas admin y migraciones de índices/orden.

**Salida:** páginas y búsqueda correctas, sin boletas repetidas/ocupadas, con reducción medida y sin filtración por clave de caché.

## 12. P08 — Jobs de importación y exportación

**Hallazgos:** F06, F14 y cuellos de botella de CPU/memoria. **Dependencia:** P07. Se reutiliza la infraestructura duradera de P06.

- [ ] **P08-01 — Jobs de QR/códigos.** Endpoint autorizado crea job y devuelve ID/estado; worker genera por lotes y publica resultado en storage privado. Consultar progreso por tenant/actor y descargar con URL firmada de corta vida. Evitar construir todo el ZIP en la petición inicial.
- [ ] **P08-02 — Importación validada por lotes.** Límites de archivo, encoding/columnas/tipos, preview/dry-run y reporte por fila. Cargar staging/batch/RPC dentro del dominio, no un UPDATE por cada línea desde HTTP. Definir todo-o-nada o política parcial explícita, idempotencia y reconciliación.
- [ ] **P08-03 — Exportaciones de datos controladas.** Paginación/stream/job según volumen, alcance por rol, minimización de PII, registro de actor y caducidad de resultados. No crear URLs públicas permanentes a cartera.
- [ ] **P08-04 — Cuotas y recuperación.** Límites por tenant, concurrencia, tiempo, memoria, tamaños y retención. Cancelación/retry sin duplicar efectos; dead-letter y recuperación tras caída del worker. Probar lotes representativos, no extrapolar los diez QR del benchmark a 1.000.

**Salida:** jobs siguen siendo recuperables al terminar una función serverless; progreso y descargas respetan tenant/rol y la petición inicial no espera toda la generación.

## 13. P09 — Suite completa, observabilidad y onboarding

**Hallazgos:** F18, F22 y deuda de calidad. **Dependencia:** P08. Las pruebas críticas ya acompañaron a sus fases anteriores.

- [ ] **P09-01 — Consolidar pruebas por riesgo.** Unitarias de invariantes/validación; integración con Postgres/RLS/transactions; contratos GHL; E2E de login embebido, compra, asignación, recibo y admin; restore y jobs. Coverage se mide con herramienta real y se publica por SHA; los tests del harness de auditoría no se cuentan como coverage de producto.
- [ ] **P09-02 — Reducir complejidad y duplicación.** Extraer casos de uso/repositorios y normalización compartida de las funciones de mayor riesgo: reasignación, venta/reserva, vendedores, asignación y GHL. Mantener comportamiento con regresiones; medir complejidad/clones con método declarado, sin perseguir una nota a costa de claridad.
- [ ] **P09-03 — Logs, métricas y audit trail.** Registrar request/event ID, tenant, actor, operación, resultado, latencia y commit/deployment; redactar PII/secretos. Eventos financieros y cambios de permisos con trazabilidad completa. Elegir sink y retención; alertar mutación rechazada, pago anómalo, conflictos, fallos de sync, backlog y exportación abusiva.
- [ ] **P09-04 — Configuración por empresa.** Sacar dominio, branding, proyecto comercial y destinos globales a configuración validada. Mantener la consulta de ganadores filtrada por empresa. Añadir runbooks de onboarding, roles, bootstrap, migración, incidentes, recuperación, integraciones y despliegue.
- [ ] **P09-05 — Medir incorporación de un desarrollador.** Checkout limpio→instalación→DB→fixtures→login→reserva controlada, sin datos de clientes. Objetivo inicial ≤60 min; registrar tiempo real, bloqueos y mejoras. Crear ADRs de decisiones de identidad/RLS, grupos de reserva, ledger, cola y orden de inventario.
- [ ] **P09-06 — Revisar tratamiento de datos.** Inventariar finalidad, campos, acceso, encargados, retención/exportación/eliminación y mecanismos de atención de titulares. Verificar TLS/cifrado/backups del proveedor con evidencia. Revisión jurídica de aplicabilidad y documentación; el código y esta memoria no certifican GDPR/Habeas Data.

**Salida:** otro desarrollador puede reproducir el producto; incidentes/operaciones críticas se reconstruyen sin exponer secretos o depender sólo del autor original.

## 14. P10 — Carga real, retest y publicación gradual

**Dependencia:** P09. Cierra la evidencia pendiente de la auditoría.

- [ ] **P10-01 — Fijar N y SLO.** Definir empresas, inventario por empresa, diez usuarios activos por tenant, mezcla lectura/reserva/pago, peak y región/plan. Proponer p95 lectura <500 ms, reserva <1 s, errores <1 % y cero accesos/ventas cruzadas; pactar objetivos antes del ensayo.
- [ ] **P10-02 — Carga sostenida en staging equivalente.** N=1,5,10 y N objetivo, con rampas y niveles de 20–30 min; búsquedas/pages, reservas superpuestas, pago/cancelación, GHL y exports con cuota. PostgreSQL real, no un sustituto en memoria. Guardar scripts, seed, configuración, SHAs y métricas sin PII.
- [ ] **P10-03 — Medir navegador e infraestructura.** TTFB, LCP/INP, latencia API, p50/p95/p99, CPU/RSS/event loop, IO/locks/conexiones, queries, cola, egress y costo por operación. Comparar antes/después y completar las métricas que quedaron pendientes por no disponer de Chromium/cloud en la auditoría.
- [ ] **P10-04 — Retest de seguridad.** Repetir PoC anónimos/cross-tenant, revocación, CSRF en navegador, abuso, SCA y secret scanning. No aceptar riesgo crítico/alto abierto de acceso; documentar los demás riesgos con dueño, plazo y compensaciones verificadas.
- [ ] **P10-05 — Ensayar restore/rollback y conciliación.** Recuperar DB/job/integración y verificar reserva/pagos/historial. Medir RPO/RTO contra objetivos, comprobar compatibilidad schema/código y que no se pierden operaciones recientes.
- [ ] **P10-06 — Rollout por cohortes.** Validación local/DB aislada → main/Production → piloto por tenant → ampliación. Registrar SHA/deployment/dominio, indicadores y condición de reversión en cada etapa. Preview no es requisito; cambiar el alcance de cohortes/configuración de forma controlada. Sólo ampliar cuando SLO y conciliación se mantienen; actualizar cierre y backlog residual.

**Salida comercial:** autorización uniforme, integridad monetaria/inventario, aislamiento DB/servicios, sesiones revocables, jobs duraderos, entorno reproducible, restore y capacidad reales acreditados.

## 15. Cobertura de los 22 hallazgos

| Hallazgo | Corrección trazada en este plan | Estado inicial |
| --- | --- | --- |
| F01 Actualización anónima de estados/abonos | P01-01, P05-02/06 | Abierto |
| F02 Reserva sin autorización/scope vendedor | P01-02, P05-04/07 | Abierto |
| F03 PII en API pública | P01-04, P08-03, P09-06 | Abierto |
| F04 Oportunidades GHL sin firma | P01-03, P06-02/06 | Abierto |
| F05 Disponibilidad sólo por estado | P00, P05-01/02/07 | Corrección parcial integrada, Vercel success; comprobación de ventas pendiente |
| F06 Exports anónimos y CPU/memoria | P01-05, P08-01/04 | Abierto |
| F07 Operaciones compuestas sin transacción | P05-04/05/07, P06-02 | Abierto |
| F08 Sheets sin namespace tenant | M-039 | Integración retirada en Production |
| F09 Sesión sobrevive reset | P03-01/02 | Abierto |
| F10 Falta de límites de abuso | P03-04/05, P08-04 | Abierto; WAF real por verificar |
| F11 Dependencias/advisories | P02-02 | Abierto; árbol desplegado por verificar |
| F12 Aislamiento dependiente de service role | P01-06, P04-05/06/07 | Abierto; policies/constraints reales por verificar |
| F13 Listado con 12 consultas/10.000 filas | P07-01/02/03/05/06/07 | Abierto |
| F14 Imports/sync secuenciales | P06-02/03, P08-02/04 | Abierto |
| F15 Hold predecible/validación/respuesta | P03-04, P05-03/04/07 | Abierto |
| F16 Modelo mixto cliente/pagos/estados | P04-04/05, P05-01/02/06 | Abierto |
| F17 Install/CI/rama sin gates | P00-03/04/06, P02-01/03/04/05/06 | Abierto |
| F18 Tests/observabilidad incompletos | Pruebas por fase, P02-04, P09-01/03 | Abierto |
| F19 Migraciones/restore sin evidencia | P04-01/02/03/07, P10-05 | Abierto |
| F20 Cookies/CSRF inconsistentes | P03-03, P10-04 | Abierto; exploit de navegador no probado |
| F21 PII en querystring | P06-05/06, P09-06 | Abierto |
| F22 Docs/config específica del cliente | P04-03, P06-01/06, P09-04/05 | Abierto |

Actualizar esta matriz al cerrar hallazgos con referencia a commit, pruebas y deployment; no cambiar “Abierto” sólo porque se escribió una propuesta.

## 16. Calendario y recursos de referencia

La auditoría estimó **320–480 horas-persona** para remediación y validación, no una cotización ni una medición. Este plan amplía el detalle y antepone explícitamente P00. El log real ya identifica una corrección inicial de configuración; estimar P00 después de verificar acceso al proyecto, entorno y nuevo build. No sumarlo dos veces si su trabajo ya pertenece al arreglo de entorno/disponibilidad de contención.

| Ventana orientativa desde 2026-10-05 | Enfoque | Referencia de la auditoría |
| --- | --- | --- |
| Antes de ampliar el trabajo | P00: variables Supabase, nuevo build y corrección verificada en producción | Duración por estimar con acceso y nuevo deployment |
| 5–9 oct. | P01/P02: contención y entorno/CI inicial | 48–64 h dentro del total original |
| 12–23 oct. | P03/P04/P05: identidad, tenant, dominio y DB | 80–120 h |
| 26 oct.–6 nov. | P06/P07/P08: integraciones, lecturas y jobs | 88–128 h |
| 9–20 nov. | P09 y preparación P10: pruebas, monitoreo, restore/carga | 80–120 h |
| 23–27 nov. | P10: retest, piloto y cierre | 24–48 h |

Son ventanas de planificación, no fechas comprometidas; recalcular después de P00, del schema real y de las decisiones de grupo/pagos. Los gates de fase prevalecen sobre el calendario.

Perfiles: senior Next/Supabase 200–280 h; DBA/Postgres 32–48 h; AppSec 24–40 h; QA 64–112 h. Coste monetario = horas reales por perfil × tarifa acordada + infraestructura. No se inventan tarifas ni ahorros de factura.

## 17. Bitácora histórica: añadir entradas, no borrar historia

### Registro 2026-10-02 / M-001 — Creación del plan y revisión del bloqueo

- **Tipo:** documentación y consulta de estado; no corrección de aplicación ejecutada en esta tarea.
- **Origen:** auditoría integral actual y petición de priorizar el commit sin publicar.
- **Aplicación auditada/main consultado:** `23dfededd0bbb19bd9372e53cc04d594f50811ce`.
- **Corrección existente:** `b3a00c764c1d4a8011574ac71b2fac16e06fa749`; PR #34; rama `fix/exclude-occupied-tickets`.
- **Hecho nuevo registrado:** el estado Vercel del commit es failure; el check de comentarios de preview es success. No son la misma validación.
- **Cambios de esta unidad:** plan detallado P00–P10, matriz F01–F22 y regla de lectura/actualización en `AGENTS.md`.
- **Archivos:** `docs/PLAN_DESARROLLO_PULSE.md`, `AGENTS.md`.
- **Rama documental:** `docs/plan-desarrollo-pulse`.
- **SHA de corrección funcional nueva:** no aplica; esta unidad no modificó la aplicación.
- **Commit documental / PR documental:** consultar historial de esta rama y PR asociado; su propio SHA no se autorregistra recursivamente.
- **Verificaciones:** lectura de la auditoría, consulta de main/PR/status/checks/comparación; revisión de estructura Markdown, cobertura de los 22 hallazgos y preservación de las reglas Next existentes.
- **Producción:** no se verificó SHA servido ni se publicó una corrección en esta unidad.
- **Bloqueo:** log de build de `dpl_8GDk9mWaeq1TaZavqSc31qriNKNQ` pendiente.
- **Siguiente acción concreta:** obtener y registrar el primer error de ese deployment en P00-02.

### Registro 2026-10-02 15:23 America/Bogota / M-002 — Causa del build confirmada por el log

- **Tarea/fase:** P00-02; bloqueo de publicación del parche F05.
- **Estado antes → después:** causa pendiente → diagnosticada; publicación continúa Bloqueada en P00-03.
- **Evidencia:** log de Vercel aportado por el usuario; checkout `fix/exclude-occupied-tickets` / `b3a00c7`; validación contrastada con `lib/supabase-admin.ts` del SHA completo `b3a00c764c1d4a8011574ac71b2fac16e06fa749`.
- **Causa:** falta de URL de Supabase en ese build; error al evaluar el módulo durante recopilación de `/api/admin/bootstrap`. No se comprobó aún la llave privada ni la configuración de Production.
- **Descartado como primer error fatal:** instalación, compilación, TypeScript y avisos de install scripts de Sharp/unrs-resolver. La desalineación de lockfile sigue como hallazgo separado, no como causa de este deployment.
- **Cambio de esta unidad:** actualizar panel, diagnóstico, P00-02/03/04, referencia de calendario y siguiente acción; guardar la diferencia entre configuración externa y commit de aplicación.
- **Archivos:** `docs/PLAN_DESARROLLO_PULSE.md`.
- **SHA nuevo de aplicación / migración / merge:** no aplica; no se modificó ni integró código.
- **Configuración Vercel / nuevo deployment / producción:** pendientes; no se cambiaron variables desde esta tarea.
- **Pruebas:** análisis del log y lectura del módulo exacto; no se ejecutó un nuevo build ni se verificó el dominio productivo.
- **Riesgo residual/bloqueo:** acceso y configuración del entorno de Vercel; posibilidad de una siguiente variable obligatoria ausente después de corregir la URL.
- **Siguiente acción concreta:** P00-03, revisar y configurar URL/credencial privada por entorno y rama, y generar un nuevo deployment del HEAD comprobado.

### Registro 2026-10-02 15:34 America/Bogota / M-003 — Memoria versionada y verificada

- **Tipo/estado:** documentación publicada en rama GitHub; PR #35 en borrador, pendiente de integración. P00 continúa Bloqueado en P00-03.
- **Commit inicial:** `3b966483ffa103c9fa914af3e6e36a4b0228540c`; rama `docs/plan-desarrollo-pulse`; [PR #35](https://github.com/SFrancoH/pulse/pull/35).
- **Archivos versionados:** `docs/PLAN_DESARROLLO_PULSE.md` y `AGENTS.md`.
- **Validación documental:** 18 secciones, 71 tareas con IDs únicos y secuenciales, 22 hallazgos cubiertos, cercas Markdown balanceadas y reglas Next originales preservadas. Contenido remoto del commit inicial comprobado contra los archivos locales.
- **Estado refrescado:** `main` permanece en `23dfededd0bbb19bd9372e53cc04d594f50811ce`; PR #34 abierto, no integrado, HEAD `b3a00c764c1d4a8011574ac71b2fac16e06fa749`.
- **Aplicación/DB/Vercel:** sin cambios ejecutados en esta unidad; sin pruebas de runtime ni publicación de la corrección.
- **Cambio documental posterior:** esta entrada y enlaces del panel registran el commit inicial y el PR ya existentes; su commit propio se obtiene del historial del archivo.
- **Siguiente acción concreta:** P00-03, corregir configuración del entorno de Vercel y generar un nuevo deployment; después continuar P00-04–10 antes de P01.

### Registro 2026-10-02 15:43 America/Bogota / M-004 — Inicio de ejecución y espera de configuración manual

- **Tarea/fase:** P00-03; comprobación independiente de P00-05.
- **Estado antes → después:** bloqueo diagnosticado → ejecución iniciada y Bloqueado esperando acción/confirmación manual del usuario.
- **Instrucción del usuario:** ejecutar el plan; explicar cualquier proceso manual y esperar su confirmación antes de continuar con el trabajo dependiente.
- **Memoria de entrada:** archivo adjunto leído desde la copia local; contenido idéntico al plan remoto del commit documental `d1a36deec2bfe612b747894fb238b5aea7aad4c7`.
- **Estado remoto verificado:** `main=23dfededd0bbb19bd9372e53cc04d594f50811ce`; PR #34 abierto, HEAD `b3a00c764c1d4a8011574ac71b2fac16e06fa749`; status Vercel failure y mismo deployment fallido. PR #35 sigue en borrador.
- **Pruebas ejecutadas:** `node --test tests/availability.test.mjs` → 7 pruebas, 7 pass, 0 fail. Comprueba listado/búsqueda Oficina, stock de vendedor y rechazo de hold para boletas ocupadas con fixtures.
- **Integridad de las fuentes:** SHA de blob local/remoto coincidente para test, filtro, reservas temporales, dos rutas públicas, `package.json` y `package-lock.json`. No se supone que el checkout completo o sus dependencias sean una instalación limpia.
- **Entorno de la prueba:** Node 24.19.0; TypeScript 5.9.3; Supabase JS 2.117.2. DB/red simuladas; no se modificaron compradores ni pagos.
- **Cambio de esta unidad:** checkpoint, resultado y alcance de las pruebas, instrucciones manuales, responsable, condición de pausa y siguiente acción.
- **Archivos modificados:** `docs/PLAN_DESARROLLO_PULSE.md`. No se modificó código de aplicación.
- **Rama/commit base de documentación:** `docs/plan-desarrollo-pulse` / `d1a36deec2bfe612b747894fb238b5aea7aad4c7`; PR #35. El commit de este checkpoint se obtiene del historial del archivo.
- **SHA funcional que continúa pendiente:** `b3a00c764c1d4a8011574ac71b2fac16e06fa749`; no hay nueva implementación funcional.
- **Migración/configuración externa/deployment:** ninguno ejecutado en esta sesión. Variables, nuevo build, merge y producción pendientes.
- **Bloqueo:** configuración de Preview de Vercel requiere acción manual; confirmación del usuario no recibida.
- **Rollback:** no requerido para runtime/DB; esta unidad sólo añade documentación y ejecuta fixtures.
- **Siguiente acción concreta:** usuario realiza el procedimiento P00-03 y confirma URL/resultado; después revisar el build del commit exacto y completar P00-04/05/06 antes de integrar.

### Registro 2026-10-02 16:08 America/Bogota / M-005 — Flujo corregido a main directo y parche validado

- **Tarea/fase:** P00-04/05/06/07.
- **Decisión del usuario:** no usa Preview porque ocupa recursos/proyecto; publicar directamente desde main. La espera anterior de M-004 queda cancelada para Preview, sin afirmar que se configuraron sus variables.
- **Estado:** En curso; listo para integrar el parche con comprobaciones locales y verificar después el build de Production.
- **Base de aplicación:** main `23dfededd0bbb19bd9372e53cc04d594f50811ce`; corrección/PR #34 `b3a00c764c1d4a8011574ac71b2fac16e06fa749`.
- **Estado Vercel previo:** main tiene status success, deployment `3DFgLumWDTV7fQKs59L7vvcXoubn`. Es evidencia de un build previo, no confirmación del nuevo SHA ni del dominio servido.
- **Revisión del parche:** 17 archivos; sin migraciones, cambio de credenciales ni modificación de schema. Conserva un filtro de nombre/teléfono/abonos y alcance de Oficina/vendedor; el restante F05 se completa en P05.
- **Integridad:** reconstruido en worktree aislado el árbol exacto `42bce74aa4786428d4aad5602d64ff6368a47798`, idéntico al commit remoto del parche.
- **Pruebas:** `node --test tests/availability.test.mjs` → 7/7 pass; `./node_modules/.bin/tsc --noEmit` → exit 0.
- **Alcance de validación:** Node 24.19.0, Next 16.2.4, TypeScript 5.9.3, Supabase JS 2.117.2, dependencias existentes. No se realizó una instalación limpia ni una prueba con DB real. El log b3a00c7 aportado por el usuario acredita compilación/TypeScript en Vercel y el fallo posterior de variable en el entorno descartado.
- **Documentación cambiada:** flujo local→main→Production, retirada del gate de Preview, procedimiento manual condicional para Production, pruebas y seguimiento. Conservada la historia M-001–004 y los 22 hallazgos.
- **Archivos documentales:** `docs/PLAN_DESARROLLO_PULSE.md`, `AGENTS.md`; base del historial de memoria `e66abbcba7644da16e32281823e2a7859f2e5584` / PR #35.
- **Integración/deployment nuevo:** pendientes en este checkpoint; no marcar publicados hasta obtener evidencia.
- **Operación manual:** ninguna exigida ahora; si el build de Production falla por variables, explicar el proceso en Production y esperar confirmación.
- **Siguiente acción concreta:** integrar PR #34 por su SHA exacto, registrar el merge en la memoria e incorporar el plan a main; consultar build y solicitar la comprobación visual de ventas si no puede verificarse desde esta sesión.

### Registro 2026-10-02 16:11 America/Bogota / M-006 — Corrección integrada en main

- **Tarea/fase:** P00-07, seguida de P00-08.
- **Estado:** Integrado en main; build Vercel pending. No se declara Desplegado/Verificado en producción.
- **Autorización:** instrucción del usuario de publicar directamente desde main, sin Preview.
- **Implementación:** `b3a00c764c1d4a8011574ac71b2fac16e06fa749`, PR #34.
- **Merge real:** `726f99f5251940fe7b6e38e46bc428eda11c40cd`; método merge con HEAD esperado para evitar integrar un parche diferente del probado.
- **Main y árbol verificados:** `726f99f5251940fe7b6e38e46bc428eda11c40cd` / `42bce74aa4786428d4aad5602d64ff6368a47798`; mismo árbol del parche comprobado localmente.
- **Pruebas previas:** 7/7 disponibilidad con fixtures y TypeScript exit 0, registradas en M-005. No se repiten por cambios sólo documentales.
- **Deployment observado:** [Vercel HK2CZgTuz6Lg8xuLKCLXMYu2ipJk](https://vercel.com/soy-sebastian-franco-s-projects/pulse/HK2CZgTuz6Lg8xuLKCLXMYu2ipJk); contexto Vercel pending, “Vercel is deploying your app”. Entorno y alias no expuestos por ese status.
- **Memoria en main:** se incorporan plan y AGENTS con el historial documental previo como segundo padre del commit de documentación. Sólo se actualiza main; no se exige otra publicación de Preview.
- **DB/variables externas:** no se cambiaron ni se hicieron pruebas sobre compradores reales.
- **Estado P00-07:** integrado; el checkbox final queda abierto conforme al criterio de verificación en producción de la sección 2.1.
- **Rollback de aplicación:** revertir el merge del parche sobre el main vigente si hay una regresión; verificar el build/alias después. No deshace automáticamente cambios de datos concurrentes.
- **Siguiente acción concreta:** esperar/comprobar status del main vigente; si falla por variables, explicar el proceso manual de Production y esperar confirmación; si termina, verificar entorno/alias y listado/búsqueda de ventas antes de P01.

### Registro 2026-10-02 16:18 America/Bogota / M-007 — Builds de main completados; espera de comprobación visual

- **Tarea/fase:** P00-06/08/09.
- **Estado:** Integrado en main y deployment completado según Vercel; Verificado en producción sigue pendiente.
- **Implementación/merge:** `b3a00c764c1d4a8011574ac71b2fac16e06fa749` / `726f99f5251940fe7b6e38e46bc428eda11c40cd`, PR #34 merged.
- **Main con memoria:** `e4165c58751ebb928930323f37da9b42c2d098a2`; PR #35 cerrado con merged=true al incorporar su historial. Plan/AGENTS remotos verificados byte a byte contra los archivos locales.
- **Build funcional:** contexto Vercel success, “Deployment has completed”; [HK2CZgTuz6Lg8xuLKCLXMYu2ipJk](https://vercel.com/soy-sebastian-franco-s-projects/pulse/HK2CZgTuz6Lg8xuLKCLXMYu2ipJk).
- **Build con memoria:** contexto Vercel success, “Deployment has completed”; [8KG3wtidCZrZ9S4ADkjoMy2rSmsi](https://vercel.com/soy-sebastian-franco-s-projects/pulse/8KG3wtidCZrZ9S4ADkjoMy2rSmsi).
- **Resultado del cambio de flujo:** no fue necesario configurar Preview ni crear un proyecto Supabase. No se atribuye al build de Production la ausencia de URL de la rama anterior.
- **Limitación:** el status GitHub no expone entorno Production ni alias efectivo, y no se dispone de sesión/datos para comprobar visualmente la venta habitual. No se usaron credenciales de compradores ni se alteraron sus registros.
- **Cambio de esta unidad:** registrar builds success y cerrar el bloqueo de compilación; abrir la espera manual concreta de entorno/alias y disponibilidad.
- **Archivo modificado:** `docs/PLAN_DESARROLLO_PULSE.md`; el commit de este checkpoint es sólo documental y se obtiene del historial Git. Puede generar otro build del mismo código funcional; verificar su status sin repetir pruebas de aplicación sin causa.
- **Procedimiento manual:** usuario abre el deployment vigente de main en Vercel y confirma Environment=Production / Ready y dominio habitual; luego recarga ventas y comprueba que una boleta con nombre/teléfono/abono o vendedor asignado no aparece como disponible en Oficina ni en búsqueda, y que una libre sí aparece. En enlaces de vendedor se conserva sólo su stock libre según el contrato comercial.
- **Confirmación requerida:** pendiente; compartir resultado y, si hay fallo, número de prueba y mensaje sin datos personales. No ejecutar cambios de código/DB de P01 mientras esta comprobación de P00 esté pendiente.
- **Siguiente acción concreta:** esperar confirmación del usuario, registrar dominio/escenarios/resultado, cerrar P00-08/09/10 si corresponde y comenzar P01-01.

### Registro 2026-10-02 17:23 America/Bogota / M-008 — P00 confirmado e inicio de P01

- **Tarea/fase:** cierre P00-03–10; inicio P01-01/02, F01/F02.
- **Evidencia manual:** el usuario respondió «listo que seria lo siguiente ?» al procedimiento de verificar Production/Ready, dominio habitual y exclusión de boletas ocupadas. Se acepta como confirmación del procedimiento; no se recibieron dominio exacto, números, capturas ni resultado de una compra completa.
- **Estado P00:** Verificado en producción por confirmación manual; cerrados publicación y defecto de disponibilidad de PR #34. No equivale a cerrar todos los escritores ni los hallazgos F01/F02/F16.
- **Estado remoto al retomar:** main `570cf77acd8d3de461b1c632963a1b91e946c7db`, árbol `c02272e7e5892c3bdb5ecb6cd25eb701d3657b06`; fuente local reconstruida con ese árbol exacto, preservando los worktrees anteriores.
- **Implementación funcional P00 / merge:** `b3a00c764c1d4a8011574ac71b2fac16e06fa749` / `726f99f5251940fe7b6e38e46bc428eda11c40cd`.
- **Build más reciente observado:** Vercel success en main `570cf77acd8d3de461b1c632963a1b91e946c7db`, deployment [8nbKoxLYQqHLiifcrSMERks1rYKv](https://vercel.com/soy-sebastian-franco-s-projects/pulse/8nbKoxLYQqHLiifcrSMERks1rYKv).
- **Límites conservados:** 7 pruebas de disponibilidad con fixtures y TypeScript correctos; sin instalación limpia local, EXPLAIN/DB real, carga ni prueba automatizada de navegador. La reproducibilidad local se verifica en P02.
- **Inventario P01:** no hay llamadas internas del frontend a `actualizar-boleta`/`reservar-boleta`. `app/api/crear-proyecto/route.ts` genera sus URLs y `app/admin/crear-proyecto/page.tsx` las muestra como webhooks de integración. Los workflows reales de GHL no son visibles desde el repositorio; se requiere comprobación/configuración manual.
- **Problema confirmado:** ambas rutas mutan con service role sin autenticar al remitente. `reservar-boleta` toma la empresa del body; `actualizar-boleta` devuelve payloads y errores crudos. La credencial global de `/api/ghl-reserva` pertenece a otra ruta y no protege éstas.
- **Unidad prevista:** autorización de administrador por sesión o credencial privada vinculada al proyecto; empresa derivada del proyecto en servidor; validación de monto/estado y respuestas sin eco de PII. Reserva conserva UPDATE condicional y distingue Oficina/stock del vendedor identificado.
- **Archivos previstos:** guard compartido, validación del payload, pruebas de autorización, ambas rutas, runbook de configuración y esta memoria. La autenticación de `oportunidades-ghl` se ejecuta en P01-03; no se declara corregida en esta unidad.
- **Publicación:** sólo main, sin Preview ni otro proyecto Supabase. No activar un contrato que rechace al workflow legítimo hasta completar y confirmar la configuración manual necesaria.
- **Siguiente acción concreta:** preparar y probar el guard y el contrato, entregar los pasos de Vercel/GHL; esperar confirmación antes de activar las rutas en main.

### Registro 2026-10-02 17:40 America/Bogota / M-009 — Preparación probada de autorización; espera de configuración GHL

> Registro histórico: sus instrucciones de configuración/activación están canceladas por M-011 y no deben ejecutarse.

- **Tarea/fase y hallazgos:** preparación P01-01/02, F01/F02; pruebas iniciales de P01-07. Las tres tareas siguen abiertas hasta conectar/verificar los handlers.
- **Base:** main `570cf77acd8d3de461b1c632963a1b91e946c7db`, árbol `c02272e7e5892c3bdb5ecb6cd25eb701d3657b06`.
- **Estado antes → después:** inventario de callers completado → preparación Verificada local, activación Bloqueada esperando configuración/confirmación manual. Publicación de la preparación en main pendiente al escribir esta entrada; no equivale a activar la protección.
- **Archivos nuevos:** `lib/project-webhook-auth.ts`, `lib/boleta-webhook-payload.ts`, `tests/project-webhook-auth.test.mjs`, `tests/helpers/webhook-harness.mjs`, `docs/P01_WEBHOOKS.md`. Archivo actualizado: esta memoria.
- **Guard:** administrador mediante sesión y guard vigente; integración mediante Bearer distinto por proyecto, validado antes de consultar proyecto/boletas; empresa derivada del proyecto activo en DB. Una credencial A no sirve en B; configuración malformada, débil o duplicada falla cerrado. No usar credencial de otro endpoint, token de ventas ni tenant del body como permiso.
- **Validación preparada:** aliases de campos GHL y formularios; número de 1–4 dígitos sin truncamiento; estados conocidos; montos finitos no negativos, con formatos COP explícitos. No declara corregidas aún las transiciones históricas de negocio de P05 ni rutas que no usan esta validación.
- **Contrato/rotación:** registro privado inicial `PULSE_PROJECT_WEBHOOK_KEYS` sin migración DB. Cambiar/borrar una entrada requiere deployment nuevo para afectar la configuración activa. Registro persistente/scopes/replay/idempotencia permanecen en P06/P01-03; no se atribuyen a este helper.
- **Pruebas:** `node --test tests/project-webhook-auth.test.mjs`: 26 pass, 0 fail; escenarios anónimo, rol vendedor, empresa ajena, key cruzada/revocada, configuración inválida/reutilizada, origen ajeno, proyecto inactivo, error DB sin detalle, formatos de payload/número/estado/monto y camino legítimo. `tsc --noEmit`: exit 0. Lint de los cuatro archivos nuevos de código/pruebas: exit 0.
- **Entorno de pruebas:** Node 24.19.0, dependencias existentes de P00; SDK Supabase real con transporte simulado y registros ficticios. Auth de proyecto/rol ejecuta `lib/require-admin.ts`; la resolución de cookie/usuario se simula. No acredita DB/PostgREST reales, RLS, concurrencia, UI, métricas de producción, instalación limpia ni cobertura total. No se repite disponibilidad porque sus fuentes no cambiaron.
- **Comprobación de publicación segura:** los handlers `actualizar-boleta`/`reservar-boleta`, consumidores y esquema permanecen idénticos al main base. Sólo se preparan módulos todavía no importados por esas rutas. Se mantiene compatible el workflow existente durante la configuración; F01/F02 continúan expuestos hasta la activación.
- **Configuración externa/DB:** no ejecutada desde esta sesión, sin acceso directo a Vercel/GHL/Supabase; no se generaron ni compartieron credenciales reales. No hace falta Preview ni un proyecto adicional.
- **Acción manual:** seguir `docs/P01_WEBHOOKS.md`: inventariar todas las acciones de las dos rutas, ID exacto, clave aleatoria exclusiva, variable privada de Production, Bearer en GHL, mapeo del ID estable de vendedor si aplica y confirmación sin secretos. Fuentes primarias de HighLevel consultadas y enlazadas en el runbook.
- **Bloqueo/razón:** activar ahora rechazaría workflows legítimos sin header. El usuario exigió explicación y espera ante procesos manuales; sólo se publica la preparación, no se retira el contrato legado todavía.
- **Siguiente acción concreta:** recibir confirmación de Vercel/GHL y del mapeo de vendedor si aplica; reconciliar HEAD; conectar el guard y filtros tenant/seller a ambos POST, ejecutar negativos sobre handlers completos, actualizar memoria y publicar por main. Después comprobar Vercel y requests controlados; continuar P01-03.

### Registro 2026-10-02 17:44 America/Bogota / M-010 — Preparación P01 integrada en main y build completado

> Registro histórico: la preparación aquí descrita se retira en M-011; las instrucciones pendientes quedaron canceladas.

- **Tarea/fase:** preparación P01-01/02; espera de configuración y activación. F01/F02 continúan abiertos.
- **Commit de implementación real:** `fcbfd1590e19702a14780ef04db52af59d11c37b`; padre `570cf77acd8d3de461b1c632963a1b91e946c7db`.
- **Árbol probado y publicado:** `7d535482dd0f873ebe4653633780513aa84492a4`; identidad local/remota comprobada antes de publicar. Seis archivos de preparación/memoria; ningún handler ni schema cambió.
- **Integración:** actualización de main sin force y con comprobación del HEAD esperado; flujo directo autorizado por el usuario, sin push de otra rama ni Preview. Código, pruebas y memoria en una misma unidad de commit; sin PR nuevo ni SHA de merge separado.
- **Pruebas:** 26/26 del guard/parser; TypeScript y lint acotado exit 0, descritos en M-009. No se repiten por este checkpoint puramente documental. Se comprobaron cercas Markdown y cierre de los diez ítems P00 con límites de evidencia explícitos.
- **Deployment de esta implementación:** contexto Vercel success, “Deployment has completed”, [9cTFQYj6qfX555BtEddwjK3SJNjc](https://vercel.com/soy-sebastian-franco-s-projects/pulse/9cTFQYj6qfX555BtEddwjK3SJNjc), SHA `fcbfd1590e19702a14780ef04db52af59d11c37b`. El status GitHub no expone el alias/entorno; la confirmación manual P00 correspondía al deployment anterior. No se afirma una prueba productiva de autorización aún inactiva.
- **Qué sigue pendiente:** configurar la variable privada de Production y headers de GHL; confirmar ID estable de vendedor cuando se reserve su stock; conectar el guard y probar los handlers completos; verificar nuevo deployment y contrato efectivo.
- **Datos/credenciales externas:** sin modificación ni lectura de registros reales; configuración manual no confirmada. No se necesita redeploy manual para esta preparación ni otro proyecto Supabase.
- **Memoria:** este checkpoint registra el SHA funcional de preparación ya existente; su propio commit documental se consulta en Git, evitando autorregistro recursivo.
- **Rollback:** retirar la preparación no cambia datos ni el contrato activo; las rutas todavía conservan el comportamiento anterior. No usar un bypass anónimo cuando se active la protección.
- **Siguiente acción concreta:** el usuario realiza los pasos de `docs/P01_WEBHOOKS.md` y confirma Vercel/GHL sin compartir claves. Esperar esa respuesta antes de activar las rutas en main; después ejecutar el paso de activación y seguir P01-03.

### Registro 2026-10-03 09:44 America/Bogota / M-011 — Reversión de preparación y contrato GHL corregido

- **Tarea/fase:** R01; retirar preparación P01-01/02 y aplazar los cambios de integración.
- **Instrucción del usuario:** corregir el último cambio, conservar la estructura actual y aplazar estos cambios al futuro. Aclaración explícita: Pulse envía a GHL mediante formularios simples; GHL responde a Pulse mediante webhook. Decisión motivada por costos. No sustituir esa comunicación por Custom Webhook/API ni exigir Bearer/credenciales nuevas.
- **Error de implementación/proceso reconocido:** se preparó un contrato de autenticación y se exigió configurar acciones de GHL sin haber comprobado el mecanismo disponible/costos de esta cuenta. Se cancela el procedimiento manual anterior y se preserva la integración existente.
- **Base remota comprobada:** main `6e6ade4ee05052fee7f05ace029ffccad3bb0fd5`, árbol `3e9bd6b089c2903566b903aecb41efa608e2b2bc`; no hay commits posteriores. Archivo de memoria/AGENTS remotos contrastados con fuentes locales por blob/árbol.
- **Cambio retirado:** implementación de preparación `fcbfd1590e19702a14780ef04db52af59d11c37b`, árbol `7d535482dd0f873ebe4653633780513aa84492a4`, más sus instrucciones documentales de `6e6ade4ee05052fee7f05ace029ffccad3bb0fd5`. La bitácora histórica se conserva y se marca como cancelada; no se hace reset/force del historial Git.
- **Archivos eliminados:** `lib/project-webhook-auth.ts`, `lib/boleta-webhook-payload.ts`, `tests/project-webhook-auth.test.mjs`, `tests/helpers/webhook-harness.mjs`, `docs/P01_WEBHOOKS.md`.
- **Archivos actualizados:** `AGENTS.md`, `docs/PLAN_DESARROLLO_PULSE.md`. Reglas y dashboard fijan la comunicación bidireccional vigente, el aplazamiento y la cancelación de los pasos manuales.
- **Fuente funcional conservada:** `570cf77acd8d3de461b1c632963a1b91e946c7db`, árbol anterior a preparación `c02272e7e5892c3bdb5ecb6cd25eb701d3657b06`, con la corrección de disponibilidad PR #34/merge `726f99f5251940fe7b6e38e46bc428eda11c40cd` incluida. La reversión no retira `lib/boleta-availability.ts` ni sus predicados en ventas/reservas.
- **Evidencia de alcance:** las seis diferencias desde ese main anterior son cinco archivos nuevos y la memoria. Ningún archivo app/components/schema/dependencias cambió en la preparación. `rg` confirma que el guard/parser sólo eran referenciados por sus propios tests; ningún handler estaba conectado a ellos. Esta evidencia delimita la reversión, no acredita una causa del incidente reportado en producción.
- **Contratos conservados:** formularios y query keys en `ProyectoVentaClient`/`ProyectoVentaReservaClient`, URLs de `formulario_compra_url`, payloads y comportamiento actual de `/actualizar-boleta`, `/reservar-boleta`, `/oportunidades-ghl` y `/api/ghl-reserva`, autenticación preexistente de otras rutas y sincronización Google Sheets. No se modifican variables externas, credenciales actuales, DB ni workflows.
- **Verificación local completada:** comparación de todo el árbol frente a `c02272e7e5892c3bdb5ecb6cd25eb701d3657b06`: diferencias limitadas a AGENTS/memoria; formularios, APIs, lib, schema, dependencias y disponibilidad idénticos. `node --test tests/availability.test.mjs`: 7 pass, 0 fail. `tsc --noEmit`: exit 0. Sin referencias activas a los módulos/variable retirados; cercas Markdown correctas. Pruebas con fixtures/SDK de Supabase y dependencias existentes; sin instalación limpia ni petición real de GHL/DB productiva. Snapshot local antes de añadir estos resultados: `9875afec9211ca15cc5575134883e97922cc2f70`; el cambio posterior sólo añade documentación.
- **Estado al registrar:** Verificado local; publicación/build y verificación operativa pendientes. P01-01/02/03 aplazados, no Bloqueados esperando que el usuario compre/configure GHL.
- **Configuración manual anterior:** cancelada; no se necesita la nueva variable ni headers Bearer para el flujo conservado. Si el usuario ya alteró acciones en GHL siguiendo aquella guía, la recuperación externa exige identificar esos cambios y volver a su acción/mapeo anterior; no se ha recibido confirmación de que lo haya hecho, ni existe acceso a esa configuración desde este repositorio.
- **Siguiente acción concreta:** validar y publicar la reversión conservando disponibilidad; registrar SHA/deployment y dejar los cambios futuros de autenticación aplazados. Comprobar el formulario habitual y recepción actual sin escribir datos ficticios en boletas de compradores.

### Registro 2026-10-03 09:52 America/Bogota / M-012 — Reversión publicada y build completado

- **Tarea/fase:** R01; preparación revertida y cambios de integración/auth P01-01/02/03 aplazados. El usuario no tiene que ejecutar el procedimiento de ayer.
- **Commit de reversión real:** `df4ab0a1b3cc18665a6c6766e429a5be7ae0b27c`; padre `6e6ade4ee05052fee7f05ace029ffccad3bb0fd5`. Retira la preparación de `fcbfd1590e19702a14780ef04db52af59d11c37b` y cancela sus instrucciones. No se reescribe el historial.
- **Árbol de reversión:** `68e9f4bb0387777e45a17876983a907db47c13dc`; igualdad del árbol remoto con el candidato local comprobada antes/después de integrar. Contra la versión previa a preparación `570cf77acd8d3de461b1c632963a1b91e946c7db`, sólo difieren AGENTS/memoria: toda la aplicación/contratos tienen los mismos blobs.
- **Diff de GitHub contra el main anterior:** cinco archivos de preparación removed; AGENTS y plan modified. Sin cambios de formularios, endpoints, dependencias ni schema. Preservada la corrección de disponibilidad de PR #34.
- **Integración:** main directo autorizado, update ref sin force, padre/HEAD esperado comprobados; sin Preview ni otro Supabase, sin PR nuevo.
- **Pruebas relevantes:** 7/7 disponibilidad con fixtures y TypeScript exit 0; validación de igualdad de árbol, ausencia de imports/variable nueva en aplicación y Markdown. Dependencias existentes; no se atribuye un test de auth retirado ni una prueba productiva a esta reversión.
- **Deployment observado:** contexto Vercel success, “Deployment has completed”, [vu492kMPFasaRTh2fhw2rEyUjrg6](https://vercel.com/soy-sebastian-franco-s-projects/pulse/vu492kMPFasaRTh2fhw2rEyUjrg6), SHA `df4ab0a1b3cc18665a6c6766e429a5be7ae0b27c`. Estado del main y árbol comprobados después de publicar. El status no demuestra por sí solo el alias/recorrido del formulario habitual.
- **Estado externo:** no se alteraron workflows, formularios ni variables de Vercel/GHL/Supabase desde esta sesión. No se recibió confirmación de ejecución de los pasos manuales previos; no se supone que el usuario ya los aplicó. La nueva variable/headers no son necesarios y aquella guía queda cancelada.
- **Memoria y reglas:** contrato vigente Pulse → formulario simple GHL y GHL → webhook Pulse registrado en el panel y AGENTS. Los cambios futuros no se reactivan siguiendo automáticamente la fase P01 del roadmap.
- **Alcance del resultado:** preparación retirada y build correcto; recorrido productivo y causa exacta del fallo reportado no comprobados con datos/sesión reales. Si persiste un fallo, conservar su error/URL/acción sin PII y auditar el flujo actual; no imponer otra arquitectura como solución.
- **Siguiente acción concreta:** mantener la comunicación existente. Verificar el uso habitual en su entorno; si se cambiaron acciones externas por la guía de ayer, recuperar únicamente su configuración anterior tras identificar esos cambios. Cambios de autenticación aplazados para el futuro por instrucción explícita del usuario.
- **Checkpoint documental posterior:** registra este SHA de reversión ya existente; su propio hash se consulta en Git. No se repiten pruebas de aplicación por cambios sólo documentales.

### Registro 2026-10-03 13:14 America/Bogota / M-013 — Inicio de actualización parcial por CSV

- **Tarea/fase:** CSV-01, excepción puntual al roadmap solicitada por el usuario. P01-01/02/03 continúan aplazados.
- **Estado:** análisis completado; implementación En curso. No se ha importado ningún archivo a Supabase.
- **Instrucción:** analizar Actualizar CSV y habilitar, si hace falta, las seis columnas `id,empresa_id,proyecto_id,numero,estado,valor_pagado` para actualizar boletas existentes y sólo los valores incluidos.
- **Base verificada:** main `bcf8a889bffed975235307023a2955420c1a70f7`, árbol `fce27e04d7bb1a2bb23a20f9c6cbc49752ce23d7`; worktree aislado reconstruido con ese árbol, sin tocar los trabajos previos.
- **Diagnóstico exacto:** las tres cargas envían `estado`/`valor_pagado` cuando el CSV usa comas, pero descartan los tres identificadores y sólo buscan por número dentro del proyecto seleccionado. Ninguna admite el separador punto y coma del archivo aportado. La variante de Base de datos además divide por coma sin respetar comillas. El API omite un cero numérico por usar `valor || ""`; el cero en texto sí funciona.
- **Unidad prevista:** lectura CSV compartida sólo para las tres entradas actuales; coma/punto y coma, comillas/BOM, campos presentes y aliases históricos. Identificadores opcionales para compatibilidad; si se aportan, empresa/proyecto deben coincidir con el contexto autorizado y el ID se añade al filtro de la boleta. Conservar permisos vigentes, cargas por número y los demás campos. No alterar el esquema ni integración GHL.
- **Archivos previstos:** `lib/boletas-csv.ts`, las tres páginas de carga en admin, `app/api/proyectos/[proyectoId]/actualizar-base-datos/route.ts`, `tests/boletas-csv.test.mjs`, esta memoria.
- **Publicación:** local → main → Vercel, sin Preview. Ninguna acción manual necesaria para implementar; el usuario hará la importación desde el proyecto correcto una vez publicado.
- **Siguiente acción concreta:** implementar y ejecutar pruebas de lectura/actualización parcial, cero y coincidencia de identificadores; TypeScript y lint acotado; registrar el SHA real y estado de deployment. No cargar datos reales durante las pruebas.

### Registro 2026-10-03 13:24 America/Bogota / M-014 — CSV parcial implementado y probado

- **Tarea/fase:** CSV-01; unidad compatible con la estructura actual. Estado: Verificado local; integración y build pendientes. No reabre autenticación ni el roadmap P01 aplazado.
- **Respuesta sobre la versión anterior:** sí actualizaba estado/pago con un archivo de seis columnas separado por coma, pero ignoraba los identificadores del archivo; no leía el punto y coma del CSV aportado. Se amplía compatibilidad/cotejo, no se afirma que nunca actualizara esos valores.
- **Cambios:** lector único en las tres entradas existentes; coma/punto y coma, BOM, comillas escapadas y saltos dentro de campos. Mantiene aliases/orden fijo sin encabezados en la página que ya lo aceptaba. Sólo incluye columnas reconocidas presentes; se rechazan CSV con estructura ambigua, columnas duplicadas o números inválidos antes del envío.
- **Destino de actualización:** permisos preexistentes mediante `requireProjectManagerAccess`; empresa derivada del proyecto autorizado. Si el CSV aporta empresa/proyecto, deben coincidir; si aporta ID, debe ser UUID válido y se añade a empresa/proyecto/número en el UPDATE. Esos cuatro identificadores se usan como filtros, nunca como valores nuevos. Los archivos antiguos sin ID se conservan por número y contexto autorizado.
- **Cambios de valores:** con seis columnas sólo se envían `estado`, `valor_pagado` y la marca existente `updated_at`. Campos ausentes o vacíos conservan los datos guardados. Cero numérico/en texto válido; estados/montos inválidos y filas sin cambios se omiten con causa. No se infiere un pago a partir del estado ni se corrigen montos del archivo.
- **Interfaz:** mantiene botones/pantallas/ruta; causas de rechazo visibles. Base de datos usa lotes de 200 igual que las otras dos entradas, en lugar de enviar todo el archivo en una petición. No se añade servicio, cola, RPC ni librería.
- **Archivos:** `lib/boletas-csv.ts`; `app/admin/page.tsx`; `app/admin/proyectos/[proyectoId]/actualizar-base-datos/page.tsx`; `app/admin/proyectos/[proyectoId]/base-datos/page.tsx`; `app/api/proyectos/[proyectoId]/actualizar-base-datos/route.ts`; `tests/boletas-csv.test.mjs`; esta memoria.
- **Regresión automatizada:** `node --test tests/boletas-csv.test.mjs`: 29 pass, 0 fail; lectura de seis columnas con ambos separadores, BOM/CRLF/cero, formato completo/comillas/multilínea, orden fijo histórico, cabeceras y números inválidos, actualización exacta de dos valores sin borrar cliente/vendedor/canal/otros campos, ID ajeno, tenant/proyecto incorrectos, y permisos de sesión/rol/empresa. Una primera prueba detectó que Cliente/Asesor de una fila sin encabezado se confundían con títulos; corregida la detección y repetida la suite completa.
- **Calidad:** TypeScript `tsc --noEmit` exit 0 sobre las fuentes finales. Lint acotado exit 0, sin errores, con dos avisos anteriores en `app/admin/page.tsx` (dependencia del effect y elemento img). Comprobados también en el blob base; no se modifica ese comportamiento ajeno a CSV.
- **Lectura del archivo aportado:** 3.191 filas reconocidas con el lector nuevo; reducción sólo en memoria a las seis columnas vuelve a leer 3.191 sin errores ni diferencias en esos campos. Original intacto, sin envío a DB ni inclusión de IDs/teléfonos/nombres reales en Git. Validación estructural no equivale a cotejo con filas productivas ni aprueba los valores comerciales.
- **Límites:** Node 24/dependencias existentes, TypeScript y SDK Supabase real con transporte/filas ficticias; se ejecuta el guard de rol/proyecto actual, simulando resolución de sesión. No acredita PostgREST/DB real, RLS, UI de navegador, concurrencia, rollback de datos ni instalación limpia. Operaciones siguen siendo por fila/lote, no una transacción global; no se declara cerrada la fase P08 ni se promete duración de importación. Montos sin separadores son el formato recomendado para esta carga.
- **Contratos preservados:** GHL/formularios/webhooks, login, disponibilidad, schema y dependencias sin cambios. Ninguna variable/workflow/migración configurada.
- **Commit/deployment:** pendientes al escribir este registro; se añadirán los SHAs reales después de publicar. Base `bcf8a889bffed975235307023a2955420c1a70f7` / árbol `fce27e04d7bb1a2bb23a20f9c6cbc49752ce23d7`.
- **Reversión:** revertir únicamente la implementación CSV si fuera necesario; no revierte datos que el usuario importe. No se ha ejecutado una importación desde esta sesión.
- **Siguiente acción:** integrar por main y consultar el status de Vercel. El usuario conserva sólo `id,empresa_id,proyecto_id,numero,estado,valor_pagado` si desea cambiar exclusivamente esos dos valores, pulsa Actualizar CSV en el proyecto correcto, espera el resumen y confirma actualizadas/omitidas/no encontradas/errores. Cargar el archivo completo también actualizaría los otros campos reconocidos que incluya.

### Registro 2026-10-03 13:27 America/Bogota / M-015 — CSV-01 integrado en main

- **Implementación real:** `3566b8ce40d1e4f289175b8ca9508457bae55103`; padre/base `bcf8a889bffed975235307023a2955420c1a70f7`; árbol `b76b7edae803b8eda77fc02a1042930816f4809c`.
- **Integración:** main directo autorizado, sin force, HEAD esperado comprobado inmediatamente antes de actualizar. Sin rama publicada/PR/merge adicionales. Árbol remoto igual al candidato local validado; fuente funcional y tests publicados junto a M-013/M-014.
- **Alcance remoto comprobado:** exactamente siete archivos: tres entradas de carga CSV, el endpoint existente, lector compartido, tests y memoria. Formulario/GHL, auth/login, disponibilidad, esquema y dependencias conservan los blobs de la base. La comparación de GitHub sólo contiene este commit.
- **Pruebas:** 29/29 CSV/actualización/permisos, TypeScript exit 0 y lint acotado sin errores; dos avisos preexistentes comprobados contra la base. Lectura original/reducida en memoria de 3.191 filas sin errores ni escrituras. Árbol de implementación publicado coincide con las fuentes verificadas; la edición posterior es exclusivamente documental.
- **Deployment:** Vercel success, “Deployment has completed”, [BgphXY9ZXnxhpdxsvKCgsv8Fa2hX](https://vercel.com/soy-sebastian-franco-s-projects/pulse/BgphXY9ZXnxhpdxsvKCgsv8Fa2hX), SHA de implementación. El check Supabase Preview no acredita publicación/alias ni importación de boletas; ningún archivo de esquema cambió.
- **DB/importación:** no ejecutada desde esta sesión. No se han modificado pagos/estados reales ni creado un CSV adicional. El CSV íntegro tiene otros campos reconocidos; para sólo estado/pago, conservar las seis columnas solicitadas.
- **Estado actual:** Integrado en main y deployment completado según Vercel, comprobado 2026-10-03 13:29 America/Bogota. El status no expone entorno/alias efectivo; no se confunde con una prueba de importación productiva. Verificación de la carga pendiente del usuario, no marcada completa.
- **Acción manual después del build:** recargar Pulse; ir al proyecto del archivo; pulsar Actualizar CSV; seleccionar el archivo con `id,empresa_id,proyecto_id,numero,estado,valor_pagado`; usar montos numéricos sin separadores; esperar todos los lotes y revisar actualizadas/omitidas/no encontradas/errores. Compartir sólo el resumen, sin datos de compradores. Si hay rechazo por IDs, corregir el proyecto/archivo antes de volver a cargar. No configurar Supabase/GHL ni ejecutar SQL para este ajuste.
- **Siguiente acción:** publicar este checkpoint sólo documental y comprobar su status; el usuario carga el CSV de seis columnas y confirma el resumen antes de otra modificación de datos. P01/GHL siguen aplazados.

### Registro 2026-10-03 15:45 America/Bogota / M-016 — Inicio de eliminación de proyectos

- **Tarea/fase:** DEL-01, solicitud nueva del usuario; no cierra la verificación de importación CSV-01 ni reactiva P01/GHL.
- **Base verificada:** main `fac967769e9f75a45cd4c98137b89fdda4a7bcd7`, árbol `722b2bf607c772af3d9e44d7f2fc44200d7f6382`; fuente aislada reconstruida y verificada.
- **UX solicitado:** acción visible en cada ficha sólo para super_admin/empresa_admin. Aviso de eliminación irreversible, botón de aceptación de lectura; después se habilitan backup CSV de boletas del proyecto y campo de confirmación. Backup opcional; sólo la palabra exacta ELIMINAR habilita Aceptar/eliminar. Cancelar disponible sin aceptar, descargar ni escribir. Identificar el proyecto en la ventana y limpiar aceptación/texto al abrir otro.
- **Datos y permisos:** guard existente de administrador del proyecto, empresa derivada en servidor. Backup completo exclusivamente de boletas con empresa/proyecto autorizados, paginado más allá de 1.000. Eliminación de movimientos de esas boletas, asignaciones, enlaces públicos de vendedor, boletas y proyecto; conservar empresa, usuarios, clientes/ganadores compartidos. No ejecutar una eliminación real como test.
- **Decisión técnica:** la API actual opera con llamadas Supabase separadas y el esquema base de FK/cascadas no está íntegramente versionado. Se preparará función SQL atómica con permisos sólo para service_role, comprobaciones de alcance y rollback ante error; no asumir un cascade no comprobado ni borrar por número/empresa completa. La instalación de una función no ejecuta su cuerpo ni elimina registros.
- **Alcance previsto:** ficha admin + componente modal, rutas admin de backup/eliminación, helper CSV de exportación/contrato, SQL de instalación y validación, tests y esta memoria. Formularios/webhooks/GHL, esquema de boletas y autenticación vigente conservados.
- **Publicación/manual:** main directo, sin Preview. Preparar todo el código/SQL y pruebas antes de pedir la instalación manual necesaria; esperar confirmación antes de activar una UI que dependa de esa función.
- **Siguiente acción:** implementar, probar flujo de confirmación/permisos/aislamiento/CSV completo y rollback de la función; preparar un procedimiento concreto de Supabase SQL Editor. Registrar límites de validación real del catálogo productivo.

### Registro 2026-10-03 16:21 America/Bogota / M-017 — DEL-01 preparado y verificado; espera de instalación SQL

- **Estado:** Verificado local; función SQL y guía listas. UI/endpoints aún no integrados en main ni activados. La instalación manual se solicita por instrucción del usuario de explicar y esperar ante un proceso necesario.
- **Fuente/base:** `fac967769e9f75a45cd4c98137b89fdda4a7bcd7` / árbol `722b2bf607c772af3d9e44d7f2fc44200d7f6382`; worktree `pulse-delete-project`, fuentes anteriores preservadas. Se conservará candidato de implementación en Git sin actualizar una rama ni crear Preview; SHA real se registra después de crearlo.
- **UX:** botón sólo super_admin/empresa_admin en cada ficha; diálogo nativo accesible con nombre del proyecto y aviso exacto. Aceptación de lectura desbloquea backup y campo; ELIMINAR exacto desbloquea Aceptar y eliminar; backup opcional. Cancelar/Escape no envían DELETE; abortan una descarga pendiente y reinician estado al reabrir. Una descarga solicitada en curso bloquea confirmar hasta acabar/cancelar. La aceptación final cierra la ventana y comienza la operación definitiva, sin dar a Cancelar la apariencia de revertir una petición ya enviada.
- **Backup:** POST admin y aceptación obligatoria; select * sólo del proyecto/empresa autorizados. Paginación por ID en lotes 1.000 y count inicial para detectar cambios de cantidad. CSV UTF-8/BOM/punto y coma con escape completo; todas las columnas, ceros y datos de boletas; sin historias/tablas adicionales. No cachear ni exponer a vendedores/otras empresas. CSV no es snapshot transaccional; null/vacío comparten celda vacía.
- **Eliminación:** DELETE admin, mismo origen si se aporta Origin, aceptación y palabra exactas verificadas en servidor. Empresa/proyecto derivados de guard actual; body no cambia destino. Una RPC llama `eliminar_proyecto_pulse`, sólo service_role (SECURITY INVOKER, search_path cerrado, permisos públicos/anon/authenticated revocados). No hay DELETE separados desde Next. Función devuelve counts y destino; respuestas incompletas o fallos de transporte no se afirman revertidos ni exitosos.
- **SQL:** instala función sin ejecutar su cuerpo. Comprueba columnas conocidas, bloquea escrituras sólo durante la transacción con lock_timeout 5s, rechaza FK adicionales y registros cruzados; elimina movimientos por ID de boletas autorizadas, asignaciones/enlaces/boletas por empresa+proyecto, y proyecto por ID+empresa. Cualquier error SQL revierte todo. Empresa, usuarios, clientes/ganadores compartidos y otros proyectos preservados. Ninguna tabla/constraint/trigger existente se altera; no se reactivan P01 ni cambios GHL.
- **Archivos de unidad completa:** `app/admin/page.tsx`, `components/EliminarProyectoDialog.tsx`, `lib/project-deletion.ts`, `app/api/admin/proyectos/[proyectoId]/route.ts`, `app/api/admin/proyectos/[proyectoId]/backup/route.ts`, `supabase/production/20261003_01_project_deletion.sql`, `docs/ELIMINAR_PROYECTO.md`, tres tests `project-deletion*.test.mjs`, esta memoria.
- **Tests API:** `node --test tests/project-deletion.test.mjs`: 32 pass/0 fail. SDK Supabase real, guard de rol/proyecto actual y sesión/transporte ficticios. Incluye 1.005 boletas sin límite de 1.000, campos extras/JSON/multilínea, aislamiento, aceptación, confirmación, origen, backup opcional, errores SQL/transporte y respuesta ajena.
- **Tests SQL:** PGlite 0.5.8 local con roles/tablas/filas ficticias; `PULSE_TEST_MODULES=... node --test tests/project-deletion-sql.test.mjs`: 12 pass/0 fail (11 escenarios más contenedor). Ejecuta el SQL real y RPC. Verifica instalación sin cambios/repetible, privilegios, borrado exacto, preservación, parámetros, rechazo FK/cross-tenant y rollback de DELETE previos ante trigger que falla al borrar el proyecto. No es una emulación de arrays.
- **Tests UI:** Playwright instalado en runtime + Chromium 153 de pruebas aisladas; `PULSE_CHROMIUM_EXECUTABLE=... node --test tests/project-deletion-ui.test.mjs`: 10 pass/0 fail (9 escenarios más contenedor). Renderiza la página/componente reales, sólo Link/router y API reemplazados con fixtures. Roles, gates, palabra exacta, Cancelar/Escape/reapertura, archivo descargado, backup opcional/pending/error y falla de eliminación. El primer intento no tenía ejecutable Chromium; download del runner devolvió ZIP inválido, resuelto con binario npm de pruebas. El HTML del harness sin charset confundía acentos; corregido a UTF-8. Sin cambios de la aplicación por esos problemas de infraestructura.
- **Calidad:** TypeScript exit 0. Lint acotado exit 0, sin errores; dos avisos preexistentes de effect/img en ficha admin. No se tocan dependencias/lockfile de Pulse. PGlite/Chromium se instalaron fuera del repositorio, sólo para pruebas, con install scripts desactivados. Pruebas opcionales SQL/UI requieren sus herramientas en CI; esa configuración sigue en P02/P09.
- **Límites/residuos:** sin sesión/catálogo/boletas reales ni test PostgREST/RLS/triggers/alias productivos, carga o concurrencia. Locks de escritura son sobre las cinco tablas durante la RPC (lecturas permitidas). No se agregan FK/guards a escritores históricos; inserciones antiguas en vuelo que lleguen después del borrado podrían generar huérfanos si el esquema productivo no tiene FK. Integridad referencial general sigue en P04. La eliminación libera filas para reutilizar espacio; no promete disminución física inmediata ni ejecuta VACUUM FULL.
- **Publicación preparada:** conservar implementación candidata sin ref/deployment y publicar únicamente SQL/guía/memoria en main; la aplicación productiva seguirá con sus mismos blobs hasta la confirmación manual. Registrar SHA candidato y SHA de preparación documental reales sin autorregistro circular.
- **Procedimiento manual:** Supabase de Pulse → SQL Editor → nueva consulta → pegar archivo SQL completo → Run → comprobar `instalada=true`, `servidor_permitido=true`, `anon_permitido=false`, `authenticated_permitido=false`, `dependencias_adicionales=0`. Confirmar esos valores; si falla, compartir sólo error/cantidad antes de activar. La última consulta verifica metadatos, no llama al borrado. Guía detallada en `docs/ELIMINAR_PROYECTO.md`.
- **Datos externos:** ningún proyecto borrado; ninguna variable/workflow/credencial modificada. No Supabase/Preview adicional. CSV-01 sigue pendiente de confirmación de la carga real y no se da por cerrada por esta nueva petición.
- **Rollback:** revertir implementación DEL-01 si se activa y falla; no restaura los datos que un admin haya eliminado. Función instalada puede quedar sin uso mientras no se active UI.
- **Siguiente acción concreta:** publicar preparación SQL/guía/memoria, entregar pasos y esperar confirmación del usuario. Después refrescar main, integrar el mismo código probado con memoria reconciliada, consultar Vercel y solicitar comprobación del botón/backup sin elegir ni borrar un proyecto real por cuenta del usuario.

### Registro 2026-10-03 16:24 America/Bogota / M-018 — Candidato DEL-01 conservado; preparación manual

- **Candidato completo real:** `fdc1cceb9e10ff99199fedc693fe2c34f7b8f75e`, padre `fac967769e9f75a45cd4c98137b89fdda4a7bcd7`, árbol `a8c01bfb5c1baa7f6cfaca1601c1d328e9bcc103`. Árbol remoto igual a las fuentes/candidato local comprobado. Código, tests, SQL y memoria M-016/M-017 en una misma unidad reviewable; ningún ref apunta a ella todavía, no se integra ni dispara un Preview.
- **Estado de aplicación:** Verificado local, no activo en main. 32/32 API, 12/12 PostgreSQL local y 10/10 Chromium, TypeScript/lint descritos en M-017. No cambios de runtime después de esas verificaciones.
- **Publicación inmediata autorizada:** sólo `supabase/production/20261003_01_project_deletion.sql`, `docs/ELIMINAR_PROYECTO.md` y memoria en main, sobre `fac967769e9f75a45cd4c98137b89fdda4a7bcd7`. Su SHA real se registra después de integrar. Mantener todos los blobs de la aplicación productiva; no exponer el botón antes de la confirmación del SQL.
- **Preparación no equivale a migración aplicada:** tener el SQL en Git o un check green no acredita que exista la función en la DB productiva. Esperar que el usuario ejecute y confirme la tabla de verificación.
- **Retomar después de la confirmación:** refrescar main; recuperar los archivos de aplicación/tests del candidato por SHA y reconciliar la memoria vigente. El candidato y el commit de preparación tienen distinto padre/historial: no forzar main ni hacer reset para integrar. Crear una nueva unidad sobre el main vigente con los mismos blobs funcionales verificados, salvo que aparezca un cambio/fallo que requiera pruebas nuevas.
- **Acción manual pendiente:** SQL Editor de la DB existente de Pulse, pegar script completo, Run y confirmar true/true/false/false/0. La llamada DELETE definitiva no forma parte de la instalación. No borrar un proyecto del usuario desde esta sesión.
- **Siguiente acción:** publicar sólo preparación, registrar SHA/deployment y entregar el script con pasos exactos. Esperar la confirmación antes de activar interfaz/endpoints.

### Registro 2026-10-03 16:27 America/Bogota / M-019 — Preparación DEL-01 publicada; espera del usuario

- **Main de preparación real:** `493fadb42154a09826c6e85f66fc075065a6b20d`, padre `fac967769e9f75a45cd4c98137b89fdda4a7bcd7`, árbol `23ed5a083f48cec048160f9c1bfd616ec809d440`.
- **Alcance integrado comprobado:** exactamente SQL de instalación, `docs/ELIMINAR_PROYECTO.md` y esta memoria. Ningún blob de app/components/lib/tests/runtime cambió en main. La nueva función no se ejecuta por guardar un archivo en Git; instalación productiva sin confirmación, no declarada aplicada. Supabase Preview success no acredita aplicación de este script ni datos reales.
- **Deploy de preparación:** Vercel success, “Deployment has completed”, [G9fWEyRSgJB6bDu4r8DNPRjSCHiP](https://vercel.com/soy-sebastian-franco-s-projects/pulse/G9fWEyRSgJB6bDu4r8DNPRjSCHiP), SHA `493fadb42154a09826c6e85f66fc075065a6b20d`. No demuestra alias/recorrido ni que exista la RPC productiva.
- **Código completo conservado para activar:** `fdc1cceb9e10ff99199fedc693fe2c34f7b8f75e`, árbol `a8c01bfb5c1baa7f6cfaca1601c1d328e9bcc103`; sin rama/ref actualizado. 32 API + 12 SQL + 10 UI pass, TypeScript exit 0 y lint acotado registrados en M-017. No se repiten por este checkpoint exclusivamente documental.
- **Datos/operación:** ningún proyecto elegido o borrado por el agente. Formularios GHL y recepción de webhooks actuales conservados; sin cambio de schema/constraints, variables, credenciales, workflows o dependencias de aplicación. SQL incluye sólo definición/permisos de nueva función y comprobaciones de metadata.
- **Proceso manual entregado:** descargar/abrir `supabase/production/20261003_01_project_deletion.sql`; en la DB actual de Pulse, SQL Editor → nueva consulta → pegar completo → Run → confirmar true/true/false/false/0 en la última tabla. No llamar a la función DELETE como prueba. Si falla o hay dependencia adicional, resolver el error/catálogo antes de publicar la UI. No se dispone de acceso directo a esa DB desde esta sesión.
- **Espera obligatoria por instrucción del usuario:** confirmar instalación correcta antes de cualquier activación dependiente. El backup sigue siendo opcional para el uso futuro; no se sustituye por un requisito de descarga ni se compra otro servicio.
- **Próximo paso concreto:** después de la confirmación, refrescar main y rearmar aplicación/tests usando los blobs del candidato fdc1cceb, conservando los documentos/checkpoints vigentes; integrar por main sin force/Preview, registrar SHA funcional real y Vercel. Actualizar la guía a estado activado. Verificar el botón/descarga con el usuario; no borrar un proyecto real por cuenta propia.
- **Checkpoint documental:** esta entrada registra SHAs ya existentes; su propio commit sólo documental se consulta en Git, sin autorregistro circular.

### Registro 2026-10-03 16:54 America/Bogota / M-020 — DEL-01 bloqueado por esquema; diagnóstico sin mutaciones

- **Estado antes → después:** espera de instalación SQL → Bloqueado. UI/endpoints nunca activados en main; no continuar con la activación del candidato fdc1cceb sin corregir SQL y fixtures.
- **Base externa comprobada:** main idéntico a `3cd1f5bb33dd0907b7b073c19360d5d0b47fe24c` mediante compare_commits, memoria blob `15192893cdb4bcf67f41de48ceb6c96ab16239fd`. Árbol base `2930f87a013f075f8874c6ccbc6e6b79e185edaf`. Vercel success del checkpoint [9nE2JCs5YkvyGFFG1epBUF4LNtXV](https://vercel.com/soy-sebastian-franco-s-projects/pulse/9nE2JCs5YkvyGFFG1epBUF4LNtXV).
- **Evidencia del usuario:** `ERROR P0001: DEL-01: falta public.movimientos_boletas.boleta_id; no se instaló la eliminación.` La validación DO falla antes de CREATE OR REPLACE FUNCTION. El intento no define/reemplaza esa función ni alcanza ningún DELETE; el error no distingue tabla ausente de columna ausente.
- **Causa comprobada/límite:** el instalador asumió boleta_id a partir del insert de `app/api/ghl-reserva/route.ts`. No existe baseline versionado de movimientos_boletas. El insert del webhook no acredita que la tabla/columna exista en producción (su error de insert no se comprueba ahí). Los tests anteriores tenían fixtures con boleta_id; no prueban compatibilidad cloud. Error de validación del catálogo reconocido; no atribuirlo al operador ni cambiar el webhook para esta tarea.
- **Unidad concreta:** nuevo SELECT de catálogo `supabase/production/20261003_00_project_deletion_preflight.sql`. Devuelve tipo/objeto/detalle: existencia, columnas/tipos, PK/unique/FK incluidas referencias externas, otras tablas con proyecto_id/boleta_id o nombres relacionados y nombres/funciones de triggers no internos. También comprueba existencia de la función sin invocarla. No consulta filas de compradores, cuerpos/argumentos de triggers ni secretos.
- **Archivos:** nuevo diagnóstico, `tests/project-deletion-preflight.test.mjs`, aviso SUSPENDIDO como comentario en instalador 01, `docs/ELIMINAR_PROYECTO.md` y esta memoria. No cambia app/components/lib/autenticación, dependencias/lockfile, tablas/constraints/triggers, GHL, datos o variables.
- **Pruebas reales locales:** `PULSE_TEST_MODULES=... node --test tests/project-deletion-preflight.test.mjs`: 3/3 pass, 0 fail/skip. PGlite con fixtures; reproduce rechazo del instalador por columna o tabla ausente, comprueba función no instalada y datos conservados, ejecuta diagnóstico en READ ONLY y verifica claves/cascadas/triggers/tablas adicionales sin ejecutarlos ni mostrar registros. Lint del test exit 0. No repetir API/UI/TypeScript por cambios limitados a SQL de lectura, comentario/documentos y test aislado.
- **Publicación prevista:** integrar sólo esta unidad de diagnóstico sobre main vigente, sin Preview ni activar código DEL-01. Registrar SHA de implementación real después de crear commit; runtime de Pulse seguirá igual.
- **Paso manual necesario:** Supabase de Pulse → SQL Editor → New query → pegar diagnóstico 00 completo → Run → copiar o exportar el resultado tipo/objeto/detalle. Esperar respuesta conforme a instrucción del usuario; no repetir instalador 01 ni ejecutar la función de borrado.
- **Siguiente acción concreta:** revisar catálogo recibido, definir cómo filtrar los movimientos existentes o tratar una tabla realmente ausente, revisar dependencias y triggers, ajustar operación atómica y fixtures, pasar pruebas y entregar SQL corregido. La instalación y verificación del script corregido se confirmarán antes de integrar interfaz/endpoints.
- **Datos/productivo:** ningún borrado real ejecutado por el agente. No acceso directo a Supabase. El error del instalador aporta evidencia de incompatibilidad, no evidencia de que todos los datos/funciones de la DB hayan sido inspeccionados.
- **Reversión:** no requerida para datos por esta unidad; el diagnóstico SELECT no modifica registros. Conservar el historial, incluidos M-016–M-019; sus pruebas previas se mantienen como evidencia local con el límite ahora confirmado.

### Registro 2026-10-03 16:59 America/Bogota / M-021 — Diagnóstico DEL-01 integrado; espera del catálogo

- **Commit real de diagnóstico:** `72f7e3cf2fa5b6c5816a21e9e1e1d23b51da7b82`, padre `3cd1f5bb33dd0907b7b073c19360d5d0b47fe24c`, árbol `874437e714c5de82dda78ec2710bec4f351964e2`.
- **Alcance remoto verificado:** compare_commits acredita cinco archivos: consulta preflight 00, comentario de suspensión en instalador 01, test preflight, guía y memoria. Ningún archivo de aplicación/runtime cambia; el botón sigue sin activar. Main se actualizó sin force y sin crear rama/Preview.
- **Build observado:** Vercel pending para el commit de diagnóstico, [ELgpWc9k55RfRVJ6mH1xfd3sZfp7](https://vercel.com/soy-sebastian-franco-s-projects/pulse/ELgpWc9k55RfRVJ6mH1xfd3sZfp7). No afirmar despliegue completado con ese estado. Último build comprobado success sigue siendo el checkpoint 3cd1f5bb.
- **Verificación:** 3/3 tests reales PGlite y lint exit 0, sin skips; git diff --check correcto. Ningún cambio de datos/esquema productivo ejecutado por el agente. El archivo de lectura ya puede usarse desde SQL Editor; no depende del deployment de la aplicación.
- **Manual pendiente y siguiente paso:** usuario ejecuta sólo 00_project_deletion_preflight y comparte la tabla tipo/objeto/detalle. Esperar esa evidencia antes de ajustar el DELETE al catálogo real, entregar instalador corregido y activar UI/endpoints después de confirmación de instalación.
- **Bloqueo preservado:** catálogo productivo no disponible, instalación anterior rechazada. Los resultados locales de fdc1cceb no acreditan compatibilidad de la columna boleta_id. P01/GHL no se reactivan.
- **Checkpoint documental:** registra un commit ya existente; su propio SHA se consulta en Git sin autorregistro circular.

### Registro 2026-10-03 18:21 America/Bogota / M-022 — SQL v2 adaptado al DDL confirmado

- **Entrada nueva del usuario:** definiciones completas de boletas (id UUID, empresa/proyecto text NOT NULL, índices/UNIQUE/CHECK), asignaciones_vendedores (UUID; empresa_id/proyecto_id/boleta_inicial_id NULL permitidos), proyectos (id text) y seller_sales_links (UUID; empresa/proyecto text NOT NULL). Sus FK apuntan a admin_users (UUID). No aportó DDL/existencia de movimientos_boletas ni salida de triggers/FK adicionales.
- **Base externa comprobada:** main idéntico a `3bb960c7af1d7ade3b52fe550c695aabbf180c8b`, memoria blob `c994b4441027b6f9e99134d5cb30ea4ca5ef7ce3`; compare 72f7e3cf → 3bb960c7 sólo cambia memoria. Árbol actual reconstruido por ese cambio único: `8d34ce61eba8ecbeae5c76a177b9a6df664587c0`. Vercel success del checkpoint [Ecira5rX81JvfWmxMU2XJguDNVdX](https://vercel.com/soy-sebastian-franco-s-projects/pulse/Ecira5rX81JvfWmxMU2XJguDNVdX).
- **Corrección del supuesto:** el instalador 01 versión 2 sólo exige las cuatro tablas confirmadas. Consulta catálogo para movimientos_boletas: si ausente, no la consulta/crea y devuelve movimientos=0 al borrar; si presente exige boleta_id uuid/text/varchar y ejecuta DELETE por sus IDs de boletas autorizadas. SQL dinámico constante con parámetros de empresa/proyecto; no resolver regclass/DELETE estáticos de una tabla ausente. Tabla presente incompatible aborta antes de CREATE/REPLACE; no omitir silenciosamente registros existentes.
- **Aislamiento/atomicidad conservados:** parámetros y aceptación exactos, invoker/search_path cerrado, permiso sólo service_role, locks/transacción, identidad/counts en respuesta. Proyecto/boletas/enlaces por empresa+proyecto; conservar usuarios referenciados por FK, empresa y datos compartidos. Historial de asignaciones con NULL se borra únicamente si proyecto único o boleta inicial autorizada prueba su pertenencia. Referencias contradictorias por proyecto/empresa abortan antes de DELETE.
- **Catálogo de efectos adicionales:** comprobar durante instalación y nuevamente en cada borrado FK externos, acciones CASCADE/SET NULL/SET DEFAULT que apunten a las tablas incluidas y triggers propios activos de DELETE. Bloquear ejecución si no están revisados; triggers sólo de UPDATE no bloquean. No modificar/eliminar FK ni triggers para hacer pasar la comprobación. Locks abarcan cuatro tablas más movimientos únicamente si existe.
- **Archivos de unidad:** `supabase/production/20261003_01_project_deletion.sql`, `tests/fixtures/project-deletion-schema.sql`, `tests/project-deletion-schema.test.mjs`, `tests/project-deletion-sql.test.mjs`, `tests/project-deletion-preflight.test.mjs`, `docs/ELIMINAR_PROYECTO.md` y esta memoria. Fixture reproduce columnas/defaults/índices/constraints de las cuatro definiciones recibidas; tablas compartidas de tests y filas son ficticias. El fixture NO es una migración para producción.
- **Validación:** `PULSE_TEST_MODULES=... node --test tests/project-deletion-sql.test.mjs tests/project-deletion-schema.test.mjs tests/project-deletion-preflight.test.mjs`: **31/31 pass, 0 fail/skip**, SQL real en PGlite. Esquema recibido, movimientos ausentes/UUID/text, instalación/reinstalación sin borrar filas, rol service_role, preservación de usuarios y proyectos con números iguales, rollback de todos los hijos si falla DELETE final, confirmación/tenant, relación de movimientos desconocida, cambios de schema posteriores, cascadas/triggers no revisados, asignaciones NULL/contradictorias y diagnóstico read only. Lint de tres tests exit 0; git diff --check correcto.
- **Alcance:** sólo instalador/tests/docs en main; interfaz/endpoints aún esperan confirmación. No se alteran tablas/constraints/índices/triggers productivos, formularios GHL, webhooks, autenticación ni dependencias/lockfile. No repetir API/UI/TS por no cambiar esas fuentes; siguen pruebas de M-017 sobre el candidato.
- **Manual concreto:** en la DB actual de Pulse, SQL Editor → New query → pegar la versión actualizada completa del instalador 01 → Run → compartir última fila. Esperado instalada=true, servidor_permitido=true, anon_permitido=false, authenticated_permitido=false, movimientos=no_existe o por_boleta_id, dependencias_adicionales=0 y triggers_por_revisar=0. No llamar a la función para verificar instalación. Si hay error/conteo pendiente, diagnóstico 00 antes de activar.
- **Estado productivo:** DDL recibido es evidencia del esquema que declara el operador, no un acceso directo al catálogo. Versión 2 preparada/probada local, sin confirmación de instalación en Supabase. Ningún proyecto real borrado. La ausencia de movimientos no se infiere de su omisión en el mensaje.
- **Próximo paso:** publicar esta unidad y registrar su SHA real, entregar instalador actualizado y esperar respuesta manual. Tras confirmación, integrar sólo app/components/lib y tests API/UI del candidato fdc1cceb sobre main vigente. **No sobrescribir SQL/tests SQL/guía/memoria nuevos con los del candidato antiguo.** Mantener contrato RPC; no force, Preview ni elección/borrado de un proyecto real por el agente.

### Registro 2026-10-03 18:25 America/Bogota / M-023 — Instalador v2 publicado; espera de confirmación

- **Implementación real:** `eaaa1582202fefe4a2084c0341867bd424fb8abd`, padre `3bb960c7af1d7ade3b52fe550c695aabbf180c8b`, árbol `56440348c9fd3384d42cd773c205c8678e82a5c2`.
- **Alcance main verificado:** compare_commits acredita exactamente los siete archivos de M-022. Ningún blob de app/components/lib ni dependencia/lockfile cambió; sólo SQL/fixture/tests/docs. Sin force, rama/Preview adicional ni cambio de integración GHL. El candidato de interfaz sigue sin activar.
- **Build observado:** Vercel success, [A6ftjEGFYpTmRYUAFFZwc2dRGvFK](https://vercel.com/soy-sebastian-franco-s-projects/pulse/A6ftjEGFYpTmRYUAFFZwc2dRGvFK), SHA `eaaa1582202fefe4a2084c0341867bd424fb8abd`. El build no instala esta función en la DB ni acredita sus permisos reales.
- **Validación local final:** 31/31 pruebas SQL/diagnóstico reales, cero fail/skip; lint tres suites exit 0 y git diff --check correcto. Esquema aportado con tipos/índices/constraints, historial NULL, aislamiento, ausencia/presencia de movimientos, errores/rollback y privilegios. API/UI/TS del candidato conservados sin cambios; no se repiten en esta unidad SQL.
- **Manual entregado:** abrir la versión actualizada de `supabase/production/20261003_01_project_deletion.sql`, Supabase de Pulse → SQL Editor → New query → pegar archivo completo → Run. Comprobar instalada=true, servidor_permitido=true, anon_permitido=false, authenticated_permitido=false, movimientos=no_existe o por_boleta_id, dependencias_adicionales=0 y triggers_por_revisar=0. Instalar no invoca los DELETE ni altera tablas existentes.
- **Espera vigente:** recibir resultado/confirmación del usuario antes de integrar interfaz/endpoints dependientes. Si existe movimientos con relación desconocida o cualquier dependencia/trigger pendiente, revisar salida del diagnóstico 00/DDL de esa relación y ajustar de forma acotada; no ignorar registros ni modificar tablas/workflows para hacer pasar el instalador.
- **Retomar activación:** refrescar main; incorporar sólo app/components/lib y tests API/UI del candidato `fdc1cceb9e10ff99199fedc693fe2c34f7b8f75e`, preservar instalador y pruebas SQL v2/fixture/guía/memoria vigentes. Registrar evidencia de instalación como declarada por usuario, SHA funcional/deployment y verificación del botón/backup. No seleccionar/borrar un proyecto real por cuenta propia.
- **Checkpoint documental:** registra SHA existente; su propio commit se consulta en Git sin autorregistro circular. CSV-01 sigue pendiente de confirmación de importación, P01/GHL aplazados.

### Registro 2026-10-04 / M-024 — UI y endpoint de Eliminar proyecto activados

- **Tarea:** DEL-01, activación solicitada expresamente por el usuario sobre el flujo de eliminación de proyectos.
- **Base de trabajo:** `7b021a17b0a6fe3393ebb4403c011eb9995f4387` en `main`; SQL v2 existente en `supabase/production/20261003_01_project_deletion.sql` preservado sin cambios.
- **Interfaz:** cada tarjeta de proyecto muestra **Eliminar proyecto** sólo cuando `role` es `super_admin` o `empresa_admin`. Vendedores no reciben el botón.
- **Confirmación:** el popup pide escribir exactamente `ELIMINAR`; **ACEPTAR** permanece deshabilitado para cualquier otro valor. **Cancelar** y Escape cierran el popup antes de enviar la operación.
- **Autorización servidor:** `DELETE /api/admin/proyectos/[proyectoId]` usa `requireProjectManagerAccess`, limita `empresa_admin` a su empresa, valida mismo origen y no toma `empresa_id` del body.
- **Persistencia:** una única RPC `eliminar_proyecto_pulse` recibe empresa/proyecto derivados del guard. La función existente elimina movimientos ligados a boletas si corresponde, asignaciones del proyecto, `seller_sales_links`, boletas y finalmente el proyecto dentro de una transacción. No elimina `admin_users`, vendedores, usuarios, empresas ni tablas.
- **Protección ante RPC ausente:** PGRST202/42883 devuelve 503. No existe fallback de DELETE secuenciales desde Next que pudiera dejar un borrado parcial.
- **Archivos de esta unidad:** `app/admin/page.tsx`, `components/EliminarProyectoDialog.tsx`, `lib/project-deletion.ts`, `app/api/admin/proyectos/[proyectoId]/route.ts`, `docs/ELIMINAR_PROYECTO.md` y esta memoria.
- **Cambio de esquema:** ninguno. No se ejecuta `DROP TABLE`, `TRUNCATE`, `ALTER TABLE` ni se eliminan constraints/índices.
- **Validación previa reutilizada:** el SQL v2 mantiene 31/31 pruebas PostgreSQL locales registradas en M-022/M-023. El candidato anterior de API/UI había sido probado localmente; esta activación simplifica el diálogo al requisito actual y por ello el build de Production del nuevo SHA debe comprobarse antes de declarar despliegue.
- **Limitación externa:** no hay acceso desde el conector GitHub al Supabase productivo; no afirmar que la RPC está instalada hasta tener evidencia de su ejecución/verificación.
- **Commit funcional:** se registra en la entrada documental posterior para evitar circularidad del hash.
- **Siguiente acción concreta:** publicar este árbol en `main`, revisar estado de Vercel del SHA exacto y documentar el resultado. No borrar un proyecto real automáticamente para probar.

### Registro 2026-10-04 / M-025 — DEL-01 integrado en main y build Production correcto

- **Commit funcional real:** `10b0e326202ef8efd312617fa51f7ecac5dbdd0a`, padre `7b021a17b0a6fe3393ebb4403c011eb9995f4387`, árbol `252a7b6839eed783449cf1a1399de5d90747d95c`.
- **Diff verificado:** seis archivos: `app/admin/page.tsx`, nuevo `components/EliminarProyectoDialog.tsx`, nuevo `lib/project-deletion.ts`, nuevo `app/api/admin/proyectos/[proyectoId]/route.ts`, `docs/ELIMINAR_PROYECTO.md` y esta memoria. Ningún archivo SQL, tabla, constraint, índice, trigger, dependencia o workflow GHL cambió.
- **Flujo final UI:** sólo `super_admin` y `empresa_admin` ven **Eliminar proyecto**. El popup pide escribir exactamente `ELIMINAR`; **ACEPTAR** sólo se habilita con coincidencia exacta. **Cancelar** y Escape cierran sin enviar DELETE.
- **Backend:** el DELETE vuelve a validar rol/proyecto/empresa mediante `requireProjectManagerAccess`, valida mismo origen y deriva `empresa_id` en servidor. El body no puede redirigir el borrado a otra empresa/proyecto.
- **Operación DB:** una única llamada a `eliminar_proyecto_pulse`; no hay DELETE secuenciales de fallback. El SQL v2 conserva usuarios/vendedores y elimina sólo filas relacionadas al proyecto en movimientos (si aplica), asignaciones, `seller_sales_links`, boletas y proyecto. No usa `DROP TABLE` ni `TRUNCATE`.
- **Build:** Vercel reportó **success** para `10b0e326202ef8efd312617fa51f7ecac5dbdd0a`: https://vercel.com/soy-sebastian-franco-s-projects/pulse/2S8WRQYZ287wB8VRZfVZ6uyRVXvu
- **Check Supabase:** el check GitHub de Supabase terminó success para el push, pero no se toma como evidencia de que la RPC productiva exista, porque esta unidad no modificó el SQL.
- **Prueba destructiva:** no se ejecutó. Ningún proyecto real fue elegido ni eliminado por el agente.
- **Riesgo residual:** si `eliminar_proyecto_pulse` no está instalada en producción, el endpoint devuelve 503 y no intenta una ruta alternativa. Esto evita un borrado parcial.
- **Siguiente acción concreta:** confirmar la instalación real de la RPC; si falta, ejecutar el instalador v2 ya versionado. Luego probar con un proyecto descartable creado para esa validación.
- **Checkpoint documental:** esta entrada registra el commit funcional ya existente; el commit exclusivamente documental que la publica se consulta en el historial para evitar autorregistro circular.

### Registro 2026-10-13 America/Bogota / M-026 — D00: contrato futuro de reservas documentado

- **Tarea/fase:** D00; documentación previa a la implementación, solicitada expresamente por el usuario. Estado: **documentado; cambios funcionales pendientes**.
- **Base de trabajo:** `main` remoto `5240538df031961d9e5a2b34bb10abaf22e106aa`; la secuencia documental se registra en el historial del repositorio. No se alteran datos ni aplicación.
- **Decisión del usuario que sustituye el contrato anterior para el futuro:** reserva en Supabase sin iframe; un único webhook privado de empresa por reserva de Oficina, **ningún reintento**; vendedores con stock asignado sin webhook. Cada número exige su oportunidad individual y su alerta si no se confirma; las alertas de Oficina manual son solo del usuario que vendió, las de Oficina pública pertenecen al `empresa_admin` designado.
- **Texto UI obligatorio:** título “Oportunidad pendiente de creación”; descripción “La reserva se registró correctamente en la web, pero no se ha creado la oportunidad.”; acción manual en Contactos, una oportunidad por número, volver a PULSE y marcar alerta como creada. Prohibido mencionar nombres de plataformas externas en UI final.
- **Boleta virtual:** popup de éxito con `Ver boleta` y `Copiar boleta virtual` por boleta confirmada; fuente estricta `boletas.comprobante_url`. Incluida como `comprobante_url_1`…`comprobante_url_10` emparejada con consecutivos en el único payload.
- **Análisis de compatibilidad:** actualmente no hay propietario de alerta ni rol `oficina_admin`; las alertas son por grupo y el componente termina en formulario; la confirmación devuelve números pero no links. Esas diferencias están inventariadas en el documento nuevo.
- **Archivos de la unidad D00:** `docs/PLAN_RESERVAS_WEBHOOK_ALERTAS.md`, `docs/PLAN_DESARROLLO_PULSE.md` y `AGENTS.md`. No se tocan TypeScript, SQL, paquetes, migraciones, configuración ni workflows.
- **Pruebas/evidencia:** inspección de código del repo y verificación documental de reglas/archivo; **sin pruebas runtime, sin migración, sin deploy funcional o comprobación productiva de integración**. No se declara un flujo nuevo activo.
- **Riesgos/pasos manuales futuros:** confirmar DDL y roles reales, `empresa_admin` responsable de público, callback individual, hosting de comprobantes multiempresa, manejo de envío incierto y coste/acciones de procesamiento externo.
- **Siguiente acción:** al recibir autorización para implementar, empezar D01 (inventario y preflight) y avanzar secuencialmente con tests y reversión; actualizar esta memoria con SHAs reales, migraciones y verificación Production. **No implementar código por esta instrucción documental.**
- **Checkpoint:** los commits exclusivamente documentales se consultan en Git y no autorregistran recursivamente su SHA.

### Registro 2026-10-13 / M-027 — Implementación preparada para main con activación diferida

- **Alcance solicitado:** incorporar a `main` el código de reservas V2, integración por empresa, alertas individuales, boletas virtuales, permisos y migración SQL, preservando las ventas en curso.
- **Rama:** `feat/reservas-webhook-alertas-20261013`. Código y SQL en el repositorio, pero **migración sin aplicar a Supabase de producción** y automatizaciones externas sin configurar/verificar.
- **Activación segura:** `PULSE_RESERVAS_V2=enabled` habilita el nuevo flujo. **Sin esa variable o con otro valor, mantienen su funcionamiento el formulario incrustado existente, los endpoints de confirmación previos, la creación de proyecto con campo de formulario y el callback histórico.** Se conservan componentes/handlers legacy separados con esta finalidad. No activar el flag sin completar `docs/ACTIVAR_RESERVAS_WEBHOOK_ALERTAS.md`.
- **Implementado en código (no verificado en producción):** RPC propuesta `pulse_confirmar_reserva` para confirmar hasta 10 números; un evento único por reserva de Oficina; no hay reintentos salientes; callback por número autenticado; alertas por usuario y boleta; flujo vendedor asignado sin webhook; nuevo rol `oficina_admin`; UI de comprobantes con `comprobante_url` y configuración cifrada por empresa; borrado de registros vinculados en transacción.
- **Pruebas automatizadas:** GitHub Actions `validar-reservas.yml` verifica TypeScript, pruebas de contrato y PostgreSQL con datos ficticios. Registrar el resultado y SHA final antes de integrar. Esas pruebas NO equivalen a verificar Vercel/CRM/Supabase reales.
- **Pendientes críticos de activación:** revisar DDL/constraints reales de `admin_users` y boletas con preflight SQL, adaptar rol `oficina_admin` en DB, ejecutar migración SQL validada, verificar RPC previa de eliminación, configurar secretos privados de Vercel, URL del webhook de cada empresa, administrador responsable público y confirmación externa por cada número. No lanzar webhook real para probar sin preparación del receptor.
- **Producción:** mezclar código a main no significa habilitar nuevas reservas. No afirmar activación de V2 mientras el flag esté apagado; la rama desplegada debe continuar con formulario anterior. Verificar el build de Production del commit exacto después del merge.
- **Reversión:** deshabilitar el flag y restaurar flujo anterior si hay incidencia; nunca reenviar automáticamente eventos ya intentados. Conservar información de reserva en BD.
- **Siguiente acción:** tras integración, registrar SHA real de merge/build; completar preflight y activación en una unidad diferente, verificando operaciones de reservas con datos ficticios antes de usuarios reales.

### Registro 2026-10-14 America/Bogota / M-028 — Integración de reservas preparada para pruebas; documentación sincronizada

- **Estado antes → después:** V2 fusionada en `main` → documentación operativa de preparación y pruebas actualizada. **El cambio de esta unidad es documental y de CI**; no ejecuta migraciones, no crea reservas ni activa V2.
- **Commits de integración ya existentes:** PR #37 fusionado con `ef1a575f3034f0dce8747f40298ece4cb3a78750`; PR #38 fusionado con `74ef22b66207ef9386a127c38ad5891e707bb98b` (base de esta unidad). GitHub Actions TypeScript y PostgreSQL en la rama PR #38 completaron `success`. Estado Vercel para `74ef22b66207ef9386a127c38ad5891e707bb98b`: `success` (enlace https://vercel.com/soy-sebastian-franco-s-projects/pulse/A3yPU1hZvjmqTgozHhRYA6yWMBE2); **no** equivale a confirmar función activa/dominio Production.
- **Configuración del usuario en Supabase:** informó esquema de `empresas` ampliado con `modulos_activos text[]` y `tipo_empresa text` con restricciones para `PETS, AURA, VISION, DRIVE, NEURO, PULSE, LENS`. Conserva `apps_script_url` y las columnas de integración cifrada. Informó ejecución de `20261013_01_reservas_webhook_alertas.sql` y seis comprobaciones de tablas/funciones/columna `true`. **No comprobado independientemente contra BD externa; no aseverar migración conductualmente validada.**
- **Variables externas y CRM:** el usuario indicó que guardó `PULSE_WEBHOOK_ENCRYPTION_KEY` y `PULSE_CALLBACK_SECRET` en Vercel y terminó la configuración/mapeo del Inbound Webhook y las acciones de HighLevel (contacto y oportunidad). No se inspeccionaron los secretos ni los workflows desde una API; faltan pruebas del callback por boleta.
- **Diseño por empresa:** PR #38 reutiliza `public.empresas.webhook_reservas_url_cifrada` y `responsable_reservas_publicas_user_id` sin crear `pulse_empresa_integraciones`. No añadir lógica de módulos todavía; es configuración futura.
- **Archivos:** `AGENTS.md`, `docs/PLAN_DESARROLLO_PULSE.md`, `docs/ACTIVAR_RESERVAS_WEBHOOK_ALERTAS.md`, `docs/PLAN_RESERVAS_WEBHOOK_ALERTAS.md`, `.github/workflows/validar-reservas.yml`.
- **Pruebas automáticas de esta unidad:** ejecutar CI TypeScript/contratos/PostgreSQL en el PR y en `main`; estos checks no envían webhooks ni validan servicios externos. Registrar sus resultados por SHA.
- **Flag y límites:** mantener `PULSE_RESERVAS_V2` sin `enabled` hasta una ventana de validación explícitamente autorizada. Este flag afecta todas las empresas del despliegue; no existe activación segmentada por empresa en este cambio.
- **Riesgos:** falta comprobar correlación entre un contacto y N oportunidades únicas en GHL, confirmación Bearer por cada `numero`, alerta de fallos parciales, permisos y la no emisión de vendedores; no insertar clientes reales ni publicar secretos para comprobarlo.
- **Rollback:** retirar el flag y desplegar la versión compatible si la prueba falla; no borrar tablas ni reservas ni reintentar webhooks emitidos.
- **Siguiente acción concreta:** confirmar configuración GHL por boleta, dominio Production y pruebas con proyecto descartable siguiendo el runbook. Registrar los resultados antes de anunciar sistema nuevo activo.

### Registro 2026-10-14 America/Bogota / M-029 — Ver y copiar boleta en Base de datos

- **Solicitud:** al abrir **Base de datos** de un proyecto, cada boleta debe mostrar **Ver boleta**, **Copiar boleta** y luego **Actualizar** en la columna Acciones.
- **Base al iniciar:** `main` SHA `59dc16c41798285a9dd4962b4749b1ba1e1c4de0` tras integración de documentación/CI (PR #39). La pantalla consultaba boletas sin `comprobante_url`; el dato ya está en Supabase y era utilizado por el flujo V2.
- **Cambio concreto:** agregar `comprobante_url` al SELECT autorizado de `GET /api/admin/proyectos/[proyectoId]/boletas`; incorporarlo como campo **solo lectura** en el tipo `Boleta` (no en campos editables/PATCH); ofrecer un enlace `target=_blank` con `noopener noreferrer`, copiar exactamente el dato real mediante Clipboard API y conservar **Actualizar** como tercera acción. Solo permitir URL HTTP/HTTPS; si no existe, deshabilitar las dos acciones. Aplicar a todos los registros a los que el usuario autenticado ya tiene acceso, sin elevar privilegios ni agregar APIs públicas.
- **Archivos:** `app/api/admin/proyectos/[proyectoId]/boletas/route.ts`, `app/admin/proyectos/[proyectoId]/base-datos/page.tsx`, `tests/reservas-contract.test.mjs`, este plan.
- **Sin SQL ni variables:** no hay migraciones, cambios en Supabase, GHL, Vercel env, URLs privadas o secretos. No activar ni desactivar `PULSE_RESERVAS_V2`; estas acciones funcionan independientemente de V2.
- **Validación:** PR debe ejecutar `npx tsc --noEmit`, tests de contrato y smoke PostgreSQL en GitHub Actions; pendiente de resultados y revisión del merge. La prueba manual en Production requiere abrir Base de datos, comprobar nueva pestaña, copiado correcto para una boleta existente y botones desactivados si falta URL.
- **Rollback:** revertir el commit UI/API; ninguna modificación de datos.
- **Siguiente acción:** aprobar pruebas automáticas, fusionar a `main`, verificar Vercel Production por SHA y probar manualmente una boleta de prueba.

### Checkpoint 2026-10-14 / M-029 — PR #40 integrado y validado en main

- **PR fusionado:** [#40 — Base de datos: Ver boleta y Copiar boleta antes de Actualizar](https://github.com/SFrancoH/pulse/pull/40).
- **Commit funcional verificado en main:** `3c60afa8e1fae9eb3ff881ff7a6b98560ad2cd47`.
- **Validaciones del PR y nuevo main:** jobs `typescript` y `postgres` finalizados en `success` para el commit de implementación `a3e2e534e568c11d178f5ed94ecd563ec1dae21e` y en `main` para el SHA fusionado.
- **Despliegue Vercel:** estado GitHub de Vercel `success` para `3c60afa8e1fae9eb3ff881ff7a6b98560ad2cd47`; [despliegue correspondiente](https://vercel.com/soy-sebastian-franco-s-projects/pulse/HrkaGdqPgBGdYkQBF2E2xuhwh3mt). No se ha probado manualmente la UI en el dominio efectivo de Production.
- **Sin cambios a V2 / secretos / BD:** único cambio de servidor es incluir `comprobante_url` en lectura autorizada; sin PATCH sobre esa columna y sin nuevas migraciones.
- **Pendiente:** comprobar en Production (Base de datos → boleta con URL) que **Ver boleta** abre el comprobante correcto, **Copiar boleta** copia la URL y **Actualizar** sigue funcionando; repetir con una boleta sin URL.
- **Rollback:** revertir PR #40 si se detecta regresión, sin operaciones de datos. Checkpoint puramente documental, sin autorregistro de su propio SHA.

### Registro 2026-10-14 America/Bogota / M-030 — Compatibilidad del callback de GHL con customData

- **Solicitud e incidente:** GHL confirma HTTP 401 resuelto tras añadir `Authorization: Bearer`, pero al enviar `POST /api/integraciones/oportunidades/confirmar` devuelve `400 Datos inválidos`, incluso con valores de prueba fijos. La solicitud real no ha sido capturada; **hipótesis fundada**: la acción Webhook estándar coloca pares personalizados en el objeto anidado `customData`, mientras el receptor exigía campos planos. Se consultó documentación pública de HighLevel sobre `customData`; no se certifica el formato exacto de esta ejecución.
- **Base:** `main` `9f15651223eeff9919bee2e79a93b180792356d6`, sin modificar secretos, flag o esquemas.
- **Cambio:** receptor mantiene validación previa `Authorization: Bearer`, acepta campos de `customData`, `custom_data` o JSON raíz; también `consecutivo_1` como alias de `numero`, y `Creada`/`Fallida` normalizados. Valida número exactamente de cuatro dígitos, estados permitidos, IDs obligatorios, y aplica el mismo filtro de empresa/proyecto/grupo/número/canal. `400` informa solo los nombres `campos_invalidos`, sin volcar datos personales ni secreto.
- **Archivos:** `app/api/integraciones/oportunidades/confirmar/route.ts`, `tests/reservas-contract.test.mjs`, `docs/PLAN_DESARROLLO_PULSE.md`.
- **Regresión y seguridad:** no cambia el endpoint, la autenticación, las tablas, el callback por cada boleta, los canales permitidos o `PULSE_RESERVAS_V2`. No genera ni reenvía eventos; no hay cambios SQL ni configuración externa.
- **Pruebas previstas:** GitHub Actions `npx tsc --noEmit`, contratos `node --test tests/reservas-contract.test.mjs` y PostgreSQL; deben pasar antes de fusionar. **Prueba real pendiente:** ejecutar una confirmación con GHL en reserva ficticia y verificar `200`, o `404` con identificadores ficticios correctamente parseados; si vuelve `400`, revisar `campos_invalidos`.
- **Rollback:** revertir el PR asociado, sin revertir datos.
- **Siguiente acción:** fusionar con CI verde, comprobar Vercel Production por SHA, solicitar prueba controlada real y registrar resultado. No publicar ni solicitar secretos ni datos reales.

### Checkpoint 2026-10-14 America/Bogota / M-030 — Callback de GHL compatible, PR #41 integrado

- **PR:** [#41](https://github.com/SFrancoH/pulse/pull/41) fusionado. Commit de implementación: `0b1c13fc6c27d5a61ad5b6ad9acda9c9e306e5b0`; SHA de merge en `main`: `60065875d77def0130a802cb7e68606b0ca93efa`.
- **Pruebas:** workflow GitHub Actions del PR y del SHA de merge: jobs `typescript` y `postgres` en estado `success`. Los tests de contrato son de inspección estática; no prueban una ejecución real de la acción GHL.
- **Despliegue:** estado Vercel `success` del SHA `60065875d77def0130a802cb7e68606b0ca93efa`, [deployment](https://vercel.com/soy-sebastian-franco-s-projects/pulse/AZ2q12KzqUWwzk4GXDBeocsN2YBv). No hay verificación E2E del dominio y del flujo GHL desde estos checks.
- **Cambio y seguridad:** mantiene la URL `/api/integraciones/oportunidades/confirmar`, autenticación Bearer y filtros de identidad de boleta; admite `customData`, `custom_data`, JSON plano, alias `consecutivo_1` y estado en diferentes capitalizaciones; error 400 devuelve `campos_invalidos`, exclusivamente nombres de parámetros. Sin SQL ni variables.
- **Pendiente:** realizar callback controlado desde GHL con boleta ficticia; si retorna 400 revisar nombres en `campos_invalidos`; si retorna 404 revisar correlación con `boletas` y existencia de reserva; si 200 comprobar `oportunidad_creada=true` y alerta correspondiente.
- **Rollback:** revertir PR #41 sin alterar datos. Este checkpoint es exclusivamente documental y no autorregistra su propio commit.

### Registro 2026-10-14 America/Bogota / M-031 — Regla estricta de no regresión para recepción GHL

- **Solicitud:** convertir en **regla obligatoria permanente** la capacidad de los webhooks entrantes de GHL de recibir simultáneamente JSON plano y Custom Data, después de una regresión histórica que provocó respuestas `400 Datos inválidos`.
- **Base:** `main` `37ce2f603a13fdbe72a819c6b7201359769304b3`; PR #41 ya había incorporado lectura de `customData`/`custom_data`, pero las pruebas eran principalmente estáticas.
- **Alcance:** `AGENTS.md` establece la norma inmutable; `docs/ACTIVAR_RESERVAS_WEBHOOK_ALERTAS.md` documenta el contrato operativo; la extracción del payload se centraliza en `lib/ghl-callback-payload.ts` y el receptor `app/api/integraciones/oportunidades/confirmar/route.ts` la utiliza sin cambiar su URL ni su autorización. `tests/reservas-contract.test.mjs` ejecuta casos reales de parsing de JSON plano, `customData`, `custom_data`, `custom_fields`, campos mixtos, aliases, mayúsculas, campos ausentes y valores inválidos.
- **Invariante de seguridad:** lectura flexible ≠ validación permisiva: preservar Bearer, cuatro dígitos, estados válidos, coincidencia de empresa/proyecto/grupo/número/canal, y diagnóstico sin datos sensibles. No cambiar SQL, secretos, flag V2 ni enviar eventos.
- **Pruebas / publicación:** GitHub Actions debe pasar TypeScript, contrato ejecutable y PostgreSQL. Pendiente anotar PR/SHAs y status Vercel con evidencia real tras integrar. Las pruebas locales no confirman las peticiones GHL reales; seguir pendiente E2E controlado.
- **Siguiente acción:** completar CI → fusionar a `main` → confirmar despliegue Production → prueba de callback con oportunidad real de prueba y `oportunidad_creada=true`.

### Checkpoint 2026-10-14 America/Bogota / M-031 — Regla GHL validada e integrada

- **PR #42:** https://github.com/SFrancoH/pulse/pull/42 fusionado en `main`, SHA funcional `b269473a32fd456ad1e32d833be57f760f4d128d`. Commits en rama: `8767869e6db61fc1dc6aea8e9c4f80f899544a36` y `19b81c56c8998e14f641d36ae6727696d480a975`.
- **Pruebas:** GitHub Actions `typescript` y `postgres` en estado `success` tanto para rama final como para el merge en `main` (run de main `38682915051`). El test de contrato ejecuta realmente casos de parsing GHL con TypeScript transpile en entorno de prueba y verifica restricciones básicas de la ruta; la existencia de una prueba no prueba por sí sola entregas reales desde GHL.
- **Despliegue:** estado Vercel `success` para el merge `b269473a32fd456ad1e32d833be57f760f4d128d`, [despliegue](https://vercel.com/soy-sebastian-franco-s-projects/pulse/AQrEvJsBrYedzbaFLH8gsUSLzR41). No se ha ejecutado confirmación GHL→PULSE→Supabase con datos de prueba en esta unidad.
- **Contrato permanente:** `AGENTS.md` y runbook obligan a conservar JSON raíz + `customData` + `custom_data` + formatos mixtos, y tests de ejecución antes de modificar el receptor. URL, Bearer, verificaciones de identidad y esquema no cambian.
- **Siguiente acción:** probar callback de una boleta de prueba desde GHL y comprobar `HTTP 200`, `oportunidad_creada=true` y alerta cerrada, sin reintentar la creación de una oportunidad ya existente.
- **Checkpoint solo documental:** no autorregistra su SHA ni altera código/secretos.

### Registro 2026-10-15 America/Bogota / M-032 — Configuración de N anticipados y ganadores por empresa

- **Pedido:** el bloque visual de cuentas regresivas debe mostrarse en **todas** las páginas de ventas (pública Oficina, vendedor y administración), inmediatamente debajo del flyer y antes de los números; un solo premio mayor obligatorio y N anticipados, definidos al crear el proyecto y editables posteriormente. El administrador requiere botón para agregar ganadores con fecha, número ganador, flyer y enlace de video; visibilidad por empresa.
- **Diagnóstico de origen:** `components/ProyectoSalesHero.tsx` solo mostraba contadores para un proyecto específico de octubre, con fechas literales. `lib/previous-winners.ts` ya leía `public.ganadores` por `empresa_id`, pero no existía interfaz de administración ni conocemos el DDL completo de esa tabla histórica.
- **Solución:** calendario por proyecto en `public.proyectos.sorteos_config jsonb` (premio mayor + anticipados), con validación de fecha y hora America/Bogota (UTC−05:00), orden y unicidad; formulario compartido en la creación del panel y en `/admin/crear-proyecto`, configuración posterior restringida a administrador. El héroe reutiliza los mismos contadores en todos los canales y muestra un bloque sin fecha definida para proyectos previos sin configuración; la campaña histórica conserva su promo mediante respaldo de compatibilidad.
- **Ganadores (corregido con DDL real 2026-10-15):** utilizar solo `public.ganadores` existente (UUID, empresa_id, proyecto_id nullable, numero, fecha, poster_url nullable, video_url, activo, orden). No crear `pulse_ganadores_publicos`; la administración de ganadores nuevos e históricos utiliza la misma tabla, filtrada por empresa autorizada.
- **Migración obligatoria y orden de publicación:** `supabase/production/20261015_01_sorteos_y_ganadores_publicos.sql` (nombre histórico, archivo corregido) **solo añade `proyectos.sorteos_config jsonb`**, e inicializa condicionalmente las fechas históricas de octubre. Los resultados previos `false` eran de la columna inexistente y de la tabla duplicada (descartada). El DDL de `ganadores` fue facilitado por el usuario. Verificar nueva consulta `calendario_disponible=true` y `ganadores_existentes=true` antes del merge; no se puede certificar la base de producción desde GitHub.
- **Archivos:** `lib/project-draws.ts`, `components/SorteosFields.tsx`, `components/ProyectoSalesHero.tsx`, páginas pública/administración/vendedores, creación de proyecto UI/API, nueva edición de calendario, gestión de ganadores por empresa UI/API, `lib/previous-winners.ts`, migración, tests de contratos y SQL, runbook y este plan.
- **Pruebas:** validar en rama TypeScript, contratos ejecutables de fechas, migración y smoke PostgreSQL con datos ficticios; no confundir con prueba real. Falta probar en producción crear proyecto descartable con 1 mayor y 3 anticipados, editar fechas, vistas de los tres canales, ganador empresa A no visible en empresa B, y ganadores históricos intactos.
- **Sin cambios:** reservas, GHL/callbacks, secretos, flag `PULSE_RESERVAS_V2`, envío de eventos y selección de boletas no se modifican.
- **Rollback:** revertir código; conservar `sorteos_config` y todos los datos de `ganadores` sin borrarlos.
- **Siguiente acción:** completar revisión/CI, entregar SQL al usuario, esperar confirmación explícita de instalación, fusionar en `main`, comprobar Vercel Production y realizar la prueba operativa.

### Corrección de alcance M-032 — DDL real aportado 2026-10-15

- El usuario confirmó esquemas concretos de `public.proyectos` y `public.ganadores`. Ambas tablas ya existen; `public.ganadores` tiene todos los campos necesarios y `poster_url` nullable para registros históricos.
- **Decisión:** no añadir tabla de ganadores. Actualizar PR #43 para reutilizar `ganadores` en consulta pública, GET/POST/PATCH/DELETE autorizados por empresa y pantalla de administración. Los nuevos ganadores se crean con `proyecto_id=NULL`; los existentes permanecen intactos hasta que el administrador los edite o elimine explícitamente.
- **Migración mínima:** `ALTER TABLE public.proyectos ADD COLUMN IF NOT EXISTS sorteos_config jsonb NULL` con inicialización condicional del sorteo histórico. No cambiar RLS, claves, índices ni datos de `ganadores`. No volver a emitir `CREATE TABLE` para tablas existentes.
- **Pruebas ajustadas:** fixture de `ganadores` según DDL confirmado, smoke de escritura/lectura con filtro por empresa y prueba de tres anticipados; verificar que el código no referencia `pulse_ganadores_publicos`.
- **Estado:** correcciones en la rama del PR #43, CI pendiente de verificar tras el cambio. La migración **no** está confirmada en Production; mantener PR sin fusionar y no anunciar UI disponible hasta que el usuario ejecute el SQL y entregue ambos resultados `true`.
- **Siguiente acción:** confirmar CI del PR, compartir SQL mínimo con el usuario, esperar prueba de migración, entonces evaluar merge a `main` y despliegue Production.

### Checkpoint 2026-10-15 America/Bogota / M-032 — Ajuste a tablas reales y CI aprobado, instalación pendiente

- **PR abierto:** [#43](https://github.com/SFrancoH/pulse/pull/43), rama `feat/project-draw-schedules-and-company-winners-20261015`, SHA de implementación `c5e8022b600d92144da83dd1f4c88b2495f4fdd0` antes de este checkpoint documental. No fusionado con `main`.
- **DDL real:** usuario aporta `public.ganadores` existente (incluye `proyecto_id nullable`, `orden` y `poster_url nullable`) y `public.proyectos` existente sin `sorteos_config`. El SQL se redujo a la columna JSONB y una actualización condicional de una campaña histórica, sin crear tablas ni modificar `ganadores`.
- **Pruebas automatizadas de la rama:** GitHub Actions `38700946705`, commit `c5e8022b600d92144da83dd1f4c88b2495f4fdd0`: `typescript=success`, `postgres=success`. PostgreSQL ejecutó fixture de `ganadores` con esquema aportado y la migración sobre base ficticia. Esto no demuestra la instalación real en Supabase.
- **Despliegue:** pendiente; no se publicará ni se cambiará `PULSE_RESERVAS_V2` hasta recibir confirmación del usuario de `calendario_disponible=true` y `ganadores_existentes=true`.
- **Siguiente acción:** usuario ejecuta SQL actualizado del PR #43 en Supabase Production, comparte resultados bool sin datos sensibles; entonces validar merge, Vercel Production y pruebas visuales de 1 premio mayor + 3 anticipados y sección ganadores en empresas separadas.

### Checkpoint 2026-10-15 America/Bogota / M-032 — PR #43 fusionado en main y desplegado

- **Solicitud:** usuario autorizó expresamente «ok subir al main». PR [#43](https://github.com/SFrancoH/pulse/pull/43) fusionado en `main`, SHA de merge `b2f9b3cc76405410dce8c8964abe71b468f80846` (implementación rama `8c9d56d63448424564a0e91c8b14e3c10d357705`).
- **GitHub CI:** workflow main `38701773814`, jobs `typescript=success` y `postgres=success`. Contratos / smoke usan datos ficticios y no sustituyen verificación real.
- **Vercel Production:** estado de despliegue asociado al SHA de merge `success`, [deployment](https://vercel.com/soy-sebastian-franco-s-projects/pulse/71UriCivNL7UY2ubsy92jBrsRFnR). No se ha comprobado manualmente la UI pública ni el flujo de creación real en Production.
- **Importante — migración no verificada:** la conversación contiene DDL actual de `proyectos` y `ganadores`, pero **no** confirmación de que se haya ejecutado `ALTER TABLE public.proyectos ADD COLUMN IF NOT EXISTS sorteos_config JSONB` ni que `calendario_disponible=true`. El merge ocurrió por instrucción explícita del usuario. La creación de proyectos nuevos exige esa columna: si falta, la API de creación fallará. Prioridad inmediata comprobar/instalar la migración para asegurar el servicio.
- **Tablas:** `public.ganadores` existente es la fuente única; no crear `pulse_ganadores_publicos` ni modificar esquemas históricos. Calendario en `proyectos.sorteos_config jsonb`.
- **Siguiente acción:** pedir resultado de consulta de Supabase `calendario_disponible`, `ganadores_existentes`, ambos esperados true; luego verificar visualmente el contador con 1 mayor y 3 anticipados y gestión de ganadores por empresa. Si falla creación antes de migrar, ejecutar SQL mínimo; no repetir `CREATE TABLE`.
- **Checkpoint documental:** este commit no autorregistra su propio hash ni significa prueba E2E.

### Registro 2026-10-15 America/Bogota / M-033 — URL única de actualización de pagos/boletas desde GHL

- **Pedido del usuario:** dejar de configurar `/api/proyectos/{proyectoId}/actualizar-boleta` en cada workflow; utilizar una sola URL en todos los proyectos y recibir `empresa_id`, `proyecto_id`, `numero` vía CUSTOM DATA de GHL. La ruta dinámica antigua ya es un solo manejador Next.js y no se crea por proyecto; el nuevo contrato centraliza la configuración.
- **Base:** `main` SHA `af379d545d8630d1380527dd58ac17c788a207ad` antes del cambio. El webhook antiguo permite cambios no autenticados y solo filtra por proyecto/número; además hace `valor_pagado` como reemplazo y Google Sheets se sincroniza solo por número.
- **Cambio de alcance aislado:** nuevo `POST /api/integraciones/boletas/actualizar`, autenticado con `Authorization: Bearer PULSE_CALLBACK_SECRET` ya existente. Parser puro en `lib/ghl-boleta-update-payload.ts` compatible con JSON plano/customData/custom_data/custom_fields/keys prefijadas y campos mixtos; valida empresa/proyecto/número, estado reconocido, importe COP seguro (incluye `30.000`, `30,000`, `30000.00`) y no transforma montos inválidos a cero. Actualiza exclusivamente boleta con coincidencia de tres campos; `valor_pagado` se interpreta como **total acumulado**, no pago individual. `400` lista nombres de campos inválidos, `404` diferencia boleta inexistente del `404` HTML de ruta y `401` diferencia autenticación.
- **Respuesta de crear proyecto:** `webhook_url` y `actualizar_boleta_url` pasan a ser la URL fija sin id. `reservar_boleta_url` no se cambia. El callback de creación de oportunidades `/api/integraciones/oportunidades/confirmar` tampoco cambia.
- **Sincronización Google Sheets:** se evita invocar el script legado desde la ruta nueva, porque solo identifica `numero` y puede afectar proyectos distintos. Queda pendiente una integración externa separada por empresa/proyecto antes de utilizar este endpoint para liberación de boletas.
- **Transición / seguridad:** ruta heredada permanece temporalmente para no romper otros workflows activos; sigue no autenticada y es **riesgo residual prioritario**. Tras migrar todas las acciones GHL a la URL fija y probar una boleta real, retirar o bloquear el endpoint viejo; registrar fecha de corte y verificar que deja de aceptar POST. No registrar secretos ni payloads completos.
- **Pruebas:** tests ejecutables de parsing, montos, bearer y contrato de ruta; CI TypeScript y PostgreSQL antes de fusionar. Sin migración SQL, sin secretos nuevos, sin activar ni cambiar Reservas V2. No se declara integración real probada hasta observar GHL→PULSE→Supabase.
- **Rollback:** revertir ruta nueva y cambio de URL generado, sin revertir datos; no retirar legado durante la primera fase.
- **Siguiente acción:** publicar vía PR y CI, configurar en GHL URL fija con headers y CUSTOM DATA, probar con boleta ficticia, corroborar en Supabase por empresa/proyecto/número y después programar desactivación del legado.

### Checkpoint 2026-10-15 America/Bogota / M-033 — Webhook fijo publicado, pruebas automáticas correctas

- **PR #44 integrado:** https://github.com/SFrancoH/pulse/pull/44, commit final de implementación/documentación `cee5c7931ce57ac91ad9e9b879ea8868618fd9c6`, merge en `main` `b1224ed9e062c362ce045db575b3829a4e831252`.
- **GitHub Actions en main:** run `38710990984` terminado `typescript=success`, `postgres=success`. El nuevo test ejecuta la ruta POST real aislada con mock Supabase; comprueba 401, 400, rechazo de empresa ajena (404), confirmación 200 y actualización de valor total sin sumar.
- **Vercel Production:** estado del despliegue del SHA `b1224ed9e062c362ce045db575b3829a4e831252` = `success`. https://vercel.com/soy-sebastian-franco-s-projects/pulse/4wtyQoVv5BHVpTc7RpqGCwk6aTDC
- **Ruta operativa objetivo:** `POST /api/integraciones/boletas/actualizar`; recibe JSON plano o Custom Data con `empresa_id`, `proyecto_id`, `numero`, `estado`, `valor_pagado` total acumulado; usa secreto existente `PULSE_CALLBACK_SECRET`. `GET` no sirve como prueba de webhook.
- **Compatibilidad y seguridad:** `/api/proyectos/[proyectoId]/actualizar-boleta` permanece activo sin autenticación **temporalmente** para no interrumpir integraciones anteriores. Se añadió interruptor `PULSE_LEGACY_BOLETA_UPDATE_DISABLED=true`; activar en Vercel Production y redeploy **solo después** de actualizar todos los workflows GHL, entonces el legado responderá HTTP 410. El riesgo actual del legado permanece hasta corte.
- **Limitación explícita de disponibilidad:** nuevo endpoint no llama el sincronizador heredado a Google Sheets (identifica solo número); requiere proyecto en una futura integración segura para evitar cruces. No impacta al cambio de saldo en Supabase.
- **Pendientes:** E2E real GHL→PULSE→Supabase para 1 boleta ficticia de nuevo proyecto, verificar `valor_pagado` y `updated_at`, identificar los demás workflows heredados, desactivarlos y activar interruptor. La publicación de Vercel no demuestra prueba de GHL.
- **Checkpoint documental:** no autorregistrar el SHA de este commit; no cambia código, SQL, secretos ni flag V2.

### Registro 2026-10-17 America/Bogota / M-034 — Dos acciones GHL con URL fija por empresa/proyecto

- **Pedido del usuario:** convertir únicamente la consulta de 150 números aleatorios `/api/proyectos/{proyectoId}/numeros-aleatorios?cantidad=150` y la liberación mediante `/api/proyectos/{proyectoId}/actualizar-boleta` a URLs fijas, con IDs de empresa/proyecto en CUSTOM DATA, y publicar a `main`.
- **Base revisada:** SHA `2211a97187e4d39a1093b99dbde22015a863e898`. El webhook fijo de pago `POST /api/integraciones/boletas/actualizar` ya existe (PR #44); no crear una tercera ruta nueva para liberar, sino ampliar la ruta con `estado=Disponible`. La consulta antigua GET conserva su formato y filtros de disponibilidad de Oficina.
- **Funcional:** `POST /api/integraciones/boletas/numeros-aleatorios` recibe `empresa_id`, `proyecto_id`, `cantidad` opcional (150, máx. 150), `formato` opcional, Bearer ya existente; consulta proyectos con identidad de empresa y boletas con filtros de disponibilidad y vendedor; devuelve exactamente los campos y agrupación en 3 grupos de la API antigua. `estado=Disponible` en el `POST /api/integraciones/boletas/actualizar` existente permite liberar con `empresa_id`, `proyecto_id`, `numero` sin monto, pero prohíbe abonadas/pagadas, con valor abonado y vendedores asignados; elimina solo datos de ocupación e invalida `reserva_grupo`, conserva comprobante. Filtros de concurrencia en escritura; `409` para bloqueos.
- **Fuera de alcance / preservado:** las rutas con proyecto en URL continúan sin alteración; reservas, confirmación de oportunidades, GHL Custom Values/secreto, Google Sheets antiguo, controles V2 y SQL intactos. La ruta fija de liberación no llama sincronizador externo no segmentado por proyecto. El legado de actualización sigue sin autenticación hasta confirmar transición.
- **Archivos previstos:** `app/api/integraciones/boletas/numeros-aleatorios/route.ts`, `app/api/integraciones/boletas/actualizar/route.ts`, `lib/ghl-boleta-update-payload.ts`, `tests/reservas-contract.test.mjs`, `AGENTS.md`, `docs/WEBHOOK_UNICO_ACTUALIZAR_BOLETAS_GHL.md`, este plan.
- **Validación:** ejecutar tests ejecutables con mocks y CI TypeScript/PostgreSQL en rama y `main`. No afirmar E2E GHL→Vercel→Supabase sin prueba real; no enviar mutaciones a datos productivos para probar. No hay SQL ni secretos nuevos.
- **Riesgo/rollback:** mantiene la ruta antigua para migración controlada, riesgo de autenticación del legado pendiente; revertir solo código nuevo y documentación si es necesario, sin alterar datos.
- **Siguiente acción:** integrar en `main` tras CI, observar despliegue Production real, configurar GHL (mismos Headers, solo URLs y CUSTOM DATA), confirmar E2E con boleta de prueba y consulta de 150 sin actividad de escritura.

### Checkpoint 2026-10-17 America/Bogota / M-034 — Webhooks fijos integrados y desplegados

- **PR #45:** https://github.com/SFrancoH/pulse/pull/45, aprobado y fusionado, implementación y documentación final SHA `416efbb01eb4cd92a2f5e04e6fa63655dbc5fb1d`. Merge en `main` SHA `ee370cc177333d1a99046b2ec362bcef4bfbe58c`.
- **GitHub Actions:** run del PR `39057061531`, jobs `typescript=success`, `postgres=success`; run de main `39057145837`, ambos jobs `success`. Los tests ejecutan el parser real y ambos POST con mocks para permisos, aislamiento de empresa/proyecto, 150 números en tres grupos, liberación y rechazo de pagadas/abonadas/asignadas a vendedor. No usan datos reales.
- **Vercel Production:** despliegue del SHA funcional `ee370cc177333d1a99046b2ec362bcef4bfbe58c` en estado `success`. https://vercel.com/soy-sebastian-franco-s-projects/pulse/3QyvMWu1q4EJRJMYLYaheRqhDWuM
- **Contrato operativo:** consulta de hasta 150 con `POST /api/integraciones/boletas/numeros-aleatorios`; liberación sin pagos con `POST /api/integraciones/boletas/actualizar` y `estado=Disponible`; ambos con Bearer `PULSE_CALLBACK_SECRET` y `empresa_id`, `proyecto_id` en CUSTOM DATA, más `numero` para liberación. La reserva y confirmación de oportunidades no cambian.
- **Limitación:** ruta nueva de liberación no sincroniza la Google Sheet histórica porque no identifica empresa/proyecto; la disponibilidad de PULSE/Supabase sí se actualiza. Los endpoints heredados continúan, el `actualizar-boleta` antiguo sigue sin Bearer hasta completar transición GHL; interruptor de cierre pendiente.
- **Pendiente:** probar GHL real (POST JSON con headers) y verificar IDs y boleta de prueba en Supabase; no hay E2E confirmado. No se requirió SQL, nuevas variables o activar Reservas V2.
- **Checkpoint solo documental:** no autorregistrar el SHA de este commit.

### Registro 2026-10-17 America/Bogota / M-035 — GET para consultar números desde GHL Custom Webhook

- **Solicitud:** GHL utiliza Custom Webhook con EVENT `GET`, Headers manuales `Authorization: Bearer` y QUERY PARAMETERS `empresa_id`, `proyecto_id`, `cantidad=150`, pero el endpoint fijo estrenado en PR #45 solo admitía POST, causando fallo del workflow.
- **Base:** `main` SHA `6f92da8744140396f85b22cf7b5efa5d4ed674d5`.
- **Cambio mínimo:** agregar `GET` a `/api/integraciones/boletas/numeros-aleatorios` leyendo query parameters, reutilizando exactamente el servicio de lectura del `POST` original. Ambos exigen mismo Bearer privado, verifican correspondencia empresa/proyecto, devuelven hasta 150 números libres del pool Oficina y los campos previos `numeros`, `grupos`, `numeros_texto`. Se conserva POST intacto funcionalmente para backwards compatibility.
- **Sin cambios:** liberar, actualizar pagos, reservar, callback, tablas SQL, claves y reglas GHL V2. No se altera dato alguno en Supabase mediante GET.
- **Pruebas:** `tests/reservas-contract.test.mjs` con ejecución aislada de GET y POST, tokens, ausencia de IDs, filtro multitenant, cantidad límite, tres grupos, Cache-Control no-store; `npx tsc --noEmit` y CI PostgreSQL/TypeScript. Evidencia de CI y despliegue se agregará tras publicar.
- **Archivos:** `app/api/integraciones/boletas/numeros-aleatorios/route.ts`, `tests/reservas-contract.test.mjs`, `AGENTS.md`, `docs/WEBHOOK_UNICO_ACTUALIZAR_BOLETAS_GHL.md`, este plan.
- **Siguiente acción:** revisar CI, fusionar a `main` según autorización previa para esta integración, comprobar Vercel Production, probar GHL GET con mismos parámetros sin moverlos a BODY.

### Checkpoint 2026-10-17 America/Bogota / M-035 — GET con Query Parameters en producción

- **PR:** [#46](https://github.com/SFrancoH/pulse/pull/46) fusionado en `main`. Commit de implementación y pruebas `7d8c45b9869c800c0b88f32f2487de6b8b3fb72c`; merge `ead74dea5f20ccca4f1d8fe061a0b78435ffab72`.
- **Pruebas:** Actions en rama run `39063430057`, `typescript=success`, `postgres=success`; Actions sobre SHA de merge `39063522463` con ambos jobs `success`. Tests ejecutables ejercitan GET/POST y las respuestas/filtros con mocks; no se accede a Supabase Production.
- **Despliegue funcional:** Vercel Production status `success` asociado al merge, [deployment](https://vercel.com/soy-sebastian-franco-s-projects/pulse/E7ofsSYm4NnzBkfy9rRMQZ4934Sg).
- **Contrato:** `GET /api/integraciones/boletas/numeros-aleatorios?empresa_id=...&proyecto_id=...&cantidad=150` funciona con Bearer existente y sin body; POST anterior permanece con Custom Data. Misma selección Oficina, disponibilidad estricta, 3 grupos, hasta 150, Cache-Control no-store, y sin escrituras. GHL puede conservar EVENT GET, los tres QUERY PARAMETERS y Save response from this Webhook.
- **Fuera de alcance:** no se modificaron liberar, pagos, reservas, callbacks, variables, SQL, banderas de integración ni Google Sheets. No se ha verificado GET real desde GHL hacia Supabase en producción.
- **Siguiente acción:** usuario ejecuta acción GET de GHL y confirma `success:true` con `numeros`, `grupos`, `numeros_texto`; si falla, traer HTTP status/response sin credenciales.
- **Checkpoint documental:** no autorregistra el SHA de este mismo commit.

### Registro 2026-10-17 America/Bogota / M-036 — Texto plano para Split de GHL en números aleatorios

- **Incidente:** GHL Custom Webhook GET de 150 números respondió HTTP 200 con el JSON que incluía numeros, grupos y numeros_texto. Al usar el objeto completo en Split por |, GHL guardó [object Object]. El usuario requiere una sola cadena separada por comas con | cada 50 números.
- **Base:** main SHA 60fb0e11d057074f977e308f5defaacd9bf8fddc.
- **Decisión:** GET sin formato devuelve text/plain; charset=utf-8; 150 números aleatorios máximo en grupos consecutivos de 50 unidos por coma y espacio; bloques unidos por barra vertical separada de espacios, sin barra final. Con 150 números devuelve exactamente 2 barras. GET con formato=json mantiene JSON histórico, POST sin formato mantiene JSON y CUSTOM DATA; formato=texto activa texto en ambos. Errores mantienen JSON y HTTP.
- **Aislamiento:** no modificar filtros de disponibilidad, seguridad Bearer, proyecto/empresa, reservas, pagos, liberar ni callback. GHL debe pasar el campo data de la respuesta al Split, no el objeto padre que se convierte en [object Object].
- **Archivos:** app/api/integraciones/boletas/numeros-aleatorios/route.ts, tests/reservas-contract.test.mjs, AGENTS.md, docs/WEBHOOK_UNICO_ACTUALIZAR_BOLETAS_GHL.md y este plan.
- **Pruebas:** contrato de ejecución GET 150/60/2/300, Content-Type text/plain, cantidad de números y delimitadores, GET con formato=json, POST JSON, TypeScript y CI PostgreSQL.
- **SQL/secrets:** no necesarios. Integración real GHL Split pendiente de confirmación por el usuario.
- **Siguiente acción:** validar CI, fusionar en main con autorización previa, confirmar despliegue Production y hacer prueba con GHL.

### Checkpoint 2026-10-17 America/Bogota / M-036 — GET de números en texto plano desplegado

- **PR #47:** https://github.com/SFrancoH/pulse/pull/47 fusionado. Implementación y tests en rama: b434cce85723bc4cf4fadf01e9ec3dfad02956b3. Merge funcional en main: cf2a7ddb324ee5f9b23ec2536a3743f095673ee9.
- **CI:** GitHub Actions rama run 39065296614, typescript=success, postgres=success; main run 39065352366, typescript=success, postgres=success. Los tests ejercitan GET/POST con Supabase ficticio, 150/60/2/300, 50 por bloque, 2 barras para 150, content-type text/plain y GET formato=json y POST JSON histórico.
- **Vercel Production:** despliegue del SHA funcional cf2a7ddb324ee5f9b23ec2536a3743f095673ee9 confirmado success: https://vercel.com/soy-sebastian-franco-s-projects/pulse/AMBBwcHuhpEtiX2pfdLCijyWXVtE.
- **Contrato:** GET fijo con query params y Authorization Bearer entrega directamente una cadena de números separados por coma y espacio y divididos cada 50 con barra vertical (solo dos barras cuando son 150). No hay campos JSON en respuesta 200. GET formato=json y POST por defecto conservan JSON. Los errores mantienen JSON. PULSE no escribe datos durante GET.
- **E2E pendiente:** GHL debe recibir el cuerpo text/plain y utilizar el campo data, no el objeto envoltorio de Custom Webhook, antes de Split por barra. No se ha validado ejecución real de GHL post despliegue.
- **Sin cambios:** SQL, reservas, pagos, liberar, otras URLs, tokens o secrets. Este checkpoint solo documental no autorregistra su SHA.

### Plantilla para la siguiente unidad

Copiar, completar con datos reales y añadir una nueva entrada cronológica:

```markdown
### Registro AAAA-MM-DD hh:mm America/Bogota / M-NNN — Título

- Tarea/fase y hallazgo: Pxx-yy; Fxx.
- Estado antes → después: ...
- Actor/responsable: ...
- Rama y commit base completo: ...
- Problema/objetivo: ...
- Cambio concreto: ...
- Archivos afectados: ...
- Decisión o contrato cambiado: ...
- Migración/config externa: identificador, versión, entorno y resultado; o no aplica.
- Pruebas: comando/escenario, entorno, SHA/árbol probado, resultado y evidencia anonimizada.
- Commit(s) de implementación, SHA completo: ...
- PR y SHA de merge/squash: ...
- Main verificado después de integrar: ...
- Deployment: ID, Preview/Production, SHA servido, dominio/alias y fecha; o pendiente.
- Verificación en producción: escenario, resultado y evidencia; o pendiente.
- Riesgo residual/bloqueo: ...
- Rollback: estrategia, commit de reversión y estado de datos; o no requerido.
- Siguiente acción concreta: ...
```

## 18. Checklist al retomar y al terminar una sesión

**Al retomar:** leer sección 1 y última entrada de bitácora; refrescar GitHub/DB/deployment relevante; respetar P00 como prioridad mientras no esté verificado en producción; elegir una sola siguiente tarea; registrar scope/base antes de editar.

**Al terminar:** actualizar estado y siguiente acción; registrar cambios, pruebas y commits reales; distinguir local/main/desplegado/verificado en producción; mantener trazabilidad de migraciones/reversión y la decisión de no usar Preview; añadir entrada sin borrar registros anteriores.

**Fuera del plan inicial:** reescritura completa, Kubernetes, microservicio por módulo, SSO y base dedicada por tenant. Sólo añadirlos con una decisión registrada y evidencia de una necesidad que el diseño modular actual no pueda atender.

### Registro 2026-10-29 America/Bogota / M-037 — TB-01 Transferir Boletas entre vendedores y Oficina

- **Solicitud:** desde cada ficha de proyecto, botón «Transferir Boletas». Seleccionar vendedor de origen, todas las boletas / cantidad / boleta específica, filtros por Disponible, No disponible, Debe, Abonado y Pagado, y destino en Oficina u otro vendedor de la misma empresa.
- **Base y rama:** main `f191834942f87a0c74231078080a95ba5b6c1a42`; `feat/transferir-boletas-masivo-20261029`. No se modifica main ni Supabase con la mera creación de esta rama.
- **Decisión de integridad:** transferencia cambia solamente propietario, canal y fecha de actualización. **No convierte a Disponible** boletas No disponible / Debe / Abonado / Pagado ni borra reservas, clientes, saldos, comprobantes o fecha de pago; en Oficina solo son comprables las que ya están Disponibles. Esta restricción evita revender boletas ocupadas. No se llama al Google Sheet heredado porque su sincronizador usa solamente número y puede tocar otra empresa/proyecto.
- **Operación transaccional:** SQL `20261029_01_transferir_boletas.sql` crea la RPC `transferir_boletas_pulse`, válida para service_role, con filtros de empresa/proyecto/actor/vendedor, selección determinista de cantidad por número ascendente, bloqueos de fila y abortar si no existe la cantidad exacta. Incluye auditoría en `pulse_transferencias_boletas` y mantiene el historial de `asignaciones_vendedores` al transferir a otro vendedor.
- **Archivos:** `app/admin/page.tsx`, `app/admin/proyectos/[proyectoId]/transferir-boletas/page.tsx`, `app/api/proyectos/[proyectoId]/transferir-boletas/route.ts`, `supabase/production/20261029_01_transferir_boletas.sql`, `tests/transferir-boletas-db-smoke.sql`, `.github/workflows/validar-reservas.yml`, este plan.
- **Pruebas planeadas:** TypeScript, contratos existentes, PostgreSQL en CI. Prueba ficticia cubre cantidad, todas, específica, asignaciones, multiempresa, estados pagados y auditoría. Resultado de CI aún pendiente al redactar este registro.
- **Estado:** código en rama, pendiente revisión y CI. Migración no ejecutada en Supabase productivo; botón no debe publicarse antes de instalarla. No se han transferido boletas reales.
- **Despliegue/verificación:** pendientes. No declarar implementado en producción sin SQL, merge, build de Production y prueba controlada.
- **Rollback:** si se revierte código, la RPC y su tabla de auditoría no transfieren datos por sí mismas; no borrar la tabla/auditoría ni revertir boletas reales sin procedimiento explícito.
- **Siguiente acción:** revisar checks del PR; instalar migración en el Supabase correcto, confirmar ejecución; fusionar el PR y verificar una transferencia controlada de datos no comerciales.

### Checkpoint 2026-10-29 America/Bogota / M-037 — CI de TB-01 aprobada

- **SHA comprobado:** `534d065b0b75fbadc304ab0e2be34600b46a32a0`; PR [#48](https://github.com/SFrancoH/pulse/pull/48).
- **GitHub Actions:** run [40942889056](https://github.com/SFrancoH/pulse/actions/runs/40942889056): `postgres=success` (incluye migración + smoke TB-01), `typescript=success` (incluye `npx tsc --noEmit` y contratos existentes). Validación en entorno ficticio de CI; no equivale a prueba E2E con datos reales.
- **Bloqueo para publicar:** SQL TB-01 no instalado ni comprobado en Supabase Production. Ningún merge ni transferencia de boletas reales ejecutados en esta sesión.
- **Siguiente acción:** instalar SQL de forma controlada, revisar PR, fusionar solo después de la confirmación del SQL y probar en proyecto de ensayo.

### Checkpoint 2026-10-29 America/Bogota / M-037 — Integración y Production de Transferir Boletas

- **Confirmación de operación manual:** el usuario indicó «ya las ejecuté» respecto de la migración SQL `supabase/production/20261029_01_transferir_boletas.sql`. Evidencia declarada por el usuario; no se ha comprobado independientemente el objeto RPC en la base real ni ejecutado transferencia productiva.
- **PR #48:** fusionado en `main` con commit `69cecdc48fdedbeb89464f683159660861203f2c`; `main` corroborado en ese SHA.
- **GitHub Actions sobre main:** run [40943740751](https://github.com/SFrancoH/pulse/actions/runs/40943740751): `typescript=success`, `postgres=success`; la migración y el smoke TB-01 se validaron en PostgreSQL ficticio.
- **Vercel Production:** status `success` para `69cecdc48fdedbeb89464f683159660861203f2c`, [deployment 9NaNDfn1MuTDMgXxmtDNuZ9C9T6Q](https://vercel.com/soy-sebastian-franco-s-projects/pulse/9NaNDfn1MuTDMgXxmtDNuZ9C9T6Q).
- **Comportamiento publicado:** el dashboard administrativo enlaza a la transferencia masiva y el endpoint ejecuta la RPC transaccional con validaciones de empresa/proyecto y estados. No se reporta prueba E2E contra Supabase real ni éxito operativo con boletas reales.
- **Riesgos residuales:** verificar en producción con sesión administradora que la RPC esté instalada con firma correcta, leer conteos de vendedor y efectuar una transferencia de una boleta de ensayo; no convertir `Pagado`, `Abonado`, `Debe` o `No disponible` a disponible. La integración heredada de Sheet por número no se ejecuta desde esta ruta para evitar colisiones entre proyectos.
- **Siguiente acción:** validación funcional autenticada, con datos controlados de prueba. Evitar transferir boletas comerciales para verificar el despliegue.

### Registro 2026-10-29 America/Bogota / M-038 — Unificación UI Liberar/reasignar y Transferir Boletas

- **Solicitud:** conservar el botón existente «Liberar / reasignar número» en cada ficha de proyecto y retirar el botón independiente «Transferir Boletas».
- **Base:** `main` `6eaccc87c9d4fd6d5c403df7f2629bf951917f45`. **Integración autorizada:** commit directo en `main` (sin PR).
- **Interfaz:** una única ruta `/admin/proyectos/[proyectoId]/reasignar-numero` con dos tarjetas apiladas. Primera: búsqueda y reasignación individual sin cambios de negocio. Segunda: Transferir Boletas con origen, conteos, modalidades todas/cantidad/específica, cinco estados, destino y confirmación. Se conserva la estética del formulario individual (cabecera oscura, tarjetas blancas, borde beige, campos claros, acciones negras/naranjas).
- **Compatibilidad:** la URL antigua `/admin/proyectos/[proyectoId]/transferir-boletas` redirige al formulario unificado. Las APIs de reasignación individual y transferencia masiva no se modifican. El botón original insertado por `AdminReassignButtonEnhancer` permanece intacto. No se ejecutan SQL ni operaciones sobre boletas.
- **Archivos:** `app/admin/page.tsx`, `app/admin/proyectos/[proyectoId]/reasignar-numero/page.tsx`, `app/admin/proyectos/[proyectoId]/transferir-boletas/page.tsx`, `components/TransferirBoletasPanel.tsx`, `tests/gestion-boletas-ui.test.mjs`, `.github/workflows/validar-reservas.yml`, esta bitácora.
- **Verificación prevista:** TypeScript, tests de contrato existentes, nuevos tests de integración de rutas/UI y CI PostgreSQL sobre `main`; comprobar status de Vercel Production y navegación autenticada. No se declara prueba manual E2E de boletas reales.
- **Despliegue:** pendiente de confirmación por Vercel al redactar. La migración TB-01 ya fue declarada ejecutada por el usuario en M-037; esta unidad solo cambia UI.
- **Rollback:** revertir el commit de UI sin modificar esquema ni saldos; las APIs siguen vigentes.
- **Siguiente acción:** registrar SHA de `main` y resultados reales de CI/Vercel; comprobar la vista desde el botón conservado.

### Checkpoint 2026-10-29 America/Bogota / M-038 — Vista unificada publicada en Production

- **Commit funcional integrado directamente en `main`:** `9d9b8fccd5f8114aed14d94eb07916a115a93059` (no PR).
- **CI sobre `main`:** GitHub Actions run [40950838695](https://github.com/SFrancoH/pulse/actions/runs/40950838695), `postgres=success` y `typescript=success` (incluye tests de rutas/UI y contratos existentes).
- **Vercel Production:** status `success` del SHA funcional, [deployment D5cNtyY7hEFZYuwfp2eMT9DmTeuT](https://vercel.com/soy-sebastian-franco-s-projects/pulse/D5cNtyY7hEFZYuwfp2eMT9DmTeuT).
- **Cambio publicado:** se conserva botón «Liberar / reasignar número» e interfaz individual como tarjeta superior; se incorpora la transferencia masiva como tarjeta inferior con estilo compartido. Se retira el enlace independiente «Transferir Boletas» y su ruta anterior redirige a la unificada.
- **Sin migración adicional:** APIs, estados financieros, reservas y datos productivos sin cambios. No hay prueba E2E de transferencia real ni navegación autenticada que acredite el resultado en el navegador del usuario; solo CI y build.
- **Siguiente acción:** comprobar visualmente con sesión administradora ambas tarjetas y, si procede, probar una boleta ficticia o de ensayo sin afectar ventas reales.

### Registro 2026-11-16 America/Bogota / M-039 — Retirar Google Sheets de Pulse

- **Contexto y decisión:** Oficina reportó esperas en el formulario. Vercel registró cinco timeouts de 300 s en la ruta de reserva administrativa y uno en el listado público de Oficina. La sincronización antigua hacía llamadas secuenciales al Apps Script y se confirmó activa mediante logs. El usuario confirma que la hoja ya no se necesita y pide retirarla del código.
- **Base y rama:** main `1a241e7cf60c503b78cd49f15ed9c106059586ef`; rama `fix/pulse-retirar-google-sheets`.
- **Alcance:** eliminar el módulo y las esperas en apartados, confirmaciones, liberaciones, cambios de estado, reservas entrantes GHL y reasignaciones. Eliminar los metadatos y el aviso de una integración retirada en la reasignación. Mantener actualizaciones, estados, vencimiento, filtros, historiales y contratos GHL. No borrar ni modificar la hoja, Vercel env vars o datos en Supabase. No se requiere SQL ni cambiar el flag de reservas V2.
- **Fuera de alcance:** temporizador y mensajes de error de confirmación, y separar la limpieza de reservas vencidas del listado público. Son cambios distintos.
- **Verificación local:** `npx tsc --noEmit` correcto y `node --test tests/*.test.mjs` con 66 pruebas aprobadas, 0 fallidas y 13 omitidas al no tener sus bases locales optativas. Los nuevos casos ejecutan el flujo administrativo, liberación/listado público y confirmación V2 con fixtures. Sin referencias de sincronización en código de la aplicación. La instalación se completó sin modificar el lockfile histórico desalineado.
- **Siguiente acción:** verificar CI del PR y el deployment efectivo al publicar. No reservar boletas comerciales para probar.

### Checkpoint 2026-11-16 America/Bogota / M-039 — Retiro de Google Sheets publicado

- **Implementación y merge:** commit `fc8ed538325d6e1606ca2148b8327f92226fd95b`; [PR #49](https://github.com/SFrancoH/pulse/pull/49) fusionado en `main` como `a7bedb6d6cc8a5f63d3c0e362a16cb0936152b7d`. El árbol publicado coincide con el validado localmente.
- **CI del PR:** [run 43935538452](https://github.com/SFrancoH/pulse/actions/runs/43935538452), jobs `typescript` y `postgres` exitosos.
- **Vercel Production:** deployment `dpl_CWFeQjc7vRdkgyJonXh9jnqdFcPd`, READY y SHA de merge confirmado en `pulse-sand-omega.vercel.app`. [Deployment](https://vercel.com/soy-sebastian-franco-s-projects/pulse/CWFeQjc7vRdkgyJonXh9jnqdFcPd).
- **Verificación productiva de solo lectura:** portada HTTP 200 y API de disponibilidad Oficina HTTP 200 con `success: true` sobre el proyecto histórico consultado. No se ejecutaron apartados ni ventas reales, por lo que el flujo de confirmación autenticado se acredita solo con fixtures. SQL, configuración externa, hoja y datos vigentes se mantuvieron intactos.
- **Siguiente acción:** probar un apartado y su confirmación con una boleta de ensayo de Oficina, y medir el flujo operativo sin Google Sheets antes de atribuir otros retrasos. Los ajustes de contador y mensajes siguen fuera de M-039.

### 2026-12-20 · Boleta virtual de PULSE

- Base de main en `5f5e10c7c262af085020ded798f9447f2c11f5fb`. Implementación local en `app/boleta/BoletaClient.tsx`, `[boletaId]/page.tsx`, `BoletaVirtual.tsx` y `ticket.module.css`. Ambas entradas conservan sus URL y comparten plantilla, talón, códigos de barras, QR ampliable, iniciales, teléfono oculto y saldo. El proyecto Gran Combo Dorado usa el arte de boleta de Core. Otros proyectos mantienen su afiche. El resumen conserva el precio en ausencia de dirección y la consulta por parámetros conserva el contacto de vendedor.
- La consulta directa pide únicamente las columnas usadas y valida la empresa del proyecto. Sin migración, escrituras, cambios de API, integración o página de venta.
- Verificación aislada con Next 16.2.4 y datos simulados. Compilación de las rutas, TypeScript, dos pruebas de `tests/boleta-virtual.test.mjs` y ambas entradas en Chromium a 320, 390 y 1440 px con imágenes externas bloqueadas. Pendiente validar el arte remoto y un QR físico en el dominio público tras la integración y el despliegue.

### 2026-12-20 · Campos del talón de la boleta virtual

Se amplió la altura de los cuatro campos verticales del 50 % al 66 % del arte en `ticket.module.css`. El espacio interior en ambos extremos mide 1,1 % del ancho del arte. Se conservan el ancho, la posición superior, las rutas y los permisos. Prueba aislada de estilos en Chromium con 320, 390, 768, 1440 y 1600 px. Se comprobó el espacio antes de «Oficina» y la separación del código de barras. Pendiente validar sobre la plantilla publicada.

### 2026-12-20 · PULSE · Boleta en pantalla vertical

En `ticket.module.css` el arte gira 90° en sentido horario hasta 720 px de ancho en orientación vertical. El resumen queda debajo en dos o tres columnas. Se conserva la impresión horizontal. Prueba aislada en Chromium con seis tamaños de pantalla y emulación de impresión. Sin cambios de API, datos o permisos.

### 2026-12-20 · Fondo de consulta pública

En `app/boleta/ticket.module.css` se usa #f2ede4 para el fondo de ambas rutas de consulta. Se conservan el arte, la tarjeta y la impresión. Pasaron las tres pruebas de `tests/boleta-virtual.test.mjs` y la comprobación de estilos en Chromium a 390 y 1440 px. Base de main 5348758cbe8d8285b5d027084bc5c2bb8d28b025. Pendiente comprobar el despliegue.

### 2026-12-20 · BUSCAR GANADOR

Se integra solo el buscador de cd887fcc905a375c6f9a2e642e31fd3527481bdb. Cada proyecto permite consultar por número dentro de su empresa con acceso de gestión, para Oficina y vendedores. Prueba local de tests/buscar-ganador.test.mjs y verificación con datos simulados en móvil y escritorio. Sin cambios en la vista pública ni en los datos del comprador.

### 2026-12-20 · Talón y datos del comprador · PR #51

Se conserva el buscador publicado en a348f3dd3ee65ec606aaf1d3677782b1c011a02f. Ambas vistas de la boleta usan datosComprador en servidor. Se elimina dirección del talón y se amplía el nombre. Nombre y teléfono completos para administradores autorizados o el vendedor asignado, iniciales y terminación para visitantes. Sin cambios en pagos, reservas ni enlaces. Pruebas de presentación y permisos en tests/boleta-virtual.test.mjs.

## 2026-12-20 · Reservas de PULSE bajo demanda

Implementado en ventas. Se elimina la consulta periódica de disponibilidad y reservas recientes. El contador de un minuto es local. El servidor sigue resolviendo la disponibilidad al apartar y confirmar. Un lote parcial distingue los números apartados de los no disponibles y muestra el resultado final según las confirmaciones recibidas. Cuando ninguno está disponible, Aceptar actualiza la lista conservando los datos del formulario.

En administración, «Revisar reservas y alertas» consulta los cambios desde la apertura. Los pendientes de integración también se consultan al abrir y al confirmar localmente. Sin cambios en datos, permisos, RPC ni webhooks.

Se simularon tres números con conflicto total, parcial y pérdida adicional al confirmar. Se verificaron los mensajes y el envío exclusivo de números apartados, sin ventas reales.
TypeScript y pruebas Node correctos (72 aprobadas). Se probaron ambos formularios de ventas.

## 2026-12-21 · Descarga de boletas por proyecto

Base de datos → Descargar CSV. GET privado en boletas/exportar, con sesión y proyecto de la empresa verificados en servidor. Lectura consolidada por proyecto, una fila por número en orden ascendente, sin filtros de pantalla ni duplicación por sede. Incluye número, nombre, dirección, teléfono y vendedor. Descarga en línea, sin caché ni escrituras. Se consultan lotes sucesivos, por lo que cambios simultáneos de comprador pueden reflejarse en diferentes momentos. Si falla una consulta, se descarta la descarga.

La página base-datos y la ruta administrativa exigen super_admin o empresa_admin. Se reutiliza requireProjectManagerAccess en servidor. Formato en lib/boletas-export.ts y acción en components/DownloadTicketsCsv.tsx. Sin columna direccion_cliente se deja la dirección vacía. Pruebas de permisos, aislamiento y paginación en tests/boletas-export.test.mjs.

Base main e84637d1fffe2892c67381a13e61717eca00ab50. Validación local con dependencias instaladas, 108 pruebas Node con PGlite, TypeScript y build correctos. Se simularon 10.000 boletas, consulta sin dirección, archivo vacío, fallo intermedio y accesos denegados. Sin exportar datos reales. Pendiente verificar el despliegue y la descarga con sesión real.

## 2026-12-21 — PULSE · Nueva reserva

Al abrir otra reserva se vacían nombre, teléfono y ciudad y se desactiva el autocompletado del formulario. Se conservan los números seleccionados. Sin cambios de API ni BD. ProyectoVentaReservaClient y ProyectoVentaReservaLegacyClient. Base main c62de5910ca393dd30e68367f1ee933339fbe360. Pasan tests/reserva-nueva.test.mjs, tests/reservas-contract.test.mjs y tsc --noEmit. Pendiente comprobar despliegue y apertura en producción.

## 2026-12-21 — PULSE · Enlaces y datos de boleta

Reserva de oficina y vendedor con copia de URL absoluta, alternativa por selección y copia manual. Vista por enlace con nombre, ciudad y teléfono completos sin sesión. Se omiten al quedar disponible. Sin cambios de BD. 79 pruebas y tsc correctos. Base 4aaffd25383203c0fcbe8b39bfcd1ba69520847a. Pendiente verificar en producción.

## 2026-12-21 — Base de datos de boletas · Guardado del comprador asignado

La página base-datos y la ruta admin de boletas permiten editar ciudad, verifican la versión de la fila y la asignación y comprueban el resultado de la escritura. Para un comprador en una disponible de vendedor se resuelve Debe, Abonado o Pagado con el precio de proyecto de require-admin. Si ya había datos y sigue disponible, el vendedor puede confirmar el comprador sin reescribirlos. Los cambios pendientes de otras filas se conservan. No se modifican ventas históricas ni webhooks. Pruebas en tests/availability.test.mjs con persistencia simulada y lectura desde la API pública. Suite de Node 85 correctas, 13 omitidas, tsc y git diff --check correctos. Base main 97162bd9c62dd5be4282497fe75dea74e4120823. Pendiente verificación de producción con sesión de vendedor.

## 2026-12-21 — PULSE · QR de verificación

La vista y los ZIP de Javier Toyotas usan https://javiertoyotas.com/boleta con los identificadores originales de empresa, proyecto y boleta. El QR del afiche es mayor y se añade una versión ampliada visible en el resumen. Se conserva la ruta propia para otras empresas. 87 pruebas correctas, 13 omitidas, tsc y git diff --check correctos. Decodificación con ZXing de QR en 8 configuraciones de pantalla (ambos tamaños) y prueba de ZIP. Pendiente verificación con cámara física. Base main f6841bbefaa5e0c88743217d88e40e215edecb7b.
