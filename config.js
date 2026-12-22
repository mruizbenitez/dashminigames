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
      "El que llegó primero, se anota primero.",
      "Las raíces van primero, las hojas nuevas al final.",
      "¿First in First Written?",
      "Desde el primer commit al último."
    ],
    // Se muestra siempre debajo de la pista
    teamNote: "Esto no se resuelve sin el equipo: compartan todos su número y piensen juntos lo que falta.",
    title: "🎁 ¡Disfrutá tu Gift Card de Amazon de $150 USD!",
    message: "¡Gracias por tu trabajo este año! Les deseamos lo mejor para estas fiestas y el año que viene. Sigamos consolidando este gran equipo.",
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
      { word: "DAILY", hint: "A veces empieza en punto" },
      { word: "PARCE", hint: "Así se dice en Medellín", exclude: ["stiven", "jesus", "jarrison"] },
      { word: "COPAS", hint: "El Azul y oro juntó muchas", exclude: ["juan"] }
    ]
  },

  // 2. CONNECTIONS (pool de grupos: elige 4 elegibles al azar por jugador)
  connections: {
    title: "Connections",
    description: "Agrupá las 16 palabras en 4 categorías de 4.",
    maxMistakes: 4,
    groups: [
      {
        category: "COSAS QUE SE DICEN EN LA DAILY",
        color: "#F9DF6D",
        textColor: "#1B2430",
        words: ["MUTEADO", "CORTA", "PANTALLA", "EMPECEMOS"]
      },
      {
        category: "FEATURES QUE SALIERON ESTE AÑO",
        color: "#A0C35A",
        textColor: "#1B2430",
        words: ["MCP", "DASHY", "D&C", "OVERVIEW"]
      },
      {
        category: "LADO ARGENTINO DEL EQUIPO",
        color: "#B0C4EF",
        textColor: "#1B2430",
        words: ["MATE", "ASADO", "TANGO", "ALFAJOR"],
        only: ["stiven", "jesus", "jarrison"]
      },
      {
        category: "LADO COLOMBIANO DEL EQUIPO",
        color: "#BA81C5",
        textColor: "#FFFFFF",
        words: ["AREPA", "TINTO", "PARCE", "AJIACO"],
        only: ["manu", "daher", "juan", "leandro"]
      },
      {
        category: "RELACIONADAS A JESÚS",
        color: "#F9DF6D",
        textColor: "#1B2430",
        words: ["DOJO", "BACKEND", "WOLVERINE", "KARATE"]
      },
      {
        category: "RELACIONADAS A DAHER",
        color: "#A0C35A",
        textColor: "#1B2430",
        words: ["AUTO", "ETL", "DB", "USA"]
      },
      {
        category: "RELACIONADAS A JARRI",
        color: "#B0C4EF",
        textColor: "#1B2430",
        words: ["TALA", "MERGE", "VIAJE", "FRONTEND"]
      },
      {
        category: "RELACIONADO A JUAN",
        color: "#BA81C5",
        textColor: "#FFFFFF",
        words: ["ROMAN", "BOMBONERA", "XENEIZE", "COPAS"],
        exclude: ["juan"]
      }
    ]
  },

  // 3. STRANDS (6 columnas x 8 filas = 48 celdas, con diagonales)
  strands: {
    title: "Strands",
    description: "Encontrá las palabras escondidas.",
    theme: "Alteregos semanales",
    hintText: "Deslizá por letras adyacentes (8 direcciones). Al soltar se valida automáticamente.",
    spangram: "VIERNESDEFILTROS",
    grid: [
      ["P", "V", "E", "E", "T", "O"],
      ["E", "I", "R", "L", "G", "B"],
      ["R", "E", "N", "U", "E", "I"],
      ["E", "D", "S", "C", "A", "P"],
      ["Z", "E", "I", "N", "E", "J"],
      ["O", "F", "L", "C", "O", "O"],
      ["S", "T", "R", "O", "M", "I"],
      ["O", "S", "O", "Z", "B", "E"]
    ],
    // Caminos verificados [fila, columna] para validación y pistas
    solutions: [
      {
        word: "PEREZOSO",
        isSpangram: false,
        path: [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0]]
      },
      {
        word: "BIGOTE",
        isSpangram: false,
        path: [[1,5],[2,5],[1,4],[0,5],[0,4],[0,3]]
      },
      {
        word: "ZOMBIE",
        isSpangram: false,
        path: [[7,3],[6,3],[6,4],[7,4],[6,5],[7,5]]
      },
      {
        word: "CONEJO",
        isSpangram: false,
        path: [[5,3],[5,4],[4,3],[4,4],[4,5],[5,5]]
      },
      {
        word: "PELUCA",
        isSpangram: false,
        path: [[3,5],[2,4],[1,3],[2,3],[3,3],[3,4]]
      },
      {
        word: "VIERNESDEFILTROS",
        isSpangram: true,
        path: [[0,1],[1,1],[0,2],[1,2],[2,2],[2,1],[3,2],[3,1],[4,1],[5,1],[4,2],[5,2],[6,1],[6,2],[7,2],[7,1]]
      }
    ]
  }
};
