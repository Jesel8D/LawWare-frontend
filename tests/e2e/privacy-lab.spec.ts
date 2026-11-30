import { expect, test } from '@playwright/test';

test.skip(process.env.LAWWARE_RUN_PRIVACY_E2E !== '1', 'Requiere backend y base desechable de Privacy');
test('registra presentación y decisiones y las recupera al recargar', async ({ page }) => {
  await page.goto('/cuenta/aviso');
  await expect(page.getByText('AVISO SINTÉTICO DE LABORATORIO')).toBeVisible();
  await expect(page.getByText('INTEGRAL · versión 0-lab')).toBeVisible();
  await expect(page.getByText('2. Finalidad sintética A')).toBeVisible();
  await page.goto('/registro');
  await page.getByRole('button', { name:'Iniciar y presentar aviso' }).click();
  await expect(page.getByText('La presentación se registró; eso no significa lectura ni aceptación.')).toBeVisible();
  const first=page.getByRole('group', { name:'2. Finalidad sintética A' });
  const second=page.getByRole('group', { name:'3. Finalidad sintética B' });
  await expect(first.getByRole('radio', { name:'Aceptar' })).not.toBeChecked();
  await expect(second.getByRole('radio', { name:'Rechazar' })).not.toBeChecked();
  await first.getByRole('radio', { name:'Aceptar' }).check();
  await second.getByRole('radio', { name:'Rechazar' }).check();
  await page.getByRole('button', { name:'Confirmar decisiones' }).click();
  await expect(page.getByText('Decisiones guardadas y confirmadas por el backend.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Decisiones guardadas y confirmadas por el backend.')).toBeVisible();
  await expect(page.getByText('Finalidad sintética A: Aceptada')).toBeVisible();
  await expect(page.getByText('Finalidad sintética B: Rechazada')).toBeVisible();
});
