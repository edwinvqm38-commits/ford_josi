# Decisiones
- Mantener Capacitor + web existente (PWA sola no tiene Bluetooth ni voz nativa; nativo total es muy costoso).
- Borrado de DTC (modo 04): desactivado por defecto, opt-in en Ajustes, no sincronizado entre equipos.
- Consola OBD2: solo AT y modos 01,02,03,07,09,0A.
- Logos de marcas (p. ej. Ford): no se incluyen en el repositorio ni en el APK; el usuario los carga en su aparato (Ajustes > Tu logo o imagen de inicio). Para Google Play se usa la marca Josi.
- Editor de widgets: descartado por el usuario (Bloque 11); prioridad a diseño y voz.
- Las herramientas de voz nunca escriben en el auto; `revisar_codigos` solo lee. Navegar muestra un botón a Maps, no abre nada solo.
- Llave de firma del APK: nueva (dic 2026), la guarda solo el usuario y va en los secretos `JOSI_KEYSTORE_B64` y `JOSI_KEYSTORE_PASSWORD` (alias `josi`). La anterior se perdió: pasar de 4.2 a 4.3 exige desinstalar, con respaldo previo.
