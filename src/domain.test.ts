import {describe,it,expect} from 'vitest';
import {seedData,eligibleOnPlatform,notificationCandidate,matchCount,BADGES} from './domain';
describe('Gönüllü güvenlik kuralları',()=>{
 it('başka şehir veya kan grubu ile eşleşmez',()=>{const d=seedData();expect(matchCount(d.needs,d.donor)).toBe(2);expect(notificationCandidate(d.needs[1],d.donor)).toBe(false);});
 it('doğrulanmamış talepleri iletmez',()=>{const d=seedData();const n=d.needs.find(n=>n.status==='pending')!;d.donor.group=n.group;expect(notificationCandidate(n,d.donor)).toBe(false);});
 it('bağış sonrası klinik tarih yokken dışarıda bırakır',()=>{const d=seedData();d.donor.lastDonation='2026-12-20';d.donor.nextEligibleDate='';expect(eligibleOnPlatform(d.donor)).toBe(false);});
 it('merkezin ileri tarih verdiği aday dışarıda kalır',()=>{const d=seedData();d.donor.lastDonation='2026-12-20';d.donor.nextDateSource='center';d.donor.nextEligibleDate='2099-01-01';expect(eligibleOnPlatform(d.donor)).toBe(false);});
 it('yanıtlanmış talep tekrar bildirilmez',()=>{const d=seedData();d.donor.interests=['demo-1'];expect(notificationCandidate(d.needs[0],d.donor)).toBe(false);});
 it('doğrulanmış bağış olmadan bağış rozeti açılmaz',()=>{const d=seedData();d.donor.totalReported=15;expect(BADGES.find(x=>x.id==='five')!.earned(d.donor)).toBe(false);});
});