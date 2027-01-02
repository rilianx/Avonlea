# Una mañana en Tejas Verdes

No pasa nada extraordinario: Ana duerme, Matthew ordeña, Marilla prende la estufa; se dan los buenos días, desayunan los
tres, y cada uno se va a lo suyo. Nueve escenas, unos dos minutos y medio.

Está contada a lo Takahata:

- **Un plano por momento**, general y a la altura de la gente: `#cam:general:<quién>:normal:fija`. No se corta para
  mostrar a quien habla: el desayuno entero es un solo cuadro.
- **La cámara no sigue a nadie** (`fija`): si alguien se va, queda la pieza sola.
- **Los silencios duran** (`#sosten:<segundos>`): dicha la línea, el cuadro se queda y se ve a la gente en lo suyo.
- **Desde dónde** lo dice el guion (`desde_mantequera`, `desde_sofa`, `desde_ventana_este`), elegido mirando cada cuadro:
  al final, desde la ventana del este, se ve a Ana venir por la del oeste y entrar por la puerta.

Para grabarla: `node tools/mundo/escena.js --situacion una_manana --paso 0.05 --salida tools/cuerpo/escenas/manana.js`.
