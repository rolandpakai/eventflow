import mongoose, { Schema } from "mongoose";
import { ISpeaker } from "shared";

const speakerSchema = new Schema<ISpeaker>({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  bio: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    require: false,
    default: null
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

speakerSchema.index({ name: "text" });

export default mongoose.model<ISpeaker>("Speaker", speakerSchema);
