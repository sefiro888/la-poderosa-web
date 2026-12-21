# Prompts para las ilustraciones de La Poderosa Lab Atelier

Pega SIEMPRE el bloque de estilo al final de cada prompt. Así todas las piezas salen con la misma mano.

## Bloque de estilo (común)

```
Style: hyper-detailed antique engraving illustration with soft sepia watercolor wash, warm linen beige, charcoal grey and aged brass palette, realistic fabric and metal textures, soft daylight from top left, single isolated object centered with generous margin, pure white background (#FFFFFF), no text, no letters, no logo, no floor shadow, no border, ultra high resolution
```

Formato recomendado: 1536 x 1024 (horizontal) o 1024 x 1536 (vertical). Fondo blanco puro: después se recorta a transparente.

## Prompts por pieza

**1 · Plancha de sastre y jamón de sastre**
```
An antique cast-iron tailor's pressing iron with a brass handle resting on a tailor's ham (oval pressing cushion) covered in grey wool, a small piece of folded charcoal wool cloth beside it, tiny wisps of steam.
```

**2 · Percha con chaqueta de lino**
```
A turned wooden coat hanger with a half-finished linen jacket hanging from it, visible basting stitches in cream thread on the lapel, chalk marks on the sleeve, one brass pin in the collar, a measuring tape draped over the shoulder.
```

**3 · Carretes de hilo y botones**
```
A small brass dish filled with mother-of-pearl and brass buttons, next to three wooden thread spools in cream, ochre and charcoal, a loose thread curling away, a thimble in the corner.
```

**4 · Avarca menorquina**
```
A traditional Menorcan avarca sandal in natural tan leather with the characteristic crossed straps and rubber tire sole, lying on a piece of raw linen with a threaded needle beside it.
```

**5 · Muro de piedra seca y cinta métrica**
```
A short section of Menorcan dry-stone wall (pedra en sec) in warm limestone, a measuring tape wound loosely around the top stones, a sprig of wild olive growing between the rocks.
```

**6 · Rama de olivo con aguja**
```
A branch of olive with silvery-green leaves and two small olives, a long steel needle threaded with cream thread passing through one of the leaves as if sewing it, the thread trailing in a loose loop.
```

**7 · Pantalón de sastre doblado**
```
A pair of tailored high-waist wool trousers neatly folded, charcoal herringbone fabric, visible pleats, brass button on the waistband, brass-tipped braces (suspenders) laid on top, a tailor's chalk triangle beside them.
```

**8 · Cartel/rótulo de la tienda (opcional)**
```
The facade of a small Mediterranean tailoring atelier with a whitewashed wall, a tall arched wooden door painted deep green, a brass door handle, a window with a mannequin wearing a linen jacket, a terracotta pot with rosemary on the step.
```

## Para quitar el fondo blanco

- Canva: Editar imagen > Quitar fondo, y descargar en PNG con fondo transparente.
- O dímelo y las recorto yo directamente en el proyecto (hay que dejarlas en una carpeta, por ejemplo `assets/ilustraciones/`).
- Truco CSS sin recortar: sobre fondos claros se puede usar `mix-blend-mode: multiply` y el blanco desaparece solo.

## Si la IA te devuelve algo que no encaja

Añade al final: `Avoid: photorealistic CGI look, neon colors, plastic shine, cartoon style, anime, extra objects, any text.`
