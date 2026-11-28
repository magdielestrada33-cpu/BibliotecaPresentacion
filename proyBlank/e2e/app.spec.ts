import { expect, test } from '@playwright/test';
test('muestra el formulario de acceso de la biblioteca', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('INICIAR SESIÓN CON:')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ingresar' })).toBeVisible();
});
