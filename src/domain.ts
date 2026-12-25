export const GROUPS = ['A+','A-','B+','B-','AB+','AB-','0+','0-'] as const;
export type BloodGroup = typeof GROUPS[number];
export const CITIES = ['Sakarya','İstanbul','Kocaeli','Ankara','İzmir','Bursa','Eskişehir','Antalya','Balıkesir','Çanakkale','Diğer'] as const;
export const COMPONENTS = ['Tam kan','Trombosit','Plazma'] as const;
export type Component = typeof COMPONENTS[number];
export type RequestStatus = 'pending'|'verified'|'closed'|'rejected';
export type Need = {id:string;city:string;hospital:string;firstName:string;lastName:string;phone:string;group:BloodGroup;component:Component;urgency:'Acil'|'Planlı';units:number;neededBy:string;notes:string;createdAt:string;status:RequestStatus;responders:string[];sample:boolean;source:'individual'|'hospital'};
export type Donor = {id:string;displayName:string;city:string;group:BloodGroup;email:string;phone:string;since:string;available:boolean;allowPush:boolean;allowEmail:boolean;allowSms:boolean;lastDonation:string;nextEligibleDate:string;nextDateSource:'center'|'unknown';verifiedCount:number;interests:string[];totalReported:number;verifiedProfile:boolean};
export type RecurringNeed = {id:string;alias:string;city:string;hospital:string;group:BloodGroup;component:Component;nextDate:string;frequencyDays:number;active:boolean;sample:boolean};
export type Notice = {id:string;title:string;body:string;date:string;read:boolean;requestId?:string};
export type Community={id:string;name:string;city:string;kind:'Üniversite'|'Kurum'|'Belediye'|'Gönüllü grubu';description:string;members:number;joined:boolean;verified:boolean;sample:boolean};
export type Campaign={id:string;title:string;city:string;date:string;status:'taslak'|'planlandı'|'tamamlandı';communityId:string;description:string};
export type AuditEvent={id:string;date:string;action:string;subject:string;actor:string};
export type Data = {donor:Donor;needs:Need[];regular:RecurringNeed[];notifications:Notice[];donations:{id:string;component:Component;date:string;verified:boolean}[];communities:Community[];campaigns:Campaign[];audit:AuditEvent[];lastModified:number};
const isoDay=(day:number)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+day);return d.toISOString().slice(0,10);};
export const today=()=>new Date().toLocaleDateString('sv-SE');
export const dateTr=(s:string)=> s?new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}):'Belirtilmedi';
export const daysUntil=(s:string)=>Math.ceil((new Date(s+'T12:00:00').getTime()-new Date(today()+'T12:00:00').getTime())/86400000);
const sample=(id:string,city:string,group:BloodGroup,component:Component,days:number,urgency:'Acil'|'Planlı',hospital:string,status:RequestStatus='verified'):Need=>({id,city,hospital,firstName:'Örnek',lastName:'Hasta',phone:'',group,component,urgency,units:2,neededBy:isoDay(days),notes:'Bu ilan tamamen örnek veridir. Gerçek bir hastaya ait değildir.',createdAt:new Date().toISOString(),status,responders:[],sample:true,source:'hospital'});
export const seedData=():Data=>({
 donor:{id:'demo-donor',displayName:'Gönüllü',city:'Sakarya',group:'A+',email:'',phone:'',since:isoDay(-60),available:true,allowPush:true,allowEmail:false,allowSms:false,lastDonation:'',nextEligibleDate:'',nextDateSource:'unknown',verifiedCount:0,interests:[],totalReported:0,verifiedProfile:false},
 needs:[
 sample('demo-1','Sakarya','A+','Tam kan',1,'Acil','Sakarya Örnek Hastanesi'),
 sample('demo-2','İstanbul','0-','Trombosit',2,'Acil','İstanbul Örnek Hastanesi'),
 sample('demo-3','Kocaeli','B+','Plazma',5,'Planlı','Kocaeli Örnek Hastanesi'),
 sample('demo-4','Sakarya','A+','Trombosit',3,'Planlı','Serdivan Örnek Hastanesi'),
 sample('demo-5','Ankara','AB+','Tam kan',1,'Acil','Ankara Örnek Hastanesi'),
 sample('demo-6','Sakarya','0+','Tam kan',4,'Planlı','Adapazarı Örnek Hastanesi','pending')
 ],
 regular:[{id:'regular-sample',alias:'Örnek düzenli destek planı',city:'Sakarya',hospital:'Örnek Hastane',group:'A+',component:'Tam kan',nextDate:isoDay(20),frequencyDays:30,active:true,sample:true}],
 notifications:[{id:'welcome',title:'KanBağı demo uygulamasına hoş geldin',body:'Bu sürüm örnek verilerle çalışır. Gerçek acil kan ihtiyaçları burada yayınlanmaz.',date:new Date().toISOString(),read:false}],
 donations:[],
 communities:[
 {id:'community-sample-1',name:'Sakarya Dayanışma Ağı',city:'Sakarya',kind:'Gönüllü grubu',description:'Sakarya merkezli, yalnızca örnek üyelik ve etkinlik akışı.',members:0,joined:false,verified:false,sample:true},
 {id:'community-sample-2',name:'Kampüs Gönüllüleri',city:'Sakarya',kind:'Üniversite',description:'Üniversiteler için planlanan dayanışma topluluğu örneği.',members:0,joined:false,verified:false,sample:true},
 {id:'community-sample-3',name:'İstanbul Dayanışma Ekibi',city:'İstanbul',kind:'Gönüllü grubu',description:'Şehirler arası topluluk organizasyonunun demo görünümü.',members:0,joined:false,verified:false,sample:true}],
 campaigns:[{id:'campaign-sample-1',title:'Gönüllülük bilgilendirme buluşması',city:'Sakarya',date:isoDay(14),status:'taslak',communityId:'community-sample-1',description:'Gerçek bir etkinlik değildir; eğitim amaçlı örnek kampanya.'}],
 audit:[{id:'audit-seed',date:new Date().toISOString(),action:'Demo verileri oluşturuldu',subject:'Başlangıç',actor:'Sistem'}],lastModified:Date.now()
});
export const eligibleOnPlatform=(d:Donor)=>d.available && (!d.lastDonation || (!!d.nextEligibleDate && d.nextDateSource==='center' && daysUntil(d.nextEligibleDate)<=0));
export const notificationCandidate=(need:Need,donor:Donor)=>need.status==='verified' && need.city===donor.city && need.group===donor.group && eligibleOnPlatform(donor) && !donor.interests.includes(need.id) && daysUntil(need.neededBy)>=0;
export const matchCount=(items:Need[],donor:Donor)=>items.filter(n=>notificationCandidate(n,donor)).length;
export const makeId=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export type BadgeDef={id:string;title:string;description:string;emoji:string;earned:(d:Donor)=>boolean};
export const BADGES:BadgeDef[]=[
 {id:'pioneer',title:'Öncü Gönüllü',description:'İlk gönüllü ağının parçası',emoji:'✦',earned:()=>true},
 {id:'profile',title:'Güven Adımı',description:'Profilini tamamladı',emoji:'✓',earned:d=>!!d.displayName&&!!d.city&&!!d.group&&d.verifiedProfile},
 {id:'first',title:'İlk Damla',description:'İlk doğrulanmış bağış',emoji:'♥',earned:d=>d.verifiedCount>=1},
 {id:'three',title:'Üç İyilik',description:'3 doğrulanmış bağış',emoji:'3',earned:d=>d.verifiedCount>=3},
 {id:'five',title:'Beşinci İz',description:'5 doğrulanmış bağış',emoji:'5',earned:d=>d.verifiedCount>=5},
 {id:'ten',title:'Onur 10',description:'10 doğrulanmış bağış',emoji:'10',earned:d=>d.verifiedCount>=10},
 {id:'twentyfive',title:'Çınar 25',description:'25 doğrulanmış bağış',emoji:'25',earned:d=>d.verifiedCount>=25},
 {id:'fifty',title:'Altın Kalp',description:'50 doğrulanmış bağış',emoji:'50',earned:d=>d.verifiedCount>=50},
 {id:'year1',title:'Bir Yıllık Umut',description:'1 yıl gönüllü',emoji:'1Y',earned:d=>daysUntil(d.since)<=-365},
 {id:'year3',title:'Yol Arkadaşı',description:'3 yıl gönüllü',emoji:'3Y',earned:d=>daysUntil(d.since)<=-1095},
 {id:'year5',title:'Beş Yıllık Umut',description:'5 yıl gönüllü',emoji:'5Y',earned:d=>daysUntil(d.since)<=-1825},
 {id:'year10',title:'İyilik Çınarı',description:'10 yıl gönüllü',emoji:'10Y',earned:d=>daysUntil(d.since)<=-3650},
 {id:'response',title:'İlk Adım',description:'İlk gönüllü yanıtı',emoji:'↗',earned:d=>d.interests.length>=1}
];