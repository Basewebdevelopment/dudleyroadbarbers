export const SITE_IMAGES = {
  hero: "/images/dudley-hero-feature.jpg",
  heroAlt: "/images/dudley-hero-alt.jpg",
  shopFloor: "/images/dudley-shop-floor.jpg",
  barberDetail: "/images/dudley-barber-detail.jpg",
  familyCut: "/images/dudley-family-cut.jpg",
  teamEnergy: "/images/dudley-team-energy.jpg",
  fadeFocus: "/images/dudley-fade-focus.jpg",
  chairMoment: "/images/dudley-chair-moment.jpg",
  precisionComb: "/images/dudley-precision-comb.jpg",
  kidsCut: "/images/dudley-kids-cut.jpg",
  finishingSpray: "/images/dudley-finishing-spray.jpg",
  kala: "/images/kala-barber.jpg",
  umar: "/images/umar-barber.jpg",
  gallery01: "/images/gallery-01-shop-floor.jpg",
  gallery02: "/images/gallery-02-busy-chairs.jpg",
  gallery03: "/images/gallery-03-clipper-work.jpg",
  gallery04: "/images/gallery-04-young-client.jpg",
  gallery05: "/images/gallery-05-team-energy.jpg",
  gallery06: "/images/gallery-06-fade-focus.jpg",
  gallery07: "/images/gallery-07-chair-lineup.jpg",
  gallery08: "/images/gallery-08-shop-mirror.jpg",
  gallery09: "/images/gallery-09-chair-moment.jpg",
  gallery10: "/images/gallery-10-precision-comb.jpg",
  gallery11: "/images/gallery-11-close-fade.jpg",
  gallery12: "/images/gallery-12-clean-lines.jpg",
  gallery13: "/images/gallery-13-beard-shape.jpg",
  gallery14: "/images/gallery-14-styling-spray.jpg",
  gallery15: "/images/gallery-15-detail-finish.jpg",
  gallery16: "/images/gallery-16-kid-fade.jpg",
  gallery17: "/images/gallery-17-kids-cut.jpg",
  gallery18: "/images/gallery-18-fresh-line.jpg",
  gallery19: "/images/gallery-19-finishing-spray.jpg",
  gallery20: "/images/gallery-20-final-touch.jpg",
};

export const BARBERS = [
  { id:1, name:"Nick", surname:"", title:"Senior Barber", initials:"N", image:SITE_IMAGES.barberDetail, bio:"Sharp fades, clean beard work, and a steady hand for the details that make a cut last.", specialties:["Skin Fade","Line-Up","Beard Sculpt"], since:"2014" },
  { id:2, name:"Olu",  surname:"", title:"Master Barber", initials:"O", image:SITE_IMAGES.familyCut, bio:"Calm in the chair and precise with texture, tapers, and family cuts.", specialties:["Curly Cuts","Taper Fade","Flat Top"], since:"2018" },
  { id:3, name:"Anas", surname:"", title:"Barber", initials:"A", image:SITE_IMAGES.teamEnergy, bio:"Reliable, clean, and patient. Great for fresh trims, kids cuts, and everyday shape-ups.", specialties:["Drop Fade","Caesar Cut","Kids Cuts"], since:"2021" },
  { id:4, name:"Kala", surname:"", title:"Barber", initials:"K", image:SITE_IMAGES.kala, bio:"Focused, fast, and sharp with modern fades, shape-ups, and finishing touches.", specialties:["Modern Fade","Shape-Up","Styling"], since:"2022" },
  { id:5, name:"Umar", surname:"", title:"Barber", initials:"U", image:SITE_IMAGES.umar, bio:"Measured, precise, and steady with classic trims, beard work, and clean finishing.", specialties:["Classic Cut","Beard Detail","Finishing"], since:"2017" },
];

