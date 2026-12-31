# QA

Herramientas personales de QA. Cada una es un solo archivo HTML, sin instalación.

| Herramienta | Para qué sirve | Enlace |
| --- | --- | --- |
| Comparador de zonas horarias | Compara la hora y la fecha entre UTC, México y varias regiones de Brasil, a partir de una hora o de una fecha ISO 8601. | [comparador-horario.html](herramientas/comparador-horario.html) |
| Capturas de evidencia | Pega o carga capturas de pantalla en una cuadrícula, anótalas (lápiz, líneas, flechas, rectángulos, círculos), etiqueta el ambiente y copia el resultado como imagen. | [capturas-evidencia.html](herramientas/capturas-evidencia.html) |
| Dictado por voz | Transcribe tu voz a texto en Chrome o Edge y guarda hasta cinco textos rápidos que se copian con las teclas 1 a 5. | [dictado-voz.html](herramientas/dictado-voz.html) |

## Cómo usar las herramientas

GitHub muestra el código del archivo, no la herramienta funcionando. Para usarla, abre el enlace, descarga el archivo con **Download raw file** y ábrelo en tu navegador.

## Extensiones

| Extensión | Para qué sirve | Estado | Carpeta |
| --- | --- | --- | --- |
| Dictado por voz | El mismo dictado, en un panel lateral de Chrome o Edge que sigue abierto al cambiar de pestaña. | 🧪 En pruebas | [dictado-voz](extensiones/dictado-voz) |

Para instalarla:

1. En la página principal del repositorio, pulsa **Code → Download ZIP** y descomprime el archivo.
2. Abre `chrome://extensions` (o `edge://extensions`) y activa el **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta `extensiones/dictado-voz`.

## ⭐ Interceptor

Extensión de Chrome para probar cómo responde una aplicación cuando algo cambia en la red, sin tocar el servidor ni el código.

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

Está en desarrollo y su código no es público. Las capturas usan datos ficticios.
