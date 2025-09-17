import mongoose, { Schema } from "mongoose";
import { ComponentType, IHeadingData, ILayout, ILayoutComponent, IParagraphData, ISectionData, ISessionCardData, ISessionScheduleData, ISpeakerCardData, ISpeakerListData } from "shared";
import { randomUUID } from "crypto";

const componentSchema = new Schema({
  id: { type: String, required: true },
  type: { 
    type: String, 
    enum: Object.values(ComponentType),
    required: true 
  },
  data: {
    type: Schema.Types.Mixed,
    required: true,
    validate: {
      validator: function(data: unknown) {
        return data && typeof data === "object";
      },
      message: "Component data must be a valid object"
    }
  },
  components: [{ 
    type: Schema.Types.ObjectId, 
    ref: "LayoutComponent",
    default: [] 
  }]
}, { _id: false });

componentSchema.add({
  components: [componentSchema]
});

const layoutSchema = new Schema<ILayout>({
  id: { 
    type: String, 
    required: true, 
    unique: true,
    default: () => randomUUID()
  },
  name: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 200
  },
  description: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: 500
  },
  components: [componentSchema]
}, {
  timestamps: true,
  collection: "layouts"
});

layoutSchema.index({ name: 1 });
layoutSchema.index({ id: 1 }, { unique: true });

layoutSchema.pre("save", function(next) {
  const validateComponent = (component: ILayoutComponent): boolean => {
    const { type, data } = component;
    
    switch (type) {
      case ComponentType.SECTION: {
        const sectionData = data as ISectionData;
        return !sectionData.direction || ["row", "col"].includes(sectionData.direction);
      }
        
      case ComponentType.HEADING: {
        const headingData = data as IHeadingData;
        return Boolean(headingData.text && typeof headingData.text === "string" &&
               headingData.level && ["h1", "h2", "h3", "h4", "h5", "h6"].includes(headingData.level));
      }
               
      case ComponentType.PARAGRAPH: {
        const paragraphData = data as IParagraphData;
        return Boolean(paragraphData.text && typeof paragraphData.text === "string");
      }
        
      case ComponentType.SESSION_SCHEDULE: {
        const scheduleData = data as ISessionScheduleData;
        return Boolean(scheduleData.title && typeof scheduleData.title === "string");
      }
        
      case ComponentType.SESSION_CARD: {
        const sessionData = data as ISessionCardData;
        return Boolean(sessionData.title && sessionData.from && sessionData.to && 
               sessionData.room && sessionData.speaker &&
               sessionData.speaker.id && sessionData.speaker.name);
      }
               
      case ComponentType.SPEAKER_LIST: {
        const speakerListData = data as ISpeakerListData;
        return Boolean(speakerListData.title && typeof speakerListData.title === "string");
      }
        
      case ComponentType.SPEAKER_CARD: {
        const speakerCardData = data as ISpeakerCardData;
        return Boolean(speakerCardData.name && speakerCardData.title && speakerCardData.image);
      }
        
      default:
        return false;
    }
  };

  const validateComponents = (components: ILayoutComponent[]): boolean => {
    return components.every(component => {
      const isValid = validateComponent(component);
      if (!isValid) return false;
      
      return validateComponents(component.components || []);
    });
  };

  if (!validateComponents(this.components)) {
    return next(new Error("Invalid component data structure"));
  }
  
  next();
});

export default mongoose.model<ILayout>("Layout", layoutSchema);
export { ComponentType };
