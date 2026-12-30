import { DifficultyLevel, MathExercise, MathTopic } from '../types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// ============================================================================
// 1. DIVISIONES (Reparto equitativo exacto e inexacto con residuo)
// ============================================================================
const DIVISION_CONTEXTS = [
  { item: 'canicas', group: 'bolsas', place: 'el salón de 4º' },
  { item: 'alebrijes', group: 'cajas', place: 'el taller de Coyoacán' },
  { item: 'lápices', group: 'estuches', place: 'la mochila de Antea' },
  { item: 'estampas', group: 'páginas', place: 'el álbum de México' },
  { item: 'galletas', group: 'charolas', place: 'la merienda escolar' },
  { item: 'fichas', group: 'equipos', place: 'el laboratorio' },
];

export function generateDivisionExercise(level: DifficultyLevel): MathExercise {
  const ctx = pick(DIVISION_CONTEXTS);

  if (level === 'basico') {
    const divisor = randInt(2, 6);
    const quotient = randInt(2, 6);
    const dividend = divisor * quotient;

    return {
      id: uid('div'),
      topic: 'division',
      level,
      title: 'Reparto equitativo exacto',
      contextTag: 'División exacta',
      prompt: `En ${ctx.place} hay ${dividend} ${ctx.item} para repartir en partes iguales en ${divisor} ${ctx.group}. ¿Cuántas ${ctx.item} caben en cada una?`,
      inputMode: 'number',
      visual: {
        kind: 'division',
        dividend,
        divisor,
        quotient,
        remainder: 0,
        itemName: ctx.item,
        groupName: ctx.group,
      },
      correctNumber: quotient,
      guidedSteps: [
        {
          title: 'Observa el total y los grupos',
          detail: `Tenemos ${dividend} ${ctx.item} y queremos hacer ${divisor} ${ctx.group} con la misma cantidad en cada uno.`,
          formula: `${dividend} ÷ ${divisor}`,
          visualStage: 0,
        },
        {
          title: 'Reparte una por una en partes iguales',
          detail: `Al repartir equitativamente entre ${divisor} ${ctx.group}, cada grupo recibe exactamente ${quotient} ${ctx.item}.`,
          formula: `${divisor} grupos de ${quotient}`,
          visualStage: 1,
        },
        {
          title: 'Comprueba multiplicando',
          detail: `No sobra nada (residuo 0), porque ${divisor} × ${quotient} = ${dividend}.`,
          formula: `${divisor} × ${quotient} = ${dividend}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Exacto! ${dividend} ÷ ${divisor} = ${quotient} sin que sobre nada.`,
    };
  }

  // Intermedio y Avanzado: Divisiones inexactas con residuo
  const divisor = level === 'intermedio' ? randInt(3, 6) : randInt(5, 8);
  const quotient = level === 'intermedio' ? randInt(3, 6) : randInt(5, 9);
  const remainder = randInt(1, divisor - 1);
  const dividend = divisor * quotient + remainder;

  return {
    id: uid('div'),
    topic: 'division',
    level,
    title: level === 'intermedio' ? 'Reparto con residuo' : 'División avanzada con residuo',
    contextTag: 'Cociente y residuo',
    prompt: `Reparte ${dividend} ${ctx.item} en ${divisor} ${ctx.group} iguales. ¿Cuánto toca a cada grupo (cociente) y cuántas sobran (residuo)?`,
    inputMode: 'quotient-remainder',
    visual: {
      kind: 'division',
      dividend,
      divisor,
      quotient,
      remainder,
      itemName: ctx.item,
      groupName: ctx.group,
    },
    correctQuotient: quotient,
    correctRemainder: remainder,
    guidedSteps: [
      {
        title: 'Busca el múltiplo más cercano sin pasarte',
        detail: `En la tabla del ${divisor}, el número más cercano a ${dividend} sin pasarse es ${divisor} × ${quotient} = ${divisor * quotient}.`,
        formula: `${divisor} × ${quotient} = ${divisor * quotient}`,
        visualStage: 1,
      },
      {
        title: 'Identifica lo que sobra (residuo)',
        detail: `Ya repartimos ${divisor * quotient} ${ctx.item}. Si al total (${dividend}) le restamos ${divisor * quotient}, sobran ${remainder} ${ctx.item} que no alcanzan para otra ronda completa.`,
        formula: `${dividend} − ${divisor * quotient} = ${remainder}`,
        visualStage: 2,
      },
      {
        title: 'Verifica la regla del reparto',
        detail: `El residuo (${remainder}) siempre debe ser menor que el divisor (${divisor}). Resultado: cociente ${quotient} y residuo ${remainder}.`,
        formula: `${divisor} × ${quotient} + ${remainder} = ${dividend}`,
        visualStage: 3,
      },
    ],
    celebrationNote: `¡Excelente reparto! ${dividend} ÷ ${divisor} da ${quotient} en cada grupo y sobran ${remainder}.`,
  };
}

// ============================================================================
// 2. INTRODUCCIÓN AL ÁLGEBRA (La Balanza en Equilibrio: □ -> x)
// ============================================================================
export function generateAlgebraExercise(level: DifficultyLevel): MathExercise {
  if (level === 'basico') {
    const unknownValue = randInt(2, 11);
    const constant = randInt(2, 9);
    const rightTotal = unknownValue + constant;
    const equationText = `${constant} + □ = ${rightTotal}`;

    return {
      id: uid('alg'),
      topic: 'algebra',
      level,
      title: 'La balanza y la caja misteriosa',
      contextTag: 'Equilibrio con □',
      prompt: `La balanza está en equilibrio perfecto: ${equationText}. ¿Cuánto vale la caja misteriosa □?`,
      inputMode: 'number',
      visual: {
        kind: 'algebra',
        symbol: '□',
        form: 'add',
        multiplier: 1,
        constant,
        rightTotal,
        unknownValue,
        equationText,
      },
      correctNumber: unknownValue,
      guidedSteps: [
        {
          title: 'Observa ambos platillos',
          detail: `En el platillo izquierdo está la caja misteriosa □ junto con ${constant} unidades. En el derecho hay ${rightTotal} unidades.`,
          formula: equationText,
          visualStage: 0,
        },
        {
          title: 'Regla de oro del equilibrio',
          detail: `Para dejar sola a la caja □, quitamos ${constant} unidades del platillo izquierdo… ¡y hacemos exactamente lo mismo en el derecho para que no se incline!`,
          formula: `${constant} + □ − ${constant} = ${rightTotal} − ${constant}`,
          visualStage: 1,
        },
        {
          title: 'Descubre el valor de la caja',
          detail: `Al restar ${rightTotal} − ${constant}, en el platillo derecho quedan ${unknownValue} unidades. Por lo tanto, □ = ${unknownValue}.`,
          formula: `□ = ${unknownValue}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Equilibrio perfecto! ${constant} + ${unknownValue} = ${rightTotal}.`,
    };
  }

  if (level === 'intermedio') {
    const isMul = Math.random() < 0.6;
    if (isMul) {
      const multiplier = randInt(2, 4);
      const unknownValue = randInt(3, 9);
      const rightTotal = multiplier * unknownValue;
      const equationText = `${multiplier} × □ = ${rightTotal}`;

      return {
        id: uid('alg'),
        topic: 'algebra',
        level,
        title: 'Varias cajas iguales en la balanza',
        contextTag: 'Multiplicación con □',
        prompt: `Hay ${multiplier} cajas misteriosas iguales en el platillo izquierdo equilibradas con ${rightTotal} unidades (${equationText}). ¿Cuánto pesa cada caja □?`,
        inputMode: 'number',
        visual: {
          kind: 'algebra',
          symbol: '□',
          form: 'mul',
          multiplier,
          constant: 0,
          rightTotal,
          unknownValue,
          equationText,
        },
        correctNumber: unknownValue,
        guidedSteps: [
          {
            title: 'Identifica las cajas repetidas',
            detail: `En la izquierda hay ${multiplier} cajas idénticas (□). Todas juntas pesan ${rightTotal}.`,
            formula: equationText,
            visualStage: 0,
          },
          {
            title: 'Divide ambos lados en grupos iguales',
            detail: `Si dividimos ambos platillos en ${multiplier} partes iguales, cada caja □ se empareja con una parte del lado derecho.`,
            formula: `${rightTotal} ÷ ${multiplier}`,
            visualStage: 2,
          },
          {
            title: 'Comprueba el equilibrio',
            detail: `Cada caja misteriosa vale ${unknownValue}, porque ${multiplier} × ${unknownValue} = ${rightTotal}.`,
            formula: `□ = ${unknownValue}`,
            visualStage: 3,
          },
        ],
        celebrationNote: `¡Muy bien! ${multiplier} cajas de ${unknownValue} pesan ${rightTotal}.`,
      };
    }

    // Resta en intermedio: □ - b = c
    const constant = randInt(3, 8);
    const rightTotal = randInt(4, 12);
    const unknownValue = rightTotal + constant;
    const equationText = `□ − ${constant} = ${rightTotal}`;

    return {
      id: uid('alg'),
      topic: 'algebra',
      level,
      title: 'Recupera el peso en la balanza',
      contextTag: 'Resta con □',
      prompt: `A una caja misteriosa le quitaron ${constant} y quedó en equilibrio con ${rightTotal} (${equationText}). ¿Cuánto valía □ originalmente?`,
      inputMode: 'number',
      visual: {
        kind: 'algebra',
        symbol: '□',
        form: 'sub',
        multiplier: 1,
        constant: -constant,
        rightTotal,
        unknownValue,
        equationText,
      },
      correctNumber: unknownValue,
      guidedSteps: [
        {
          title: 'Entiende qué falta',
          detail: `En el platillo izquierdo la caja tiene ${constant} menos (−${constant}), y se equilibra con ${rightTotal}.`,
          formula: equationText,
          visualStage: 0,
        },
        {
          title: 'Agrega lo mismo en ambos lados',
          detail: `Regla de oro: si devolvemos +${constant} al lado izquierdo para completar la caja, también sumamos +${constant} al lado derecho.`,
          formula: `□ = ${rightTotal} + ${constant}`,
          visualStage: 1,
        },
        {
          title: 'Resultado final',
          detail: `${rightTotal} + ${constant} = ${unknownValue}. Verificación: ${unknownValue} − ${constant} = ${rightTotal}.`,
          formula: `□ = ${unknownValue}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Exacto! Si devuelves ${constant} en ambos lados obtienes □ = ${unknownValue}.`,
    };
  }

  // Avanzado: Transición a la letra x (dos pasos: a*x + b = c)
  const multiplier = randInt(2, 3);
  const unknownValue = randInt(2, 8);
  const constant = randInt(2, 7);
  const rightTotal = multiplier * unknownValue + constant;
  const equationText = `${multiplier}x + ${constant} = ${rightTotal}`;

  return {
    id: uid('alg'),
    topic: 'algebra',
    level,
    title: 'Álgebra con incógnita x',
    contextTag: 'Dos pasos con x',
    prompt: `Ahora la caja misteriosa se llama x. Mantén la balanza equilibrada para resolver: ${equationText}. ¿Cuánto vale x?`,
    inputMode: 'number',
    visual: {
      kind: 'algebra',
      symbol: 'x',
      form: 'two-step',
      multiplier,
      constant,
      rightTotal,
      unknownValue,
      equationText,
    },
    correctNumber: unknownValue,
    guidedSteps: [
      {
        title: 'Paso 1: Quita las unidades sueltas en ambos lados',
        detail: `Restamos ${constant} en el platillo izquierdo y también ${constant} en el derecho para mantener el equilibrio.`,
        formula: `${multiplier}x = ${rightTotal} − ${constant} = ${rightTotal - constant}`,
        visualStage: 1,
      },
      {
        title: 'Paso 2: Reparte entre las x iguales',
        detail: `Ahora ${multiplier} cajas x pesan ${rightTotal - constant}. Dividimos ambos lados entre ${multiplier}.`,
        formula: `x = ${rightTotal - constant} ÷ ${multiplier}`,
        visualStage: 2,
      },
      {
        title: 'Paso 3: Verifica sustituyendo x',
        detail: `x = ${unknownValue}. Comprobación: ${multiplier} × ${unknownValue} + ${constant} = ${rightTotal}.`,
        formula: `x = ${unknownValue}`,
        visualStage: 3,
      },
    ],
    celebrationNote: `¡Nivel algebraico desbloqueado! x = ${unknownValue} mantiene la balanza en equilibrio.`,
  };
}

// ============================================================================
// 3. EXPONENTES Y POTENCIAS (Geometría Visual: Cuadrados y Cubos)
// ============================================================================
export function generateExponentsExercise(level: DifficultyLevel): MathExercise {
  if (level === 'basico') {
    const base = randInt(2, 6);
    const result = base * base;
    const expressionText = `${base}²`;

    return {
      id: uid('exp'),
      topic: 'exponents',
      level,
      title: 'Potencia al cuadrado',
      contextTag: 'Cuadrícula n × n',
      prompt: `Observa el cuadrado de ${base} filas por ${base} columnas. ¿Cuántos bloques forman ${expressionText} (${base} al cuadrado)?`,
      inputMode: 'number',
      visual: {
        kind: 'exponents',
        base,
        exponent: 2,
        result,
        askType: 'value',
        expressionText,
      },
      correctNumber: result,
      guidedSteps: [
        {
          title: '¿Por qué se llama "al cuadrado"?',
          detail: `El exponente 2 indica que multiplicamos la base (${base}) por sí misma dos veces, formando un cuadrado perfecto de lado ${base}.`,
          formula: `${base}² = ${base} × ${base}`,
          visualStage: 1,
        },
        {
          title: 'Cuenta fila por fila',
          detail: `Cada fila tiene ${base} bloques, y hay ${base} filas en total. ¡Cuidado! No es ${base} × 2, sino ${base} × ${base}.`,
          formula: `${Array(base).fill(base).join(' + ')} = ${result}`,
          visualStage: 2,
        },
        {
          title: 'Área total del cuadrado',
          detail: `En total el cuadrado tiene ${result} bloques.`,
          formula: `${base}² = ${result}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Brillante! ${base}² forma un cuadrado de ${base} × ${base} = ${result} bloques.`,
    };
  }

  if (level === 'intermedio') {
    const isCube = Math.random() < 0.55;
    if (isCube) {
      const base = pick([2, 3]);
      const result = base * base * base;
      const expressionText = `${base}³`;

      return {
        id: uid('exp'),
        topic: 'exponents',
        level,
        title: 'Potencia al cubo (volumen por capas)',
        contextTag: 'Cubo isométrico 3D',
        prompt: `Este cubo mide ${base} de largo, ${base} de ancho y ${base} capas de alto. ¿Cuántos cubitos forman ${expressionText} (${base} al cubo)?`,
        inputMode: 'number',
        visual: {
          kind: 'exponents',
          base,
          exponent: 3,
          result,
          askType: 'value',
          expressionText,
        },
        correctNumber: result,
        guidedSteps: [
          {
            title: 'Calcula primero una capa (la base)',
            detail: `Cada piso del cubo es un cuadrado de ${base} × ${base} = ${base * base} cubitos.`,
            formula: `1 capa = ${base} × ${base} = ${base * base}`,
            visualStage: 1,
          },
          {
            title: 'Apila las capas hacia arriba',
            detail: `Como el exponente es 3, apilamos ${base} capas iguales de ${base * base} cubitos cada una.`,
            formula: `${base * base} × ${base} = ${result}`,
            visualStage: 2,
          },
          {
            title: 'Volumen completo del cubo',
            detail: `Multiplicar la base 3 veces (${base} × ${base} × ${base}) da ${result}. ¡Por eso elevar a la 3 se llama "al cubo"!`,
            formula: `${base}³ = ${result}`,
            visualStage: 3,
          },
        ],
        celebrationNote: `¡Increíble visión 3D! ${base}³ = ${base} × ${base} × ${base} = ${result} cubitos.`,
      };
    }

    const base = randInt(7, 9);
    const result = base * base;
    const expressionText = `${base}²`;
    return {
      id: uid('exp'),
      topic: 'exponents',
      level,
      title: 'Cuadrados mayores',
      contextTag: 'Cuadrícula n × n',
      prompt: `Calcula el total de cuadros en una cuadrícula de ${base} × ${base}. ¿Cuánto es ${expressionText}?`,
      inputMode: 'number',
      visual: {
        kind: 'exponents',
        base,
        exponent: 2,
        result,
        askType: 'value',
        expressionText,
      },
      correctNumber: result,
      guidedSteps: [
        {
          title: 'Traduce la potencia a multiplicación',
          detail: `${base}² significa multiplicar ${base} por ${base}.`,
          formula: `${base}² = ${base} × ${base}`,
          visualStage: 1,
        },
        {
          title: 'Visualiza el arreglo',
          detail: `Son ${base} filas de ${base} cuadros cada una.`,
          formula: `${base} × ${base} = ${result}`,
          visualStage: 2,
        },
        {
          title: 'Resultado',
          detail: `El cuadrado completo contiene exactamente ${result} unidades.`,
          formula: `${base}² = ${result}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Súper! ${base}² = ${result}.`,
    };
  }

  // Avanzado: Cubo de 4 o descubrir la base a partir del cuadrado/cubo
  const mode = pick(['cube4', 'find-base', 'find-exp'] as const);
  if (mode === 'cube4') {
    return {
      id: uid('exp'),
      topic: 'exponents',
      level,
      title: 'Reto de volumen: 4 al cubo',
      contextTag: 'Cubo 4 × 4 × 4',
      prompt: `Un gran cubo de laboratorio tiene 4 cubitos de largo, 4 de ancho y 4 capas de alto. ¿Cuánto es 4³?`,
      inputMode: 'number',
      visual: {
        kind: 'exponents',
        base: 4,
        exponent: 3,
        result: 64,
        askType: 'value',
        expressionText: '4³',
      },
      correctNumber: 64,
      guidedSteps: [
        {
          title: 'Encuentra cuántos cubitos tiene un piso',
          detail: 'La base es un cuadrado de 4 × 4 = 16 cubitos.',
          formula: '4 × 4 = 16',
          visualStage: 1,
        },
        {
          title: 'Multiplica por las 4 capas de altura',
          detail: 'Si apilas 4 pisos de 16 cubitos cada uno: 16 + 16 = 32, y 32 + 32 = 64.',
          formula: '16 × 4 = 64',
          visualStage: 2,
        },
        {
          title: 'Volumen total',
          detail: '4³ = 4 × 4 × 4 = 64 cubitos.',
          formula: '4³ = 64',
          visualStage: 3,
        },
      ],
      celebrationNote: '¡Impresionante! 4³ = 64 cubitos en 4 capas de 16.',
    };
  }

  if (mode === 'find-base') {
    const base = randInt(4, 8);
    const result = base * base;
    return {
      id: uid('exp'),
      topic: 'exponents',
      level,
      title: 'Encuentra el lado del cuadrado',
      contextTag: 'Base oculta',
      prompt: `Un cuadrado perfecto tiene ${result} bloques en total (?² = ${result}). ¿Cuántos bloques mide cada lado?`,
      inputMode: 'number',
      visual: {
        kind: 'exponents',
        base,
        exponent: 2,
        result,
        askType: 'base',
        expressionText: `?² = ${result}`,
      },
      correctNumber: base,
      guidedSteps: [
        {
          title: 'Busca dos factores iguales',
          detail: `Necesitamos un número que multiplicado por sí mismo dé ${result}.`,
          formula: `? × ? = ${result}`,
          visualStage: 1,
        },
        {
          title: 'Mide el borde del cuadrado',
          detail: `Al formar un cuadrado con ${result} piezas, cada fila y cada columna tienen exactamente ${base} bloques.`,
          formula: `${base} × ${base} = ${result}`,
          visualStage: 2,
        },
        {
          title: 'Conclusión',
          detail: `La base es ${base}, porque ${base}² = ${result}.`,
          formula: `Base = ${base}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Genial! Descubriste que un cuadrado de ${result} tiene lado ${base}.`,
    };
  }

  // find-exp
  const base = pick([2, 3]);
  const exponent: 2 | 3 = pick([2, 3]);
  const result = Math.pow(base, exponent);
  return {
    id: uid('exp'),
    topic: 'exponents',
    level,
    title: '¿Cuadrado o Cubo?',
    contextTag: 'Descubre el exponente',
    prompt: `Observa la figura construida con base ${base} que suma ${result} bloques en total (${base}^? = ${result}). ¿Cuál es el exponente?`,
    inputMode: 'number',
    visual: {
      kind: 'exponents',
      base,
      exponent,
      result,
      askType: 'exponent',
      expressionText: `${base}^? = ${result}`,
    },
    correctNumber: exponent,
    guidedSteps: [
      {
        title: 'Cuenta cuántas veces se multiplica la base',
        detail:
          exponent === 2
            ? `La figura es plana (un cuadrado): ${base} × ${base} = ${result}.`
            : `La figura tiene volumen (un cubo de ${base} capas): ${base} × ${base} × ${base} = ${result}.`,
        formula:
          exponent === 2
            ? `${base} × ${base} = ${result}`
            : `${base} × ${base} × ${base} = ${result}`,
        visualStage: 2,
      },
      {
        title: 'Identifica el exponente',
        detail: `Como el ${base} aparece ${exponent} veces multiplicándose, el exponente es ${exponent}.`,
        formula: `${base}${exponent === 2 ? '²' : '³'} = ${result}`,
        visualStage: 3,
      },
    ],
    celebrationNote: `¡Correcto! ${base}${exponent === 2 ? '²' : '³'} = ${result}.`,
  };
}

// ============================================================================
// 4. FRACCIONES (Tiras horizontales, recta numérica, equivalencia y operaciones)
// ============================================================================
export function generateFractionsExercise(level: DifficultyLevel): MathExercise {
  if (level === 'basico') {
    const sub = pick(['compare', 'equivalence', 'add-same', 'sub-same'] as const);

    if (sub === 'compare') {
      const pairs: [number, number][] = [
        [3, 6],
        [2, 5],
        [4, 8],
        [3, 5],
        [2, 4],
      ];
      const [smallDen, bigDen] = pick(pairs);
      const flip = Math.random() < 0.5;
      const den1 = flip ? bigDen : smallDen;
      const den2 = flip ? smallDen : bigDen;
      const largerStr = `1/${smallDen}`;
      const options = [`1/${den1}`, `1/${den2}`, 'Son iguales'];
      const correctOptionIndex = options.indexOf(largerStr);

      return {
        id: uid('frac'),
        topic: 'fractions',
        level,
        title: 'Compara tiras de fracciones',
        contextTag: 'Denominador y tamaño',
        prompt: `Compara las tiras de 1/${den1} y 1/${den2} del mismo entero. ¿Cuál pedazo es MÁS GRANDE?`,
        inputMode: 'multiple-choice',
        options,
        correctOptionIndex,
        visual: {
          kind: 'fractions',
          subtype: 'compare',
          num1: 1,
          den1,
          num2: 1,
          den2,
          resultNum: 1,
          resultDen: smallDen,
          showNumberLine: true,
        },
        guidedSteps: [
          {
            title: 'Piensa en el entero partido en pedazos',
            detail: `En 1/${smallDen} el listón se corta en ${smallDen} partes iguales; en 1/${bigDen} el mismo listón se corta en ${bigDen} partes.`,
            formula: `${smallDen} cortes vs. ${bigDen} cortes`,
            visualStage: 1,
          },
          {
            title: 'Regla visual del denominador',
            detail: `Entre MÁS grande es el denominador, en más pedazos se corta el entero, así que cada pedazo resulta MÁS PEQUEÑO.`,
            formula: `1/${smallDen} > 1/${bigDen}`,
            visualStage: 2,
          },
          {
            title: 'Confírmalo en la recta numérica',
            detail: `En la recta del 0 al 1, el punto 1/${smallDen} llega más lejos que 1/${bigDen}.`,
            formula: `Mayor: 1/${smallDen}`,
            visualStage: 3,
          },
        ],
        celebrationNote: `¡Súper observación! A menor denominador, el pedazo del entero es más grande.`,
      };
    }

    if (sub === 'equivalence') {
      const cases = [
        { n1: 1, d1: 2, mult: 2 },
        { n1: 1, d1: 2, mult: 3 },
        { n1: 1, d1: 2, mult: 4 },
        { n1: 1, d1: 3, mult: 2 },
        { n1: 2, d1: 3, mult: 2 },
        { n1: 3, d1: 4, mult: 2 },
        { n1: 1, d1: 4, mult: 2 },
      ];
      const c = pick(cases);
      const targetDen = c.d1 * c.mult;
      const targetNum = c.n1 * c.mult;

      return {
        id: uid('frac'),
        topic: 'fractions',
        level,
        title: 'Descubre la fracción equivalente',
        contextTag: 'Tiras encimadas',
        prompt: `Compara las dos tiras alineadas: ${c.n1}/${c.d1} cubre exactamente la misma longitud que ?/${targetDen}. ¿Qué numerador completa la equivalencia?`,
        inputMode: 'number',
        correctNumber: targetNum,
        visual: {
          kind: 'fractions',
          subtype: 'equivalence',
          num1: c.n1,
          den1: c.d1,
          num2: targetNum,
          den2: targetDen,
          resultNum: targetNum,
          resultDen: targetDen,
          showNumberLine: true,
        },
        guidedSteps: [
          {
            title: 'Encima las dos tiras',
            detail: `Cada pedazo de 1/${c.d1} se parte en ${c.mult} pedacitos más chicos para obtener ${targetDen} partes en el entero.`,
            formula: `${c.d1} × ${c.mult} = ${targetDen}`,
            visualStage: 1,
          },
          {
            title: 'Cuenta los pedacitos coloreados',
            detail: `Como tomamos ${c.n1} partes de arriba y cada una contiene ${c.mult} de abajo, en total cubrimos ${c.n1} × ${c.mult} = ${targetNum} pedazos.`,
            formula: `${c.n1}/${c.d1} = ${targetNum}/${targetDen}`,
            visualStage: 2,
          },
          {
            title: 'Mismo lugar en la recta',
            detail: `Ambas fracciones representan el mismo tamaño y caen en el mismo punto de la recta numérica.`,
            formula: `Numerador = ${targetNum}`,
            visualStage: 3,
          },
        ],
        celebrationNote: `¡Exacto! ${c.n1}/${c.d1} y ${targetNum}/${targetDen} miden exactamente lo mismo.`,
      };
    }

    if (sub === 'add-same') {
      const den = pick([4, 5, 6, 8]);
      const n1 = randInt(1, Math.floor(den / 2));
      const n2 = randInt(1, den - n1);
      const sumNum = n1 + n2;

      return {
        id: uid('frac'),
        topic: 'fractions',
        level,
        title: 'Suma con el mismo denominador',
        contextTag: 'Conserva el apellido',
        prompt: `Une los pedazos en la tira: ¿cuánto es ${n1}/${den} + ${n2}/${den}?`,
        inputMode: 'fraction',
        correctFraction: { num: sumNum, den },
        visual: {
          kind: 'fractions',
          subtype: 'add-same',
          num1: n1,
          den1: den,
          num2: n2,
          den2: den,
          commonDen: den,
          resultNum: sumNum,
          resultDen: den,
          showNumberLine: true,
        },
        guidedSteps: [
          {
            title: 'Mismo tamaño, mismo "apellido"',
            detail: `Todas las piezas son de tamaño 1/${den}. Por eso el denominador (${den}) NO se suma: solo indica el tamaño del pedazo.`,
            formula: `Denominador = ${den}`,
            visualStage: 1,
          },
          {
            title: 'Suma solo los numeradores',
            detail: `Juntamos ${n1} pedazos azules y ${n2} pedazos verdes en la misma tira: ${n1} + ${n2} = ${sumNum}.`,
            formula: `${n1}/${den} + ${n2}/${den} = ${sumNum}/${den}`,
            visualStage: 2,
          },
          {
            title: 'Resultado visual',
            detail: `En total cubrimos ${sumNum} de las ${den} partes del entero: ${sumNum}/${den}.`,
            formula: `${sumNum}/${den}`,
            visualStage: 3,
          },
        ],
        celebrationNote: `¡Genial! Conservaste el apellido (${den}) y sumaste los pedazos: ${sumNum}/${den}.`,
      };
    }

    // sub-same
    const den = pick([4, 5, 6, 8]);
    const n1 = randInt(3, den);
    const n2 = randInt(1, n1 - 1);
    const diffNum = n1 - n2;

    return {
      id: uid('frac'),
      topic: 'fractions',
      level,
      title: 'Resta con el mismo denominador',
      contextTag: 'Conserva el apellido',
      prompt: `Tienes ${n1}/${den} de una tira y quitas ${n2}/${den}. ¿Qué fracción queda?`,
      inputMode: 'fraction',
      correctFraction: { num: diffNum, den },
      visual: {
        kind: 'fractions',
        subtype: 'sub-same',
        num1: n1,
        den1: den,
        num2: n2,
        den2: den,
        commonDen: den,
        resultNum: diffNum,
        resultDen: den,
        showNumberLine: true,
      },
      guidedSteps: [
        {
          title: 'Conserva el denominador',
          detail: `Seguimos trabajando con pedazos del mismo tamaño (1/${den}), así que el apellido ${den} se mantiene.`,
          formula: `Denominador = ${den}`,
          visualStage: 1,
        },
        {
          title: 'Quita los pedazos tachados',
          detail: `A ${n1} pedazos les quitamos ${n2}: ${n1} − ${n2} = ${diffNum}.`,
          formula: `${n1}/${den} − ${n2}/${den} = ${diffNum}/${den}`,
          visualStage: 2,
        },
        {
          title: 'Resultado final',
          detail: `Quedan ${diffNum}/${den} de la tira.`,
          formula: `${diffNum}/${den}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Muy bien! ${n1}/${den} − ${n2}/${den} = ${diffNum}/${den}.`,
    };
  }

  if (level === 'intermedio') {
    const cases = [
      { subtype: 'add-diff' as const, n1: 1, d1: 2, n2: 1, d2: 4 },
      { subtype: 'add-diff' as const, n1: 1, d1: 3, n2: 1, d2: 6 },
      { subtype: 'add-diff' as const, n1: 1, d1: 2, n2: 1, d2: 3 },
      { subtype: 'add-diff' as const, n1: 1, d1: 4, n2: 1, d2: 3 },
      { subtype: 'sub-diff' as const, n1: 3, d1: 4, n2: 1, d2: 2 },
      { subtype: 'sub-diff' as const, n1: 2, d1: 3, n2: 1, d2: 6 },
      { subtype: 'sub-diff' as const, n1: 1, d1: 2, n2: 1, d2: 3 },
      { subtype: 'sub-diff' as const, n1: 2, d1: 3, n2: 1, d2: 4 },
    ];
    const c = pick(cases);
    const commonDen = lcm(c.d1, c.d2);
    const eq1 = c.n1 * (commonDen / c.d1);
    const eq2 = c.n2 * (commonDen / c.d2);
    const rawNum = c.subtype === 'add-diff' ? eq1 + eq2 : eq1 - eq2;
    const opSymbol = c.subtype === 'add-diff' ? '+' : '−';

    // Carita feliz cross-product demonstration
    const crossDen = c.d1 * c.d2;
    const cross1 = c.n1 * c.d2;
    const cross2 = c.n2 * c.d1;
    const crossNum = c.subtype === 'add-diff' ? cross1 + cross2 : cross1 - cross2;

    return {
      id: uid('frac'),
      topic: 'fractions',
      level,
      title:
        c.subtype === 'add-diff'
          ? 'Suma con diferente denominador'
          : 'Resta con diferente denominador',
      contextTag: 'Tiras al mismo tamaño',
      prompt: `Primero observa cómo convertir las tiras al mismo tamaño y calcula: ${c.n1}/${c.d1} ${opSymbol} ${c.n2}/${c.d2}`,
      inputMode: 'fraction',
      correctFraction: { num: rawNum, den: commonDen },
      visual: {
        kind: 'fractions',
        subtype: c.subtype,
        num1: c.n1,
        den1: c.d1,
        num2: c.n2,
        den2: c.d2,
        commonDen,
        resultNum: rawNum,
        resultDen: commonDen,
        showNumberLine: true,
      },
      guidedSteps: [
        {
          title: 'Paso 1: Convierte las tiras al mismo tamaño',
          detail: `No podemos sumar o restar pedazos de diferente tamaño. Subdividimos ambas tiras en ${commonDen} partes iguales: ${c.n1}/${c.d1} = ${eq1}/${commonDen} y ${c.n2}/${c.d2} = ${eq2}/${commonDen}.`,
          formula: `${eq1}/${commonDen} ${opSymbol} ${eq2}/${commonDen}`,
          visualStage: 1,
        },
        {
          title: 'Paso 2: Opera con pedazos iguales',
          detail: `Ahora que ambas tiras tienen el mismo apellido (${commonDen}), hacemos ${eq1} ${opSymbol} ${eq2} = ${rawNum}.`,
          formula: `${rawNum}/${commonDen}`,
          visualStage: 2,
        },
        {
          title: 'Conexión con la "carita feliz" (algoritmo cruzado)',
          detail: `Multiplicando cruzado funciona por la misma razón: (${c.n1}×${c.d2} ${opSymbol} ${c.n2}×${c.d1}) / (${c.d1}×${c.d2}) = ${crossNum}/${crossDen}, que equivale a ${rawNum}/${commonDen}.`,
          formula: `${rawNum}/${commonDen}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Excelente! Al llevar las tiras a /${commonDen}, el resultado es ${rawNum}/${commonDen}.`,
    };
  }

  // Avanzado: Multiplicación como "de" y División como "¿cuántas veces cabe?"
  const isMultiply = Math.random() < 0.5;
  if (isMultiply) {
    const cases = [
      { n1: 1, d1: 2, n2: 1, d2: 4, label: 'la mitad de un cuarto' },
      { n1: 1, d1: 2, n2: 1, d2: 3, label: 'la mitad de un tercio' },
      { n1: 1, d1: 3, n2: 1, d2: 4, label: 'un tercio de un cuarto' },
      { n1: 1, d1: 2, n2: 3, d2: 4, label: 'la mitad de tres cuartos' },
      { n1: 2, d1: 3, n2: 1, d2: 2, label: 'dos tercios de un medio' },
      { n1: 2, d1: 3, n2: 1, d2: 4, label: 'dos tercios de un cuarto' },
    ];
    const c = pick(cases);
    const rNum = c.n1 * c.n2;
    const rDen = c.d1 * c.d2;

    return {
      id: uid('frac'),
      topic: 'fractions',
      level,
      title: 'Multiplicación de fracciones como "de"',
      contextTag: 'Parte de una parte',
      prompt: `Multiplicar fracciones significa tomar una parte "de" otra. ¿Cuánto es ${c.label} (${c.n1}/${c.d1} × ${c.n2}/${c.d2})?`,
      inputMode: 'fraction',
      correctFraction: { num: rNum, den: rDen },
      visual: {
        kind: 'fractions',
        subtype: 'multiply',
        num1: c.n1,
        den1: c.d1,
        num2: c.n2,
        den2: c.d2,
        resultNum: rNum,
        resultDen: rDen,
      },
      guidedSteps: [
        {
          title: 'Paso 1: Dibuja la segunda fracción',
          detail: `Primero coloreamos ${c.n2}/${c.d2} del rectángulo completo.`,
          formula: `${c.n2}/${c.d2}`,
          visualStage: 1,
        },
        {
          title: 'Paso 2: Toma la fracción "de" esa parte',
          detail: `Cortamos horizontalmente en ${c.d1} filas y tomamos ${c.n1}. El entero queda dividido en ${c.d1} × ${c.d2} = ${rDen} cuadritos, y la zona doble tiene ${c.n1} × ${c.n2} = ${rNum}.`,
          formula: `(${c.n1} × ${c.n2}) / (${c.d1} × ${c.d2}) = ${rNum}/${rDen}`,
          visualStage: 2,
        },
        {
          title: 'Por eso se multiplica directo',
          detail: `Numerador por numerador (${rNum}) y denominador por denominador (${rDen}).`,
          formula: `${rNum}/${rDen}`,
          visualStage: 3,
        },
      ],
      celebrationNote: `¡Fantástico! ${c.n1}/${c.d1} de ${c.n2}/${c.d2} equivale a ${rNum}/${rDen}.`,
    };
  }

  // División de fracciones como "¿cuántas veces cabe?"
  const divCases = [
    { n1: 1, d1: 1, n2: 1, d2: 4, ans: 4, text: '1 entero ÷ 1/4' },
    { n1: 1, d1: 2, n2: 1, d2: 4, ans: 2, text: '1/2 ÷ 1/4' },
    { n1: 3, d1: 4, n2: 1, d2: 4, ans: 3, text: '3/4 ÷ 1/4' },
    { n1: 1, d1: 1, n2: 1, d2: 3, ans: 3, text: '1 entero ÷ 1/3' },
    { n1: 2, d1: 3, n2: 1, d2: 6, ans: 4, text: '2/3 ÷ 1/6' },
    { n1: 1, d1: 2, n2: 1, d2: 6, ans: 3, text: '1/2 ÷ 1/6' },
  ];
  const dc = pick(divCases);

  return {
    id: uid('frac'),
    topic: 'fractions',
    level,
    title: 'División de fracciones: ¿cuántas veces cabe?',
    contextTag: 'Medición con tiras',
    prompt: `Usa las tiras para medir: ¿cuántas veces cabe ${dc.n2}/${dc.d2} dentro de ${dc.n1 === 1 && dc.d1 === 1 ? '1 entero' : `${dc.n1}/${dc.d1}`}? (${dc.text})`,
    inputMode: 'number',
    correctNumber: dc.ans,
    visual: {
      kind: 'fractions',
      subtype: 'divide',
      num1: dc.n1,
      den1: dc.d1,
      num2: dc.n2,
      den2: dc.d2,
      commonDen: dc.d2,
      resultNum: dc.ans,
      resultDen: 1,
    },
    guidedSteps: [
      {
        title: 'Paso 1: Mide con la tira pequeña',
        detail: `Colocamos copias de ${dc.n2}/${dc.d2} una tras otra debajo de ${dc.n1 === 1 && dc.d1 === 1 ? '1 entero' : `${dc.n1}/${dc.d1}`}.`,
        formula: `¿Cuántos de ${dc.n2}/${dc.d2} caben?`,
        visualStage: 1,
      },
      {
        title: 'Paso 2: Cuenta los saltos exactos',
        detail: `Caben exactamente ${dc.ans} tiras de ${dc.n2}/${dc.d2} sin que falte ni sobre nada.`,
        formula: `Caben ${dc.ans} veces`,
        visualStage: 2,
      },
      {
        title: 'Conexión con invertir y multiplicar',
        detail: `Por eso dividir entre ${dc.n2}/${dc.d2} es igual a multiplicar por ${dc.d2}/${dc.n2}: (${dc.n1}/${dc.d1}) × (${dc.d2}/${dc.n2}) = ${dc.ans}.`,
        formula: `${dc.text} = ${dc.ans}`,
        visualStage: 3,
      },
    ],
    celebrationNote: `¡Exacto! ${dc.n2}/${dc.d2} cabe exactamente ${dc.ans} veces.`,
  };
}

export function generateMathExercise(topic: MathTopic, level: DifficultyLevel): MathExercise {
  switch (topic) {
    case 'division':
      return generateDivisionExercise(level);
    case 'algebra':
      return generateAlgebraExercise(level);
    case 'exponents':
      return generateExponentsExercise(level);
    case 'fractions':
      return generateFractionsExercise(level);
  }
}

export function checkFractionEquivalence(
  userNum: number,
  userDen: number,
  targetNum: number,
  targetDen: number
): boolean {
  if (userDen === 0 || targetDen === 0) return false;
  return userNum * targetDen === targetNum * userDen;
}
