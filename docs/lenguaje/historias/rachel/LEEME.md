# La Sra. Rachel Lynde se horroriza (cap. 9)

Dos semanas después de que deciden quedársela, la Sra. Lynde viene a conocer a Ana. Marilla la recibe en la cocina y
toman té; Ana, que juntaba flores en la huerta, entra corriendo; la Sra. Lynde se burla de su pelo y sus pecas, y Ana
estalla («¡La odio!»). Ana huye a su pieza a llorar boca abajo; la Sra. Lynde se va ofendida; Marilla sube y le dice que
tendrá que pedirle perdón. Ana no quiere. (El perdón es el cap. 10: otra historia.)

- `historia.ts`: los encargos (la visita, el té, las flores, la huida, la salida, Marilla que sube) y el orden.
- `escenas.yarn`: las seis escenas. Los actos marcan el cuerpo: `#ofender`, `#escandalizarse`, `#reprochar`, `#negarse`.
- Verbos nuevos (comunes): `tomar_te` (de a dos), `juntar_flores`, `llorar_en_la_cama`, `sentarse_en_la_cama`, `huir_a_llorar`.
- La cámara: `#intencion:` y `#cam:` en cada momento, y tres `#corte` (las dos ya sentadas; Ana en la puerta; la pieza).
- Persona nueva: `lynde`.

Para verla animada: `node tools/mundo/escena.js --situacion rachel_se_horroriza --paso 0.05 --salida tools/cuerpo/escenas/rachel.js`
y abrir `tools/cuerpo/escena.html?escena=rachel`.
