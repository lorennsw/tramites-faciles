# Trámites Fáciles

App móvil (Android e iPhone) hecha con **React Native + Expo** para personas extranjeras recién llegadas a España. Guía paso a paso de los trámites básicos, siempre enlazando a la web oficial.

- Toda España (trámites estatales) + **Cataluña** y **Barcelona** como primera versión.
- Sin cuentas, sin analítica, sin publicidad. Todo se guarda en el móvil. Sin backend.
- **No es una app oficial** y no da asesoramiento legal.

> **Importante antes de publicar.** Lee [`docs/pendiente.md`](docs/pendiente.md): hay datos que solo puedes rellenar tú (titular, NIF, domicilio) y contenido marcado «pendiente de verificar» que debes revisar con las webs oficiales.

---

## 1. Preparar tu ordenador (Windows)

1. **Node.js**: ve a <https://nodejs.org>, descarga la versión **LTS** e instálala (siguiente, siguiente…). Comprueba abriendo «Símbolo del sistema» o PowerShell:
   ```
   node -v
   npm -v
   ```
2. **Git**: <https://git-scm.com/download/win>. Instálalo con las opciones por defecto.
3. Un editor de texto cómodo: <https://code.visualstudio.com>.
4. Crea las cuentas gratuitas:
   - **GitHub**: <https://github.com/signup>
   - **Expo**: <https://expo.dev/signup>
5. Descarga el proyecto y las dependencias:
   ```
   git clone https://github.com/<tu-usuario>/<tu-repo>.git
   cd <tu-repo>\tramites-faciles
   npm install
   ```

## 2. Probar la app en tu móvil Android

**Prueba rápida (Expo Go)** — sirve para la mayor parte de la app; el **mapa no** funciona aquí.
1. Instala **Expo Go** desde Google Play en tu móvil.
2. En el ordenador: `npx expo start`
3. Móvil y ordenador en la **misma wifi**. Escanea el código QR con Expo Go.

**Prueba completa (development build)** — necesaria para mapa y notificaciones:
```
npm install -g eas-cli
eas login
eas build --profile development --platform android
```
Cuando termine (unos 15 min, en la nube), abre el enlace que te da desde tu móvil e instala el APK. Luego `npx expo start --dev-client` y escanea el QR.

Comprobaciones útiles en cualquier momento:
```
npx tsc --noEmit     # busca errores de tipos
npm test             # tests
npm run enlaces      # comprueba los enlaces oficiales
```

## 3. Cómo se organiza el contenido

Todo el texto de los trámites está en archivos JSON, **separados del código**, en `src/content/`:

```
src/content/
  estatal/            un archivo por trámite:   padron.es.json, nie-ue.es.json…
  ccaa/cataluna/      partes propias de Cataluña: tsi.es.json, soc.es.json…
  municipios/barcelona/  partes propias de Barcelona: padron.es.json…
  glosario.es.json    glosario (y glosario.en.json, glosario.ca.json)
  oficinas.json       oficinas del mapa
  legal.es.json       textos legales
```

El nombre es siempre `<id-del-trámite>.<idioma>.json`. Cada trámite tiene: nivel (`estatal`, `autonomico`, `municipal`), resumen, requisitos, documentos, pasos, dónde, cita, tasa, plazo, errores, relacionados, **fuentes**, **revisado** (fecha) y **pendiente** (lo que falta verificar).

Reglas de oro: no inventes datos; cada dato lleva su fuente oficial; si no puedes confirmarlo, ponlo en `pendiente`.

### Cambiar un texto
Abre el archivo en VS Code, cambia el texto, **actualiza la fecha en `revisado`**, guarda y mira la app (se recarga sola).

### Añadir un trámite nuevo
1. Crea `src/content/estatal/<id>.es.json` copiando uno existente (por ejemplo `banco.es.json`) y cambia los datos. El `id` solo con letras minúsculas y guiones.
2. Impórtalo y añádelo a `TRAMITES` en `src/content/index.ts`.
3. Si debe salir en «Mi ruta», añade su `id` en `src/lib/ruta.ts` (función `rutaPara`).
4. `npm test` (hay un test que avisa si olvidaste algo).

### Añadir una comunidad autónoma nueva (por ejemplo, Madrid)
1. En `src/lib/territorio.ts`, pon `disponible: true` en esa comunidad y añade su `webOficial`.
2. Crea la carpeta `src/content/ccaa/madrid/` con los trámites autonómicos: `tsi.es.json` (tarjeta sanitaria del SERMAS), `soc.es.json` (servicios de empleo)… Cada archivo es un **bloque** (mira `ccaa/cataluna/tsi.es.json`).
3. Regístralos en `BLOQUES` de `src/content/index.ts` con la clave `'ccaa/madrid'`.
4. Añade sus oficinas en `src/content/oficinas.json` (solo datos públicos verificados).
5. Si algún trámite estatal cambia según la comunidad, añade ese bloque.

### Añadir un municipio nuevo
1. En `MUNICIPIOS` de `src/lib/territorio.ts`: `{ id: 'girona', nombre: 'Girona', ccaa: 'cataluna', provincia: 'Girona' }`.
2. Crea `src/content/municipios/girona/padron.es.json` (un bloque como el de Barcelona).
3. Regístralo en `BLOQUES` con la clave `'municipios/girona'`.

