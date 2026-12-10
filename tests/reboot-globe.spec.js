const { test, expect } = require('@playwright/test');
const url = 'http://127.0.0.1:8000/reboot-globe.html';
test('reboot atlas renders all states, split territories and fictional geography', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await expect(page.locator('#status')).toHaveText('Base map and 50 states + D.C. loaded.', { timeout: 45000 });
  await expect(page.locator('[data-state]')).toHaveCount(51);
  await expect(page.locator('[data-island]')).toHaveCount(11);
  for (const id of ['06','08','48']) await expect(page.locator('[data-state="' + id + '"]')).toHaveAttribute('fill', 'url(#split-' + id + ')');
  await expect(page.locator('[data-state="02"]')).toHaveAttribute('fill', '#91334c');
  await expect(page.locator('[data-state="15"]')).toHaveAttribute('fill', '#b95353');
  for (const name of ['Sonderland','Costa Real','Pacifica','Witten Island','Malewa Island','Palora','West Haven','Coral Bay','Port Royal','Copa Bay','Orua']) {
    await expect(page.locator('[data-island="' + name + '"]')).toHaveCount(1);
  }
  await page.getByRole('button', {name:'Meridian Islands', exact:true}).click();
  await expect(page.locator('[data-island="Costa Real"]')).not.toHaveAttribute('d', '');
  await page.getByRole('button', {name:'Sonderland', exact:true}).click();
  await expect(page.locator('[data-island="Sonderland"]')).not.toHaveAttribute('d', '');
  await page.getByRole('button', {name:'Fractured America', exact:true}).click();
  await page.getByRole('button', {name:'CIA-controlled territory', exact:true}).click();
  await expect(page.locator('#infoName')).toHaveText('CIA-controlled territory');
  const before = await page.locator('.sphere').getAttribute('d');
  await page.getByRole('button', {name:'Zoom in', exact:true}).click();
  expect(await page.locator('.sphere').getAttribute('d')).not.toEqual(before);
  await page.screenshot({path:'artifacts/visual-qa/reboot-globe-desktop.png',fullPage:true});
  expect(errors).toEqual([]);
});
test('reboot atlas fits mobile and exposes faction information', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto(url);
  await expect(page.locator('#status')).toHaveText('Base map and 50 states + D.C. loaded.', {timeout:45000});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  await page.getByRole('button',{name:'Mexican Cartel',exact:true}).click();
  await expect(page.locator('#infoText')).toContainText('Distinct from the Mexican government');
  await page.screenshot({path:'artifacts/visual-qa/reboot-globe-mobile.png',fullPage:true});
});

test('normal Locations route displays the new atlas instead of the old globe', async ({ page }) => {
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    await page.goto('http://127.0.0.1:8000/locations.html');
    await expect(page.locator('#worldAtlasFrame')).toBeVisible();
    await expect(page.locator('#techGlobe')).toHaveCount(0);
    const atlas = page.frameLocator('#worldAtlasFrame');
    await expect(atlas.locator('#status')).toHaveText('Base map and 50 states + D.C. loaded.', {timeout:45000});
    await expect(atlas.locator('[data-state]')).toHaveCount(51);
    await expect(atlas.locator('[data-island]')).toHaveCount(11);
    await expect(page.locator('#indexed-places')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
  }
});
