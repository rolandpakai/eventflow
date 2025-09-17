import { IEvent, PopulatedEvent } from "./event.type";
import { ISpeaker } from "./speaker.type";
import { ILayout } from "./layout.type";
import { IRegistration } from "./registration.type"; 
import { IUser } from "./user.type";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface EventResponse {
  event: IEvent | Partial<IEvent>;
}

export interface EventsResponse {
  events: Array<IEvent | Partial<IEvent>>;
  count: number;
}

export interface EventsListResponse {
  events: IEvent[];
  count: number;
}

export interface PopulatedEventResponse {
  event: PopulatedEvent;
}

export interface LayoutsResponse {
  layouts: ILayout[];
  count: number;
}

export interface LayoutResponse {
  layout: ILayout;
}

export interface SpeakersResponse {
  speakers: ISpeaker[];
  count: number;
}

export interface SpeakerResponse {
  speaker: ISpeaker;
}

export interface DeletedResourceResponse {
  id: string;
}

export interface RegistrationResponse {
  registration: IRegistration;
}

export interface AuthResponse {
  user: Pick<IUser, "id" | "username" | "email" | "companyName" | "img" | "isVIP">;
  token: string;
}

export interface UserProfileResponse {
  user: Pick<IUser, "id" | "username" | "email" | "companyName" | "img" | "isVIP">;
}

export interface UsersResponse {
  users: Array<Pick<IUser, "id" | "username" | "email" | "companyName" | "img" | "isVIP">>;
  count: number;
}

export interface ValidationErrorResponse {
  validationErrors: Array<{
    field: string;
    message: string;
  }>;
}

