import { z } from "zod";

const heroSchema = z.object({
  image: z.string().url().optional().or(z.literal("")),
  cta: z.string().min(1, "Call to action is required").max(100, "CTA too long"),
});

const locationSchema = z.object({
  city: z.string().min(1, "City is required").max(100, "City name too long"),
  venue: z.string().min(1, "Venue is required").max(200, "Venue name too long"),
  address: z.string().min(1, "Address is required").max(300, "Address too long"),
});

const organizerSchema = z.object({
  id: z.string().min(1, "Organizer ID is required"),
  name: z.string().min(1, "Organizer name is required").max(200, "Name too long"),
  img: z.url().optional().or(z.literal("")),
});

const sessionSchema = z.object({
  id: z.string().min(1, "Session ID is required"),
  title: z.string().min(1, "Session title is required").max(200, "Title too long"),
  from: z.string().datetime().or(z.date()),
  to: z.string().datetime().or(z.date()),
  speakerId: z.string().min(1, "Speaker ID is required"),
  description: z.string().max(1000, "Description too long").optional(),
  level: z.enum(["Beginner", "Intermediate", "Advanced"], {
    message: "Level must be Beginner, Intermediate, or Advanced"
  }),
  track: z.string().min(1, "Track is required").max(100, "Track name too long"),
  room: z.string().min(1, "Room is required").max(100, "Room name too long"),
});

const registrationSchema = z.object({
  openDate: z.string().datetime().or(z.date()),
  closeDate: z.string().datetime().or(z.date()),
  earlyBirdDeadline: z.string().datetime().or(z.date()),
  fee: z.number().min(0, "Fee cannot be negative").max(10000, "Fee too high"),
  earlyBirdDiscount: z.number().min(0, "Discount cannot be negative").max(100, "Discount cannot exceed 100%"),
}).refine((data) => {
  const open = new Date(data.openDate);
  const earlyBird = new Date(data.earlyBirdDeadline);
  return open <= earlyBird;
}, {
  message: "Early bird deadline must be after or equal to registration open date",
  path: ["earlyBirdDeadline"],
}).refine((data) => {
  const earlyBird = new Date(data.earlyBirdDeadline);
  const close = new Date(data.closeDate);
  return earlyBird <= close;
}, {
  message: "Early bird deadline must be before or equal to registration close date",
  path: ["earlyBirdDeadline"],
}).refine((data) => {
  const open = new Date(data.openDate);
  const close = new Date(data.closeDate);
  return open < close;
}, {
  message: "Registration close date must be after open date",
  path: ["closeDate"],
});

export const createEventSchema = z.object({
  title: z.string()
    .min(1, "Title is required")
    .max(200, "Title too long")
    .trim(),
  
  subtitle: z.string()
    .max(300, "Subtitle too long")
    .trim(),
  
  description: z.string()
    .min(1, "Description is required")
    .max(2000, "Description too long")
    .trim(),
  
  isVIP: z.boolean().default(false),
  
  date: z.string().datetime("Invalid date format").or(z.date()),
  
  layoutId: z.string()
    .min(1, "Layout ID is required")
    .max(100, "Layout ID too long"),
  
  hero: heroSchema,
  
  location: locationSchema,
  
  sessions: z.array(sessionSchema).default([]),
  
  registration: registrationSchema,
}).refine((data) => {
  const eventDate = new Date(data.date);
  const regCloseDate = new Date(data.registration.closeDate);
  return regCloseDate <= eventDate;
}, {
  message: "Registration must close before or on the event date",
  path: ["registration", "closeDate"],
});

export const updateEventSchema = z.object({
  id: z.string().min(1, "Event ID is required"),
  
  title: z.string()
    .min(1, "Title is required")
    .max(200, "Title too long")
    .trim()
    .optional(),
  
  subtitle: z.string()
    .max(300, "Subtitle too long")
    .trim()
    .optional(),
  
  description: z.string()
    .min(1, "Description is required")
    .max(2000, "Description too long")
    .trim()
    .optional(),
  
  isVIP: z.boolean().optional(),
  
  date: z.string().datetime("Invalid date format")
    .transform(val => new Date(val))
    .or(z.date())
    .optional(),
  
  layoutId: z.string()
    .min(1, "Layout ID is required")
    .max(100, "Layout ID too long")
    .optional(),
  
  hero: heroSchema.optional(),
  
  location: locationSchema.optional(),
  
  organizer: organizerSchema.optional(),
  
  sessions: z.array(z.object({
    id: z.string().min(1, "Session ID is required"),
    title: z.string().min(1, "Session title is required").max(200, "Title too long"),
    from: z.string().datetime()
      .transform(val => new Date(val))
      .or(z.date()),
    to: z.string().datetime()
      .transform(val => new Date(val))
      .or(z.date()),
    speakerId: z.string().min(1, "Speaker ID is required"),
    description: z.string().max(1000, "Description too long").optional(),
    level: z.enum(["Beginner", "Intermediate", "Advanced"], {
      message: "Level must be Beginner, Intermediate, or Advanced"
    }),
    track: z.string().min(1, "Track is required").max(100, "Track name too long"),
    room: z.string().min(1, "Room is required").max(100, "Room name too long"),
  })).optional(),
  
  registration: z.object({
    openDate: z.string().datetime()
      .transform(val => new Date(val))
      .or(z.date()),
    closeDate: z.string().datetime()
      .transform(val => new Date(val))
      .or(z.date()),
    earlyBirdDeadline: z.string().datetime()
      .transform(val => new Date(val))
      .or(z.date()),
    fee: z.number().min(0, "Fee cannot be negative").max(10000, "Fee too high"),
    earlyBirdDiscount: z.number().min(0, "Discount cannot be negative").max(100, "Discount cannot exceed 100%"),
  }).refine((data) => {
    const open = new Date(data.openDate);
    const earlyBird = new Date(data.earlyBirdDeadline);
    return open <= earlyBird;
  }, {
    message: "Early bird deadline must be after or equal to registration open date",
    path: ["earlyBirdDeadline"],
  }).refine((data) => {
    const earlyBird = new Date(data.earlyBirdDeadline);
    const close = new Date(data.closeDate);
    return earlyBird <= close;
  }, {
    message: "Early bird deadline must be before or equal to registration close date",
    path: ["earlyBirdDeadline"],
  }).refine((data) => {
    const open = new Date(data.openDate);
    const close = new Date(data.closeDate);
    return open < close;
  }, {
    message: "Registration close date must be after open date",
    path: ["closeDate"],
  }).optional(),
}).refine((data) => {
  if (data.date && data.registration?.closeDate) {
    const eventDate = new Date(data.date);
    const regCloseDate = new Date(data.registration.closeDate);
    return regCloseDate <= eventDate;
  }
  return true;
}, {
  message: "Registration must close before or on the event date",
  path: ["registration", "closeDate"],
});