### Añadir un idioma
1. Copia `src/i18n/locales/es.json` a `fr.json` (por ejemplo) y traduce los valores (no las claves ni las `{{variables}}`). El test `i18n.test.ts` comprueba que no falta ninguna clave.
2. En `src/i18n/index.ts`: impórtalo, añádelo a `RECURSOS` y a `IDIOMAS`. Añade su nombre en `idiomaNombre` de **todos** los idiomas.
3. Glosario: `src/content/glosario.fr.json`, y regístralo en `src/content/index.ts`.
4. Contenido de los trámites: crea `<id>.fr.json` con **solo los campos traducidos** (`titulo`, `resumen`, `pasos`…) y regístralo en `TRADUCCIONES`. Lo que no esté traducido se muestra en español con un aviso.
5. **Árabe y urdu (derecha a izquierda)**: el código ya los reconoce (`RTL` en `src/i18n/index.ts`). Al elegirlos, la app invierte el diseño y pide reiniciar. Hay que traducir y **probar en un móvil** antes de ofrecerlos.

> **Estado actual de las traducciones:** la interfaz y el glosario están en español, inglés y catalán. El **contenido de los trámites** solo está en español; en inglés y catalán se muestra en español con un aviso, hasta que lo traduzcas (paso 4) y lo revise una persona.

## 4. Actualizar el contenido sin publicar una versión nueva

La app descarga, cuando hay conexión, un archivo `contenido.json` y, si falla, usa el incluido. Se prepara así:

1. Sube el proyecto a GitHub. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
2. Cada vez que cambies algo en `src/content/` y lo subas a la rama `main`, el flujo `.github/workflows/web.yml` regenera y publica la web.
3. Tu web quedará en `https://<tu-usuario>.github.io/<tu-repo>/`. Allí estarán `privacidad.html`, `aviso-legal.html`… y `contenido.json`.
4. Abre `app.json` y escribe en `extra.contenidoUrl` la dirección `https://<tu-usuario>.github.io/<tu-repo>/contenido.json`. Vuelve a compilar la app una vez.

A partir de ahí, un cambio de texto llega a todos los móviles al abrir la app o tirando de la lista de trámites hacia abajo. La app valida lo que descarga: lo inválido se ignora. Probar en local: `npm run build:web` (crea la carpeta `web/`).

## 5. Textos legales

Se editan en `src/content/legal.es.json` y se ven en la app (Más) y en la web de GitHub Pages (las tiendas piden una URL pública de la política de privacidad: `https://<tu-usuario>.github.io/<tu-repo>/privacidad.html`).

**Antes de publicar, rellena:** nombre o razón social, NIF y domicilio en el aviso legal y la política de privacidad (buscan el texto `[PENDIENTE`). El correo de contacto es `lorennsw@gmail.com`.

Para actualizar la lista de librerías y licencias: `npm run licencias`.

## 6. Compilar y publicar

Todo se hace en la nube con **EAS** (también el iPhone, **sin Mac**).

```
npm install -g eas-cli
eas login
eas init                       # crea el proyecto en tu cuenta de Expo
eas update:configure           # opcional: para EAS Update (cambios pequeños sin pasar por la tienda)
```

### Google Play (Android) — pago único de unos 25 €
1. Crea la cuenta de desarrollador: <https://play.google.com/console/signup>.
2. En Play Console, crea la app «Trámites Fáciles» (idioma por defecto: español).
3. `eas build --profile production --platform android` → genera el `.aab`.
4. **Primera subida a mano**: Google exige subir la primera versión desde la web. Descarga el `.aab` desde expo.dev y súbelo en «Pruebas internas».
5. Para las siguientes: crea una clave de cuenta de servicio de Google y configúrala con `eas credentials`; después `eas submit --platform android`.
6. Rellena la ficha con [`docs/tienda.md`](docs/tienda.md) (textos, «Seguridad de los datos», edades).
7. Las cuentas personales nuevas deben pasar una **prueba cerrada** con al menos 12 personas durante 14 días antes de publicar en producción (requisito actual de Google; compruébalo en su ayuda, cambia).

### App Store (iPhone) — unos 99 € al año
1. Cuenta en <https://developer.apple.com/programs/enroll/>.
2. `eas build --profile production --platform ios` (te guía para crear certificados; pide tu Apple ID).
3. `eas submit --platform ios` sube la compilación a App Store Connect.
4. En App Store Connect: ficha, capturas, etiquetas de privacidad (**Data Not Collected**), clasificación de edades y envía a revisión. Ver [`docs/tienda.md`](docs/tienda.md).
5. Apple revisa con lupa las apps que parecen oficiales: deja clara la frase «no oficial» en la descripción y en las notas de revisión (ya están redactadas).

### Capturas y textos de la ficha
Están explicados en [`docs/tienda.md`](docs/tienda.md).

## 7. Mantenimiento

- **Enlaces rotos:** `npm run enlaces`. Además, `.github/workflows/enlaces.yml` lo hace cada lunes y GitHub te avisa por correo si falla. Algunas webs oficiales bloquean a los scripts y salen como «REVISAR»: ábrelas a mano.
- **Normativa:** al revisar un trámite, actualiza su fecha `revisado`.
- **Mapa:** usa las teselas públicas de OpenStreetMap, que tienen una [política de uso](https://operations.osmfoundation.org/policies/tiles/) para poco tráfico. Si la app crece, contrata un proveedor de teselas o aloja las tuyas, y cambia `ESTILO` en `src/app/(tabs)/mapa.tsx`.

## 8. Qué NO hace la app (a propósito)
No reserva ni automatiza citas, no hace scraping, no vende ni intermedia citas, no pide fotos de documentos ni números de NIE, no tiene registro ni analítica, no usa símbolos institucionales.