export const SERVICES = [
  { id:1,  name:"Haircut",           desc:"Classic cut, styled to perfection",              duration:30, price:15, n:"01" },
  { id:2,  name:"Cut & Shave",       desc:"Full haircut with a clean, close shave",         duration:45, price:20, n:"02" },
  { id:3,  name:"Shave",             desc:"Traditional hot towel shave",                    duration:20, price:10, n:"03" },
  { id:4,  name:"Line Up & Shave",   desc:"Crisp edges and a fresh shave finish",           duration:25, price:12, n:"04" },
  { id:5,  name:"Kids Cut (1–10 Yrs)", desc:"Patient, precise cuts for little ones",        duration:25, price:10, n:"05" },
  { id:6,  name:"Teens Haircut",     desc:"Sharp cuts for teens, styled your way",          duration:30, price:15, n:"06" },
  { id:7,  name:"Women's Cut",       desc:"Tailored cuts and styling for women",            duration:45, price:20, n:"07" },
  { id:8,  name:"Eyebrow",           desc:"Clean shape and tidy finish",                    duration:10, price:5,  n:"08" },
  { id:9,  name:"Hair Dye",          desc:"Full colour application and finish",             duration:60, price:25, n:"09" },
  { id:10, name:"Senior Cut",        desc:"A great cut at a fair price for seniors",        duration:30, price:10, n:"10" },
];

export const GALLERY = [
  { id:1,  label:"Shop Floor",      barber:"Dudley Road", tag:"LIVE",   image:SITE_IMAGES.gallery01 },
  { id:2,  label:"Busy Chairs",     barber:"Dudley Road", tag:"SHOP",   image:SITE_IMAGES.gallery02 },
  { id:3,  label:"Clipper Work",    barber:"Nick",        tag:"CUT",    image:SITE_IMAGES.gallery03 },
  { id:4,  label:"Young Client",    barber:"Olu",         tag:"FAMILY", image:SITE_IMAGES.gallery04 },
  { id:5,  label:"Team Energy",     barber:"Anas",        tag:"TEAM",   image:SITE_IMAGES.gallery05 },
  { id:6,  label:"Fade Focus",      barber:"Nick",        tag:"FADE",   image:SITE_IMAGES.gallery06 },
  { id:7,  label:"Chair Lineup",    barber:"Olu",         tag:"LINE",   image:SITE_IMAGES.gallery07 },
  { id:8,  label:"Mirror Work",     barber:"Dudley Road", tag:"SHOP",   image:SITE_IMAGES.gallery08 },
  { id:9,  label:"Chair Moment",    barber:"Nick",        tag:"BEARD",  image:SITE_IMAGES.gallery09 },
  { id:10, label:"Precision Comb",  barber:"Olu",         tag:"STYLE",  image:SITE_IMAGES.gallery10 },
  { id:11, label:"Close Fade",      barber:"Nick",        tag:"DETAIL", image:SITE_IMAGES.gallery11 },
  { id:12, label:"Clean Lines",     barber:"Olu",         tag:"DETAIL", image:SITE_IMAGES.gallery12 },
  { id:13, label:"Beard Shape",     barber:"Nick",        tag:"BEARD",  image:SITE_IMAGES.gallery13 },
  { id:14, label:"Styling Spray",   barber:"Nick",        tag:"FINISH", image:SITE_IMAGES.gallery14 },
  { id:15, label:"Detail Finish",   barber:"Nick",        tag:"FINISH", image:SITE_IMAGES.gallery15 },
  { id:16, label:"Kid Fade",        barber:"Anas",        tag:"KIDS",   image:SITE_IMAGES.gallery16 },
  { id:17, label:"Kids Cut",        barber:"Dudley Road", tag:"FAMILY", image:SITE_IMAGES.gallery17 },
  { id:18, label:"Fresh Line",      barber:"Nick",        tag:"LINE",   image:SITE_IMAGES.gallery18 },
  { id:19, label:"Finishing Spray", barber:"Olu",         tag:"SPRAY",  image:SITE_IMAGES.gallery19 },
  { id:20, label:"Final Touch",     barber:"Anas",        tag:"FINISH", image:SITE_IMAGES.gallery20 },
];

export const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export const SLOTS = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30"];

export const isDefaultAvailable = (barberId, day, slot) => {
  if (day === "Sun") return false;
  const dayIndex = DAYS.indexOf(day);
  const slotIndex = SLOTS.indexOf(slot);
  return ((barberId * 13 + dayIndex * 7 + slotIndex * 5) % 10) > 2;
};

export const initAvail = () => {
  const availability = {};
  BARBERS.forEach((barber) => {
    availability[barber.id] = {};
    DAYS.forEach((day) => {
      availability[barber.id][day] = SLOTS.reduce((slots, slot) => {
        slots[slot] = isDefaultAvailable(barber.id, day, slot);
        return slots;
      }, {});
    });
  });
  return availability;
};
