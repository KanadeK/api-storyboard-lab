import { test, expect } from '@playwright/test';
test('renders the usable import entry point', async ({ page }) => { await page.goto('/'); await expect(page.getByRole('heading', { name: 'API Storyboard Lab' })).toBeVisible(); await expect(page.getByLabel('Import OpenAPI')).toBeVisible(); });
