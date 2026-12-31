# QA

Herramientas personales de QA.

| Nombre | Tipo | Estado |
| --- | --- | --- |
| [Comparador de zonas horarias](#comparador-de-zonas-horarias) | Herramienta HTML | Lista para usar |
| [Capturas de evidencia](#capturas-de-evidencia) | Herramienta HTML | Lista para usar |
| [Dictado por voz](#dictado-por-voz) | Herramienta HTML | Lista para usar |
| [Extensión de dictado por voz](#extensión-de-dictado-por-voz) | Extensión | 🧪 En pruebas |
| [Interceptor](#interceptor) | Extensión | En desarrollo, solo capturas |

Las capturas de este README usan datos ficticios.

## Herramientas

Cada una es un solo archivo HTML, sin instalación. GitHub muestra el código del archivo, no la herramienta funcionando: para usarla, abre su enlace, descárgala con **Download raw file** y ábrela en tu navegador.

### Comparador de zonas horarias

Compara la hora y la fecha entre UTC, México y varias regiones de Brasil. Cambia cualquier hora, o pega una fecha ISO 8601, y las demás se actualizan.

📄 [comparador-horario.html](herramientas/comparador-horario.html)

![Comparador con la misma hora en UTC, México y São Paulo](capturas/comparador-horario/comparador-horario.png)

### Capturas de evidencia

Pega o carga capturas de pantalla en una cuadrícula, anótalas con lápiz, líneas, flechas, rectángulos o círculos, etiqueta el ambiente y copia el resultado como imagen.

📄 [capturas-evidencia.html](herramientas/capturas-evidencia.html)

![Dos capturas de una tienda ficticia, con el total incorrecto señalado en rojo](capturas/capturas-evidencia/capturas-evidencia.png)

### Dictado por voz

Transcribe tu voz a texto en Chrome o Edge. Di "enter" para saltar de línea o "viñeta" para hacer una lista, y guarda hasta cinco textos rápidos que se copian con las teclas 1 a 5.

📄 [dictado-voz.html](herramientas/dictado-voz.html)

![Dictado en curso, con textos rápidos guardados a la derecha](capturas/dictado-voz/dictado-voz.png)

## Extensiones

### Extensión de dictado por voz

🧪 En pruebas. El mismo dictado, en un panel lateral de Chrome o Edge que sigue abierto al cambiar de pestaña.

📁 [extensiones/dictado-voz](extensiones/dictado-voz)

<img src="capturas/extension-dictado/panel-lateral.png" alt="Panel lateral de la extensión durante un dictado" width="360">

Para instalarla:

1. En la página principal del repositorio, pulsa **Code → Download ZIP** y descomprime el archivo.
2. Abre `chrome://extensions` (o `edge://extensions`) y activa el **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extensiones/dictado-voz`.

### Interceptor

⭐ Extensión de Chrome para probar cómo responde una aplicación cuando algo cambia en la red, sin tocar el servidor ni el código.

![Panel de reglas del Interceptor](capturas/interceptor/1-panel-de-reglas.png)

**Qué puedes hacer con ella**

- Simular respuestas de API y códigos de error, como un 503 al pagar.
- Redirigir peticiones y cambiar de ambiente.
- Modificar headers, parámetros, body y User-Agent.
- Insertar scripts o estilos, bloquear peticiones y agregar retrasos.
- Organizar las reglas en grupos, importarlas y exportarlas.

| Simular una respuesta | Redirigir una petición |
| --- | --- |
| ![Editor de respuesta simulada](capturas/interceptor/2-simular-respuesta.png) | ![Editor de redirección](capturas/interceptor/3-redirigir-peticion.png) |

| Modificar headers | Reglas aplicadas en la pestaña |
| --- | --- |
| ![Editor de headers](capturas/interceptor/4-modificar-headers.png) | ![Popup con las reglas aplicadas](capturas/interceptor/5-popup.png) |

Está en desarrollo y su código no es público.
