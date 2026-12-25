import{test,expect}from'@playwright/test';
test('ana site ve gönüllü uygulaması erişilebilir',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:/İyilik,/})).toBeVisible();
 await page.goto('/uygulama');
 await expect(page.getByText('Merhaba,').first()).toBeVisible();
});
test('üç katmanlı operasyon merkezi açılıyor ve filtreleniyor',async({page})=>{
 await page.goto('/uygulama/operasyon');
 await expect(page.getByRole('heading',{name:'Dayanışma merkezi',level:2})).toBeVisible();
 await expect(page.getByText('Bugünün ihtiyacı')).toBeVisible();
 await expect(page.getByText('Yarının ihtiyacı')).toBeVisible();
 await expect(page.getByText('Geleceğin ağı')).toBeVisible();
 await page.getByRole('button',{name:'30 gün'}).click();
 await expect(page.getByText('30 gün filtresi', {exact:false})).toBeVisible();
});
test('topluluk katılımı ve ayrılma çalışıyor',async({page})=>{
 await page.goto('/uygulama/topluluklar');
 await expect(page.getByRole('heading',{name:'Topluluk ağı'})).toBeVisible();
 await page.getByRole('button',{name:'Katıl',exact:true}).first().click();
 await expect(page.getByRole('button',{name:'Ayrıl',exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Ayrıl',exact:true}).first().click();
 await expect(page.getByRole('button',{name:'Katıl',exact:true}).first()).toBeVisible();
});
test('demo yönetim talepleri ve kayıt günlüğü',async({page})=>{
 await page.goto('/uygulama/yonetim');
 await expect(page.getByRole('heading',{name:'Operasyon yönetim paneli'})).toBeVisible();
 await page.getByRole('button',{name:/Talep yönetimi/}).click();
 await expect(page.getByText('Talep moderasyonu', {exact:false}).first()).toBeVisible();
 await page.getByRole('button',{name:/Demo onay/}).first().click();
 await page.getByRole('button',{name:/Denetim kayıtları/}).click();
 await expect(page.getByText('Talep durumu değiştirildi')).toBeVisible();
});
test('güvenli admin ayrı sayfada ve veriler kapalı',async({page})=>{
 await page.goto('/yonetim');
 await expect(page.getByRole('heading',{name:'Operasyon yönetimi.'})).toBeVisible();
 await expect(page.getByText('KanBağı',{exact:true})).toBeVisible();
});