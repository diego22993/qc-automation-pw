# TP final SauceDemo

## Ejecución
    npm ci
    npx playwright install chromium
    npx playwright test tests/saucedemo --project=chromium

Solo redes sociales: `npx playwright test --grep "@social"`
Solo checkout: `npx playwright test --grep "@checkout"`

## Reporte
- Local: `npx playwright show-report`
- CI: en el Pull Request → Checks → Playwright Tests → Summary → Artifacts → descargar `playwright-report` y abrir `index.html`. Se publica aunque falle algún test.

## Repetibilidad
- Cada escenario del JSON tiene su combinación fija de productos y datos de cliente, y se ejecutan en orden. No hay datos aleatorios.
- Para agregar una compra se agrega un objeto al JSON, sin editar el test.
- Los tests de redes sociales interceptan los sitios externos, así que no dependen de que X, Facebook o LinkedIn estén disponibles.
- No hay contraseñas ni secretos: `standard_user` es la credencial pública de demo de SauceDemo.