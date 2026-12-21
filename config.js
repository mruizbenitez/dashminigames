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
    title: "🎁 ¡Disfrutá tu Gift Card de Amazon de $150 USD!",
    message: "¡Gracias por tu trabajo este año! Fue un gran año para Dash. Les deseamos lo mejor para estas fiestas y el año que viene. ¡Vamos por más! Sigamos consolidando esta buena dinámica de equipo.",
    jarriExtra: "Te esperamos por Buenos Aires en 2027 ;)",
    couponCode: "AMAZON $150 USD",
    leandroTitle: "🎄 ¡Felices fiestas, Lean!",
    leandroMessage: "¡Lean! Llegaste hace unos meses y en ese tiempo encontraste más bugs que algunos usuarios en un año. 😄 Gracias por esa mirada crítica que hace mejor a la app y contribuye al equipo. Estamos felices de que te hayas sumado. Descansá, disfrutá el aguinaldo y volvé con las mismas ganas de siempre. ¡Feliz 2027!"
  },

  // 1. WORDLE (5 letras, en mayúsculas, sin tildes)
  wordle: {
    title: "Wordle Dash",
    description: "Adiviná la palabra en menos de seis intentos.",
    solution: "DASHY",
    maxAttempts: 6,
    words: [
      { word: "ASADO", hint: "de un domingo en argentina.", only: ["stiven", "jarrison", "jesus"] },
      { word: "TANGO", hint: "Se baila de a dos, y una persona del equipo sabe." },
      { word: "PISTA", hint: "Cuando \"Cae el sol\" alguien fue a la ...", only: ["manu", "juan", "jarrison"] },
      { word: "LISTO", hint: "Alguien empieza su daily así", exclude: ["stiven"] },
      { word: "DASHY", hint: "el que nació este año" },
      { word: "DAILY", hint: "casi nunca está puntual" },
      { word: "PARCE", hint: "Así se dice en Medellín", exclude: ["stiven", "jesus", "jarrison"] },
      { word: "COPAS", hint: "El Azul y oro juntó muchas", exclude: ["juan"] }
    ]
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
