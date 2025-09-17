export enum ComponentType {
  SECTION = "Section",
  HEADING = "Heading",
  PARAGRAPH = "Paragraph",
  SESSION_SCHEDULE = "SessionSchedule",
  SESSION_CARD = "SessionCard",
  SPEAKER_LIST = "SpeakerList",
  SPEAKER_CARD = "SpeakerCard"
}

export interface ILayoutSpeaker {
  id: string;
  name: string;
  title: string;
  image: string;
}

export interface ISectionData {
  direction?: "row" | "col";
}

export interface IHeadingData {
  text: string;
  level: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export interface IParagraphData {
  text: string;
}

export interface ISessionScheduleData {
  title: string;
  subtitle?: string;
}

export interface ISessionCardData {
  title: string;
  subtitle?: string;
  description?: string;
  from: Date;
  to: Date;
  room: string;
  speaker: ILayoutSpeaker;
}

export interface ISpeakerListData {
  title: string;
  subtitle?: string;
}

export interface ISpeakerCardData {
  name: string;
  title: string;
  image: string;
}

export type ComponentData = 
  | ISectionData 
  | IHeadingData 
  | IParagraphData 
  | ISessionScheduleData 
  | ISessionCardData 
  | ISpeakerListData 
  | ISpeakerCardData;

export interface ILayoutComponent {
  id: string;
  type: ComponentType;
  data: ComponentData;
  components: ILayoutComponent[];
}

export interface ILayout {
  id: string;
  name: string;
  description: string;
  components: ILayoutComponent[];
  createdAt: Date;
  updatedAt: Date;
}
