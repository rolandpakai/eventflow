import { ILayout } from "./layout.type.js";
import { ISpeaker } from "./speaker.type.js";

export interface IEventHero {
  image?: string;
  cta: string;
}

export interface IEventLocation {
  city: string;
  venue: string;
  address: string;
}

export interface IEventOrganizer {
  id: string;
  name: string;
  img?: string;
}

export interface IEventSession {
  id: string;
  title: string;
  from: Date;
  to: Date;
  speakerId: string;
  description?: string;
  level: string;
  track: string;
  room: string;
}

export interface IEventRegistration {
  openDate: Date;
  closeDate: Date;
  earlyBirdDeadline: Date;
  fee: number;
  earlyBirdDiscount: number;
}

export interface IEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  isVIP: boolean;
  date: Date;
  layoutId: string;
  hero: IEventHero;
  location: IEventLocation;
  organizer: IEventOrganizer;
  sessions: IEventSession[];
  registration: IEventRegistration;
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedEventSession {
  id: string;
  title: string;
  from: Date;
  to: Date;
  description: string;
  level: string;
  track: string;
  room: string;
  speaker: ISpeaker;
}

export interface PopulatedEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  isVIP: boolean;
  date: Date;
  hero: IEventHero;
  location: IEventLocation;
  organizer: IEventOrganizer;
  sessions: PopulatedEventSession[];
  registration: IEventRegistration;
  createdAt: Date;
  updatedAt: Date;
  layout: ILayout;
}
