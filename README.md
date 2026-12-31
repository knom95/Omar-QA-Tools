# Omar QA Tools

Personal QA tools.

| Name | Type | Status |
| --- | --- | --- |
| [Time Zone Comparator](#time-zone-comparator) | HTML tool | Ready to use |
| [Evidence Board](#evidence-board) | HTML tool | Ready to use |
| [Voice Dictation](#voice-dictation) | HTML tool | Ready to use |
| [Voice Dictation Extension](#voice-dictation-extension) | Extension | 🧪 In testing |
| [Interceptor](#interceptor) | Extension | In development, screenshots only |

The tools' interface is in Spanish. All screenshots use fictional data.

## Tools

Each tool is a single HTML file with nothing to install. GitHub shows the file's code, not the running tool: to use one, open its link, click **Download raw file** and open the file in your browser.

### Time Zone Comparator

Compares the time and date across UTC, Mexico and several regions of Brazil. Change any time, or paste an ISO 8601 date, and the others update.

📄 [comparador-horario.html](herramientas/comparador-horario.html)

![Comparator showing the same moment in UTC, Mexico and São Paulo](capturas/comparador-horario/comparador-horario.png)

### Evidence Board

Paste or load screenshots into a grid, annotate them with a pencil, lines, arrows, rectangles or circles, label the environment and copy the result as an image.

📄 [capturas-evidencia.html](herramientas/capturas-evidencia.html)

![Two screenshots of a fictional store, with the wrong total marked in red](capturas/capturas-evidencia/capturas-evidencia.png)

### Voice Dictation

Transcribes your voice to text in Chrome or Edge, in Spanish or English. Say "enter" for a line break or "viñeta" for a bullet point, and save up to five quick texts that you can copy with keys 1 to 5.

📄 [dictado-voz.html](herramientas/dictado-voz.html)

![Dictation in progress, with saved quick texts on the right](capturas/dictado-voz/dictado-voz.png)

## Extensions

### Voice Dictation Extension

🧪 In testing. The same dictation tool in a Chrome or Edge side panel that stays open when you switch tabs.

📁 [extensiones/dictado-voz](extensiones/dictado-voz)

<img src="capturas/extension-dictado/panel-lateral.png" alt="The extension's side panel during dictation" width="360">

To install it:

1. On the repository's main page, click **Code → Download ZIP** and unzip the file.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extensiones/dictado-voz` folder.

### Interceptor

⭐ A Chrome extension for testing how an application responds when something changes on the network, without touching the server or the code.

![Interceptor rules panel](capturas/interceptor/1-panel-de-reglas.png)

**What you can do with it**

- Simulate API responses and error codes, such as a 503 at checkout.
- Redirect requests and switch environments.
- Modify headers, query parameters, request bodies and the User-Agent.
- Inject scripts or styles, block requests and add delays.
- Organize rules into groups, and import or export them.

| Simulate a response | Redirect a request |
| --- | --- |
| ![Simulated response editor](capturas/interceptor/2-simular-respuesta.png) | ![Redirect editor](capturas/interceptor/3-redirigir-peticion.png) |

| Modify headers | Rules applied in the tab |
| --- | --- |
| ![Header editor](capturas/interceptor/4-modificar-headers.png) | ![Popup listing the applied rules](capturas/interceptor/5-popup.png) |

It is still in development and its source code is not public.
