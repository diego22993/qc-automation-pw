# Plantilla de reporte de pruebas

Copia esta plantilla en la descripción de un Pull Request, issue o entrega y reemplaza los textos entre corchetes. Elimina las secciones que no correspondan.

## Título

[Nombre breve y descriptivo de la automatización o funcionalidad]

## Historia de Usuario

[Nombre de la historia y enlace]

## Resumen

[Describe brevemente qué funcionalidad se probó, qué se automatizó y cuál es el alcance.]

La cobertura incluye:

- [Caso, flujo o comportamiento validado]
- [Caso, flujo o comportamiento validado]
- [Caso, flujo o comportamiento validado]

## Resultado

- **[Comando de pruebas]:** [cantidad de pruebas aprobadas/fallidas/omitidas].
- **[Verificación adicional, por ejemplo type-check o lint]:** [resultado].
- **Reporte:** [ubicación, enlace o instrucción para abrirlo].

## Observaciones

- **Endpoint o flujo:** `[método y ruta, si aplica]` — [breve descripción de su comportamiento].
- [Aclaraciones sobre mocks, datos de prueba o validaciones relevantes].
- [Dependencias o configuración necesaria para ejecutar las pruebas].
- [Fallas conocidas, limitaciones o aclaraciones; indicar si son ajenas a este cambio].
- [Adjunta capturas o evidencia si corresponde].
