export const GROUPS=['A+','A-','B+','B-','AB+','AB-','0+','0-'] as const;
export const COMPONENTS=['Tam kan','Trombosit','Plazma'] as const;
export const ADMIN_ROLES=['owner','operations_director','team_lead','hospital_reviewer','observer'] as const;
export const canReview=(role:string)=>role==='owner'||role==='operations_director'||role==='hospital_reviewer';
export const publicNeed=(n:Record<string,unknown>)=>({
 id:n.id, city:n.city,hospital:n.hospital_name,group:n.blood_group,
 component:n.component,urgency:n.urgency,units:n.units,neededBy:n.needed_by,state:n.state
});
export const isValidGroup=(s:unknown):s is typeof GROUPS[number]=>typeof s==='string'&&GROUPS.some(x=>x===s);
export const isValidComponent=(s:unknown):s is typeof COMPONENTS[number]=>typeof s==='string'&&COMPONENTS.some(x=>x===s);
export function candidate({donor,need,now=new Date()}:{donor:{city:string;group:string;available:boolean;optedIn:boolean;medicallyDeferred:boolean;nextEligibleAt:string|null;verifiedByCenter:boolean;lastDonationAt:string|null;push:boolean;email:boolean;sms:boolean;notifiedAt:string|null};need:{city:string;group:string;state:string;neededBy:string;component:string};now?:Date}){
 const reasons:string[]=[];
 if(need.state!=='verified')reasons.push('not_verified');
 if(need.city!==donor.city)reasons.push('wrong_city');
 if(need.group!==donor.group)reasons.push('wrong_group');
 if(new Date(need.neededBy).getTime()<now.getTime())reasons.push('expired');
 if(!donor.optedIn||!donor.available)reasons.push('unavailable');
 if(donor.medicallyDeferred)reasons.push('medical_deferral');
 if(donor.lastDonationAt&&(!donor.verifiedByCenter||!donor.nextEligibleAt))reasons.push('no_centre_eligibility');
 if(donor.nextEligibleAt&&new Date(donor.nextEligibleAt+'T23:59:59Z').getTime()>now.getTime())reasons.push('waiting_period');
 if(!donor.push&&!donor.email&&!donor.sms)reasons.push('no_channel');
 if(donor.notifiedAt&&now.getTime()-new Date(donor.notifiedAt).getTime()<24*60*60*1000)reasons.push('notification_cooldown');
 return {eligible:reasons.length===0,reasons};
}