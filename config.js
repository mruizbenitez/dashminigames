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
  editionTitle: "¡Felices fiestas!",
  subtitle: "Resolvé los 3 juegos para desbloquear tu número secreto y entre todos abrir el premio.",

  // Orden exacto de ingreso: manuel, jarri, juan, jesus, daher, leandro, stiven
  // Código final de desbloqueo: 4826195
  team: [
    { id: "manu", name: "Manu", order: 1, digit: "4" },
    { id: "jarrison", name: "Jarri", order: 2, digit: "8" },
    { id: "juan", name: "Juan", order: 3, digit: "2" },
    { id: "jesus", name: "Jesús", order: 4, digit: "6" },
    { id: "daher", name: "Daher", order: 5, digit: "1" },
    { id: "leandro", name: "Leandro", order: 6, digit: "9" },
    { id: "stiven", name: "Stiven", order: 7, digit: "5" }
  ],

  // Premio final cuando ingresan todos los dígitos en orden
  prize: {
    hints: [
      "El que llega primero, se sienta primero.",
      "Las raíces primero, las hojas nuevas al final.",
      "¿FIFO en Dash?",
      "Del primer commit al último."
    ],
    title: "🎁 ¡Ganaron una Gift Card de Amazon de $150 USD!",
    message: "¡Gracias por tu trabajo este año! Fue un gran año para Dash. Les deseamos lo mejor para estas fiestas y el año que viene. ¡Vamos por más! Sigamos consolidando esta buena dinámica de equipo.",
    couponCode: "AMAZON $150 USD",
    leandroTitle: "🎄 ¡Felices fiestas, Lean!",
    leandroMessage: "¡Gracias por sumarte al equipo, Lean! Espero que disfrutes tus próximas vacaciones y tu aguinaldo también. ¡Felices fiestas y feliz año, por un 2027 lleno de éxitos!"
  },

  // 1. WORDLE (5 letras, en mayúsculas, sin tildes)
  wordle: {
    title: "Wordle Dash",
    description: "Adiviná la palabra en menos de seis intentos.",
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
    description: "Encontrá las palabras escondidas.",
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
