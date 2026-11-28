# Lo que falta antes de publicar

## Lo tienes que rellenar tú
- [ ] Titular, NIF y domicilio en `src/content/legal.es.json` (buscar `[PENDIENTE`). Después `npm run build:web`.
- [ ] Activar GitHub Pages en lorennsw/tramites-faciles (Settings → Pages → Source: GitHub Actions). `extra.contenidoUrl` ya está en `app.json`.
- [ ] Cuentas de Expo, Google Play (~25 €) y, si quieres iPhone, Apple Developer (~99 €/año).
- [ ] Capturas reales de pantalla y revisión de los textos de `docs/tienda.md`.
- [ ] Probar la app en un móvil real con TalkBack (y VoiceOver si hay iPhone): no he podido hacerlo.
- [ ] Probar notificaciones, calendario y mapa en un development build: no se pueden probar sin móvil.

## Contenido marcado «pendiente de verificar»
Cada ficha lo muestra en un recuadro amarillo, y está en el campo `pendiente` de su JSON. Lo principal:
- **Tasas**: ninguna ficha da importes. La tabla oficial de tasas de la Policía no relaciona cada importe con el código 012 y la DGT no muestra importes fiables.
- **Cita previa** de extranjería: las páginas oficiales leídas no explican cómo pedirla para el certificado UE ni para la TIE.
- **TIE y huellas**: plazo, documentos de la toma de huellas y recogida.
- **Padrón de Barcelona**: documentos de vivienda y enlace de cita (sin abrir).
- **Seguridad Social**: contenido del TA.1 (el PDF no se pudo leer), coste, cita presencial.
- **Banco, Cl@ve, certificado FNMT, SOC, DGT**: detalles listados en cada ficha.
- **Orientación gratuita en Barcelona**: no se pudo confirmar el SAIER ni el servicio de orientación jurídica del Colegio de la Abogacía; solo está el Welcome Desk (que es para talento internacional).
- **Mapa**: faltan las oficinas de Extranjería y de la Seguridad Social (sin direcciones oficiales confirmadas). No se han inventado coordenadas.
- **Enlaces de la DGT**: responden 500 a los scripts; compruébalos a mano.
- **Traducciones del contenido** de los trámites a inglés y catalán (solo están la interfaz y el glosario).
- **Textos legales**: están revisados solo por mí. Haz que los vea una persona con conocimientos de protección de datos antes de publicar.
