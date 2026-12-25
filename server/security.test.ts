import {describe,it,expect} from 'vitest';
import{candidate,publicNeed}from'./contract';import{passwordHash,correctPassword,makeSession,verifySession}from'./auth';
const donor={city:'Sakarya',group:'A+',available:true,optedIn:true,medicallyDeferred:false,nextEligibleAt:null,verifiedByCenter:false,lastDonationAt:null,push:true,email:false,sms:false,notifiedAt:null};
const need={city:'Sakarya',group:'A+',state:'verified',neededBy:'2099-01-01T00:00:00Z',component:'Tam kan'};
describe('sunucu güvenlik kuralları',()=>{
 it('yalnızca doğrulanmış talep eşleşir',()=>{expect(candidate({donor,need,now:new Date('2026-12-25')}).eligible).toBe(true);expect(candidate({donor,need:{...need,state:'pending'}}).eligible).toBe(false);});
 it('bağış bildirimi merkez teyidi olmadan engellenir',()=>expect(candidate({donor:{...donor,lastDonationAt:'2026-12-20'},need}).reasons).toContain('no_centre_eligibility'));
 it('24 saat içinde tekrar bildirim engellenir',()=>expect(candidate({donor:{...donor,notifiedAt:'2026-12-25T01:00:00Z'},need,now:new Date('2026-12-25T08:00:00Z')}).reasons).toContain('notification_cooldown'));
 it('kan grubu ve şehir uygunluk zorunlu',()=>expect(candidate({donor:{...donor,city:'Ankara',group:'B+'},need}).reasons).toEqual(expect.arrayContaining(['wrong_city','wrong_group'])));
 it('halka açık API hasta iletişim verisi sızdırmaz',()=>{const v=publicNeed({id:'1',city:'Sakarya',contact_name:'Gizli',contact_phone:'0532...',hospital_name:'Test',blood_group:'A+'});expect(JSON.stringify(v)).not.toMatch(/Gizli|0532/);});
 it('şifre hash karşılaştırma doğru',()=>{const h=passwordHash('very-long-test-password');expect(correctPassword('very-long-test-password',h)).toBe(true);expect(correctPassword('wrong',h)).toBe(false);});
 it('oturum imzası ve süresi kontrol edilir',()=>{const t=makeSession('admin@example.com','test-secret',1000);expect(verifySession(t,'test-secret',2000)).toBe('admin@example.com');expect(verifySession(t,'wrong',2000)).toBe(null);expect(verifySession(t,'test-secret',1000+5*3600000)).toBe(null);});
});