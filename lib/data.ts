// Edit all business details here. [brackets] = placeholder.
export const biz={name:"Arzu Oğulcan",sub:"Hair & Makeup Studio",address:"[Studio address]",phone:"[Phone number]",
whatsapp:"",instagram:"",mapEmbed:"",hours:"[Opening hours]",closedDays:[0],slots:["10:00","11:30","13:00","14:30","16:00","17:30"]};
const s=(name:string,text:string)=>({name,text,duration:"[Duration]",price:"[Price]"});
export const services=[s("Hair Styling","Waves, volume and polished finishes."),s("Haircut & Blow Dry","A shape cut for your face, finished smooth."),
s("Hair Coloring","Tone chosen with your complexion in mind."),s("Balayage & Highlights","Hand-placed light that grows out softly."),
s("Bridal Hair","Styling made to last the whole celebration."),s("Professional Makeup","Refined makeup for day or evening."),
s("Bridal Makeup","Luminous, lasting and camera ready."),s("Hair Treatments","Care for shine and strength."),s("Special Occasion Styling","For engagements, henna nights and parties.")];
// Temporary stock photos: replace with the studio's own.
export const img=(id:string,w=1200)=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const gallery=[["Hair","1522337360788-8b13dee7a37e"],["Makeup","1487412947147-5cebf100ffc2"],["Bridal","1519741497674-611481863552"],
["Transformations","1560066984-138dadb4c035"],["Makeup","1522335789203-aabd1fc54bc9"],["Hair","1562322140-8baeececf3df"]];
