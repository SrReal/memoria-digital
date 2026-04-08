# Memoria - Gestor de Legado Digital 🛡️

**Memoria** es una aplicación full-stack diseñada para organizar y proteger tu información vital (contraseñas, accesos bancarios, notas personales, etc.) de manera que tus seres queridos puedan acceder a ella en el futuro. Es una herramienta de "legado digital" privada, segura y fácil de usar.

![Memoria Preview](https://picsum.photos/seed/vault/1200/600?blur=2)

## ✨ Funcionalidades

- 🔒 **Privacidad Total**: Los datos se guardan localmente en una base de datos SQLite. Nada sale de tu servidor a menos que tú lo decidas.
- 🤖 **Asistente de IA (Gemini)**: Chat integrado que te ayuda a consultar tus datos o resolver dudas sobre el uso de la app (requiere API Key).
- 🖨️ **Modo Impresión Elegante**: Genera un documento PDF o impreso con un diseño sobrio y profesional para guardar físicamente.
- 🎨 **Personalización**: Asigna iconos y colores específicos a cada entrada para una organización visual rápida.
- 📂 **Categorización**: Organiza tus datos por Bancos, Redes Sociales, Dispositivos, Suscripciones y Notas Personales.
- 📥 **Exportar/Importar**: Realiza copias de seguridad en formato JSON para mover tus datos entre dispositivos.
- 🇪🇸 **Interfaz en Español**: Diseñada específicamente para usuarios hispanohablantes.

## 🚀 Tecnologías

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React, Motion.
- **Backend**: Node.js, Express.
- **Base de Datos**: SQLite (vía `better-sqlite3`).
- **IA**: Google Gemini 1.5 Flash.

## 🛠️ Instalación y Configuración

### Requisitos Previos

- [Node.js](https://nodejs.org/) (v18 o superior).
- Una clave de API de Google Gemini (puedes obtenerla gratis en [Google AI Studio](https://aistudio.google.com/)).

### Pasos para la Instalación

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/memoria.git
   cd memoria
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   Crea un archivo `.env` en la raíz del proyecto (puedes guiarte por `.env.example` si existe):
   ```env
   GEMINI_API_KEY=tu_clave_de_api_aqui
   ```

4. **Iniciar la aplicación**:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:3000`.

## 📦 Despliegue

Para generar la versión de producción:

```bash
npm run build
npm start
```

## 🔐 Nota sobre Seguridad y Privacidad

Memoria ha sido diseñada bajo el principio de **soberanía de datos**:
- La base de datos `vault.db` se crea localmente en la carpeta del proyecto.
- El asistente de IA recibe el contexto de tus entradas para responder preguntas, pero no almacena tus datos permanentemente en los servidores de Google para entrenamiento (dependiendo de los términos de tu API Key).
- **Recomendación**: Si vas a usar esto de forma seria, asegúrate de proteger el acceso a la máquina donde se ejecuta o cifrar el disco duro.

## 📄 Licencia

Este proyecto es de código abierto. Siéntete libre de usarlo, modificarlo y compartirlo para ayudar a otros a asegurar su legado digital.

---
Creado con ❤️ para asegurar que lo importante nunca se olvide.
