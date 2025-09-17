import mongoose, { Schema } from "mongoose";
import { IEvent } from "shared";

const eventSchema = new Schema<IEvent>({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subtitle: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  isVIP: {
    type: Boolean,
    required: true,
    default: false
  },
  hero: {
    image: {
      type: String,
      trim: true
    },
    cta: {
      type: String,
      required: true,
      trim: true,
    }
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    city: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    }
  },
  organizer: {
    id: {
      type: String,
      required: true,
      trim: true,
      ref: "User"
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    img: {
      type: String,
      required: false,
      trim: true
    }
  },
  sessions: [{
    id: {
      type: String,
      required: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    from: {
      type: Date,
      required: true
    },
    to: {
      type: Date,
      required: true
    },
    speakerId: {
      type: String,
      required: true,
      trim: true,
      ref: "Speaker"
    },
    description: {
      type: String,
      required: false,
      trim: true,
    },
    level: {
      type: String,
      required: true,
      trim: true,
    },
    track: {
      type: String,
      required: true,
      trim: true,
    },
    room: {
      type: String,
      required: true,
      trim: true,
    }
  }],
  registration: {
    openDate: {
      type: Date,
      required: function(this: IEvent) {
        return this.registration !== undefined;
      }
    },
    closeDate: {
      type: Date,
      required: function(this: IEvent) {
        return this.registration !== undefined;
      }
    },
    earlyBirdDeadline: {
      type: Date,
      required: function(this: IEvent) {
        return this.registration !== undefined;
      }
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    earlyBirdDiscount: {
      type: Number,
      required: false,
      min: 0,
      max: 100,
      default: 0
    }
  },
  layoutId: {
    type: String,
    required: true,
    trim: true,
    ref: "Layout"
  }
}, {
  timestamps: true,
  versionKey: false,
  toJSON: { 
    virtuals: true,
    transform: function(_, ret) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { _id, ...result } = ret;
      return result;
    }
  },
  toObject: { 
    virtuals: true,
    transform: function(_, ret) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { _id, ...result } = ret;
      return result;
    }
  }
});

eventSchema.index({ title: "text", description: "text" });
eventSchema.index({ isVIP: 1 });

eventSchema.pre("save", function(this: IEvent, next) {
  if (this.sessions) {
    for (const session of this.sessions) {
      if (session.from >= session.to) {
        return next(new Error("Session start time must be before end time"));
      }
    }
  }

  if (this.registration && this.registration.openDate && this.registration.closeDate && this.registration.earlyBirdDeadline) {
    if (this.registration.openDate >= this.registration.earlyBirdDeadline) {
      return next(new Error("Registration open date must be before early bird deadline"));
    }
    if (this.registration.earlyBirdDeadline >= this.registration.closeDate) {
      return next(new Error("Early bird deadline must be before registration close date"));
    }
    if (this.registration.openDate >= this.registration.closeDate) {
      return next(new Error("Registration open date must be before close date"));
    }
  }

  next();
});

export default mongoose.model<IEvent>("Event", eventSchema);
