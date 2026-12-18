/**
 * Configuración de la Tarjeta Interactiva de Fin de Año — Dash 2026
 * -----------------------------------------------------------------
 * Podés editar este archivo fácilmente para personalizar:
 * 1. Los integrantes del equipo y el dígito secreto que desbloquea cada uno.
 * 2. El código final y el mensaje del premio.
 * 3. Las palabras de Wordle, Connections y Strands.
 *
 * Para compartir el link personalizado a cada persona, agregá ?p=<id> al final del URL.
 * Ejemplo: https://tu-sitio.netlify.app/?p=ana
 */

window.DASH_CONFIG = {
  brandName: "Dash",
  editionTitle: "Tarjeta Interactiva • Fin de Año 2026",
  subtitle: "Resolvé los 3 juegos para desbloquear tu número secreto. Juntando los de todo el equipo (ordenados por quién se sumó primero), ¡abrimos el premio!",

  // Orden del código final: de izquierda a derecha según "order" (1 = quien se sumó primero)
  team: [
    { id: "ana", name: "Ana", order: 1, digit: "4" },
    { id: "lucas", name: "Lucas", order: 2, digit: "8" },
    { id: "sofia", name: "Sofía", order: 3, digit: "2" },
    { id: "martin", name: "Martín", order: 4, digit: "6" },
    { id: "juli", name: "Juli", order: 5, digit: "1" },
    { id: "tomas", name: "Tomás", order: 6, digit: "9" }
  ],

  // Premio final cuando ingresan todos los dígitos en orden
  prize: {
    hint: "Ordená los números según quién se sumó al equipo primero.",
    title: "🎉 ¡Código correcto! ¡Feliz Fin de Año, equipo Dash!",
    message: "¡Desbloquearon el premio! Brindemos por todo lo que logramos este año juntos. Revisen el grupo de Dash para coordinar la sorpresa.",
    couponCode: "DASH-2026-WIN"
  },

  // 1. WORDLE (5 letras, en mayúsculas, sin tildes)
  wordle: {
    title: "Wordle Dash",
    description: "Adiviná la palabra de 5 letras relacionada con nuestro año.",
    solution: "METAS",
    maxAttempts: 6
  },

  // 2. CONNECTIONS (4 grupos de 4 palabras)
  connections: {
    title: "Connections",
    description: "Agrupá las 16 palabras en 4 categorías de 4.",
    maxMistakes: 4,
    groups: [
      {
        category: "COSAS DE UNA DAILY",
        color: "#F9DF6D", // amarillo
        textColor: "#1B2430",
        words: ["BLOCKER", "STATUS", "MINUTA", "SPRINT"]
      },
      {
        category: "ENERGÍA DE OFICINA",
        color: "#A0C35A", // verde
        textColor: "#1B2430",
        words: ["CAFE", "MATE", "SNACK", "BRINDIS"]
      },
      {
        category: "LOGROS 2026",
        color: "#B0C4EF", // celeste
        textColor: "#1B2430",
        words: ["LANZAMIENTO", "RECORD", "CRECIMIENTO", "EXITO"]
      },
      {
        category: "FRASES CLÁSICAS DE CALL",
        color: "#BA81C5", // violeta
        textColor: "#FFFFFF",
        words: ["MUTEO", "PANTALLA", "RECONECTO", "ESCUCHAN"]
      }
    ]
  },

  // 3. STRANDS (Sopa de letras temática 6x6)
  strands: {
    title: "Strands",
    description: "Encontrá las palabras escondidas que describen al equipo.",
    theme: "Espíritu Dash 2026",
    // Grilla de 6 filas x 6 columnas
    grid: [
      ["E", "Q", "U", "I", "P", "O"],
      ["R", "I", "S", "A", "S", "M"],
      ["F", "E", "S", "T", "E", "J"],
      ["S", "O", "C", "I", "O", "O"],
      ["I", "D", "E", "A", "S", "R"],
      ["G", "A", "N", "A", "S", "S"]
    ],
    // Palabras válidas a encontrar (todas deben poder trazarse con celdas adyacentes)
    // Coordenadas verificadas sobre la grilla 6x6 (fila, col)
    words: [
      "EQUIPO",
      "RISAS",
      "SOCIO",
      "IDEAS",
      "GANAS"
    ],
    hintText: "Tip: tocá las letras en orden (o arrastrá el dedo) y presioná 'Verificar palabra'."
  }
};
