/**
 * Script bloqueante del <head> (se inyecta con `set:html`, antes de cualquier CSS crítico y del primer pintado):
 *  0. marca `js` en <html> (el toggle de tema solo se muestra con JS).
 *  1. fija el tema recordado (`localStorage.tema` = "claro" | "oscuro"); sin valor manda `prefers-color-scheme`.
 *     Falla segura: `try/catch` por si el almacenamiento está bloqueado (modo privado).
 *  2. marca `reveal-ready` si hay IntersectionObserver: recién ahí las tarjetas se ocultan hasta entrar en pantalla.
 *     Si el script de aparición no llegó a correr en 4 s, vuelve a mostrarlo todo (el contenido nunca depende de JS).
 * Es una constante exportada para que la CSP pueda calcular su hash desde la misma fuente que se inyecta.
 */
export const HEAD_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");try{var t=localStorage.getItem("tema");if(t==="claro"||t==="oscuro")d.dataset.theme=t}catch(e){}if("IntersectionObserver"in window){d.classList.add("reveal-ready");setTimeout(function(){if(d.dataset.reveal!=="on")d.classList.remove("reveal-ready")},4e3)}})();`;
