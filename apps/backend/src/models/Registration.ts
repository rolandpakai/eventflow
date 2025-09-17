import { Schema, model } from "mongoose";
import { v4 as uuidv4 } from "uuid";
import { IRegistration, RegistrationStatus, PaymentStatus } from "shared";

const registrationSchema = new Schema<IRegistration>({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  eventId: {
    type: String,
    required: true,
    ref: "Event",
  },
  userId: {
    type: String,
    required: true,
    ref: "User",
  },
  registrationDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  status: {
    type: String,
    enum: Object.values(RegistrationStatus),
    required: true,
    default: RegistrationStatus.PENDING,
  },
  paymentStatus: {
    type: String,
    enum: Object.values(PaymentStatus),
    required: true,
    default: PaymentStatus.PENDING,
  },
  amountPaid: {
    type: Number,
    required: true,
    min: 0,
  },
  isEarlyBird: {
    type: Boolean,
    required: true,
    default: false,
  },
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
  },
});

registrationSchema.pre("validate", function(next) {
  if (!this.id && this.isNew) {
    this.id = uuidv4();
  }
  next();
});

registrationSchema.index({ eventId: 1, userId: 1 }, { unique: true });
registrationSchema.index({ userId: 1 });
registrationSchema.index({ eventId: 1 });
registrationSchema.index({ status: 1 });

export default model<IRegistration>("Registration", registrationSchema);
export { RegistrationStatus, PaymentStatus };
