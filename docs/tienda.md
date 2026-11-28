# Textos y respuestas para las tiendas

> Revisa todo antes de enviarlo. Las respuestas de privacidad las firmas tú: comprueba que siguen siendo ciertas si cambias algo en la app.

## Ficha (Google Play y App Store)

**Nombre:** Trámites Fáciles
**Subtítulo / descripción corta (80 caracteres):**
- ES: Guía no oficial de trámites para personas recién llegadas a España
- EN: Unofficial guide to paperwork for newcomers to Spain
- CA: Guia no oficial de tràmits per a persones nouvingudes a Espanya

**Descripción larga (ES):**
> Trámites Fáciles es una guía informativa y NO OFICIAL para personas extranjeras recién llegadas a España. No tiene relación con ninguna administración pública y no da asesoramiento legal.
>
> Te explica con palabras sencillas, paso a paso: empadronamiento, NIE y TIE, número de la Seguridad Social, tarjeta sanitaria, cuenta bancaria, certificado digital y Cl@ve, buscar trabajo y canje del carnet de conducir.
>
> • «Mi ruta»: responde unas preguntas y te mostramos el orden recomendado.
> • Lista de documentos con casillas para marcar, que puedes copiar e imprimir.
> • Tus citas y la caducidad de tus documentos, con recordatorios en tu móvil.
> • Oficinas en un mapa, con enlace a la web oficial de cada una.
> • Cada trámite indica su fecha de última revisión y enlaza a las fuentes oficiales.
> • Español, inglés y catalán. Funciona sin conexión.
>
> Privacidad: sin registro, sin publicidad y sin analítica. Todo lo que escribes se queda en tu móvil.
>
> Primera versión: trámites de toda España y Cataluña (Barcelona como ejemplo). Cuando la normativa cambia, comprueba siempre la web oficial. No vendemos ni reservamos citas.

(Traduce la misma descripción al inglés y al catalán para las fichas de cada idioma. Mantén la palabra «no oficial / unofficial / no oficial» en la primera línea: Apple y Google revisan las apps que parecen del gobierno.)

**Categoría:** Google Play: Herramientas o Estilo de vida. App Store: Utilidades o Estilo de vida. *(No elijas «Gobierno».)*
**Palabras clave (App Store):** trámites,NIE,TIE,padrón,extranjería,España,inmigrante,empadronamiento,Cataluña
**URL de la política de privacidad:** `https://lorennsw.github.io/tramites-faciles/privacidad.html`
**Correo de soporte:** lorennsw@gmail.com
**Clasificación por edades:** para todos los públicos (sin violencia, sin compras, sin contenido generado por usuarios).

## Google Play: formulario «Seguridad de los datos»

| Pregunta | Respuesta |
|---|---|
| ¿Tu app recoge o comparte alguno de los tipos de datos requeridos? | **No** |
| ¿Todos los datos se cifran en tránsito? | Sí (todas las descargas son HTTPS) |
| ¿Puedes pedir que se borren los datos? | No aplica: no se recogen. En la app: Más → Tus datos → Borrar |
| Política de privacidad | URL de arriba |

⚠️ Para pensar antes de firmar: la app hace tres conexiones técnicas (contenido desde GitHub Pages, teselas del mapa de OpenStreetMap y, si activas EAS Update, actualizaciones de Expo). Esos servidores ven la dirección IP, como cualquier página web. Tú no recibes ni guardas esos datos, y la política de privacidad los explica. Google suele considerar «no recogidos» los datos que no salen del dispositivo, pero si dudas, lee la ayuda de Google Play sobre «recogida» y decide tú.

## App Store: etiquetas de privacidad («Nutrition labels»)

- **Data Not Collected** (no se recogen datos).
- Seguimiento (tracking): **No**.
- Cifrado: la app solo usa cifrado estándar (HTTPS) → `ITSAppUsesNonExemptEncryption = false` (ya está en `app.json`).
- Permisos que verá la persona: notificaciones (al guardar la primera cita) y calendario (solo si pulsa «Añadir al calendario»).

## Notas de revisión (App Review / Play)
> Esta app es una guía informativa independiente, no está afiliada a ninguna entidad gubernamental. Todo el contenido enlaza a fuentes oficiales públicas. No hay cuentas ni registro; no hace falta usuario de prueba.

## Capturas de pantalla
Hacen falta capturas reales de la app (no maquetas). Plan recomendado, en español (y repítelas en inglés y catalán cambiando el idioma en Más):
1. Inicio con «Mi ruta» y la barra de progreso.
2. Lista de trámites.
3. Un trámite con los pasos.
4. Checklist de documentos marcada.
5. Citas con un recordatorio.
6. Mapa y lista de oficinas.

Tamaños: Google Play pide mínimo 2 capturas de móvil (lado entre 320 y 3840 px). App Store pide iPhone 6,9" (1320×2868) y 6,5" (1284×2778). Con un emulador de Android Studio y el simulador de iPhone en EAS no es posible capturar: necesitas un móvil iPhone o un Mac, o usar capturas de un amigo con iPhone.
