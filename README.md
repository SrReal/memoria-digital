# Memoria - Gestor de Legado Digital 🛡️

**Memoria** es una aplicación full-stack diseñada para organizar y proteger tu información vital (contraseñas, accesos bancarios, notas personales, rutas de carpetas, etc.) de manera que tus seres queridos puedan acceder a ella en el futuro. Es una herramienta de "legado digital" privada, segura y fácil de usar.

![Memoria Preview](./preview.jpeg)

## ✨ Funcionalidades

- 🔒 **Privacidad Total**: Los datos se guardan localmente en una base de datos SQLite. Nada sale de tu servidor a menos que tú lo decidas.
- 🤖 **Asistente de IA flexible**: Chat integrado con historial de conversación que puede funcionar con Ollama (local) o Groq (nube), seleccionable mediante variables de entorno.
- 🖨️ **Modo Impresión Elegante**: Exporta un documento compacto con bloques por entrada, ideal para imprimir o guardar en PDF.
- 🗺️ **Campo de Ruta**: Añade enlaces o directorios críticos asociados a cada entrada, mostrándolos tanto en el dashboard como en la impresión.
- 🗒️ **Nota de Legado Global**: Redacta un mensaje general que se guarda y aparece al inicio del documento impreso e incluyendo en exportaciones/importaciones.
- 🎨 **Personalización**: Asigna iconos y colores específicos a cada entrada para una organización visual rápida.
- 📂 **Categorización**: Organiza tus datos por Bancos, Redes Sociales, Dispositivos, Suscripciones, Notas Personales u Otros.
- 📥 **Exportar/Importar**: Realiza copias de seguridad en formato JSON (incluye entradas y nota global).
- 🇪🇸 **Interfaz en Español**: Diseñada específicamente para usuarios hispanohablantes.

## 🚀 Tecnologías

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React, Motion.
- **Backend**: Node.js, Express.
- **Base de Datos**: SQLite (vía `better-sqlite3`).
- **IA**: Integración con Ollama (modelos locales), Groq (modelos en la nube) o cualquier motor compatible con las variables de entorno configuradas.

## 🛠️ Instalación y Configuración

### Requisitos Previos

- [Node.js](https://nodejs.org/) (v18 o superior).
- OPCIONAL: claves o endpoints para el motor de IA que prefieras (Ollama local o Groq).

### Pasos para la Instalación

1. **Clonar el repositorio**:

   ```bash
   git clone https://github.com/SrReal/memoria-digital.git
   cd memoria
   ```

2. **Instalar dependencias**:

   ```bash
   npm install
   ```

3. **Configurar variables de entorno**: Crea un archivo `.env` en la raíz del proyecto (puedes guiarte por `.env.example`) con los valores que necesites:

   ```env
   # Ejemplo usando Ollama local (por defecto)
   OLLAMA_API="http://localhost:11434"
   MODELO="gemma4:31b-cloud"
   MODELO_API="ollama"

   # Ejemplo usando Groq
   GROQ_API_KEY="tu_clave_de_api"
   MODELO="llama-3.3-70b-versatile"
   MODELO_API="groq"

   # Puerto del servidor Express
   PORT=3101
   ```

4. **Iniciar la aplicación**:

   ```bash
   npm run dev
   ```

   La aplicación estará disponible en `http://localhost:3101` (o el puerto que definas en `.env`).

5. **(Opcional) Prepara la base de datos existente**:

   - La aplicación crea y migra automáticamente el archivo `vault.db`.
   - Si importas un respaldo JSON, se restaurarán las entradas y la nota de legado global.

## 📦 Despliegue

Para generar la versión de producción:

```bash
npm run build
npm start
```

También puedes desplegarlo en un servidor doméstico o VPS. Asegúrate de proteger el acceso físico o de red al equipo, ya que la información es altamente sensible.

## 🔐 Nota sobre Seguridad y Privacidad

Memoria ha sido diseñada bajo el principio de **soberanía de datos**:

- La base de datos `vault.db` se crea localmente en la carpeta del proyecto.
- El asistente de IA recibe el contexto de tus entradas para responder preguntas, pero no almacena tus datos permanentemente en servicios externos. Revisa los términos del proveedor de IA que utilices.
- **Recomendación**: Si vas a usar esto de forma seria, asegúrate de proteger el acceso a la máquina donde se ejecuta o cifrar el disco duro.

## 📄 Licencia

Este proyecto es de código abierto. Siéntete libre de usarlo, modificarlo y compartirlo para ayudar a otros a asegurar su legado digital.

---
Creado con ❤️ para asegurar que lo importante nunca se olvide.
