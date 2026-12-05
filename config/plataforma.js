/* Invernadero Tycoon 3D · config/plataforma.js
   Conexión con la plataforma STEAM. Por omisión es null: el juego trabaja en MODO LOCAL (como al abrirlo con doble clic).
   La plataforma que hospeda el juego reemplaza este archivo, por ejemplo:
     window.INV_PLATAFORMA = { api: "https://plataforma.escuela.mx/api", proyecto: "invernadero-tycoon-steam", login: "https://plataforma.escuela.mx/login" };
   La api debe estar en el MISMO dominio que el juego (o permitir CORS con credenciales). Contrato: docs/integracion-plataforma.md */
window.INV_PLATAFORMA = null;
