import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcrypt";
import { PASSWORD_MIN_LENGTH, SALT_ROUNDS } from "../defaults";
import { IUser } from "shared";

interface IUserDocument extends Omit<IUser, "id">, Document {
  id: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type { IUserDocument };

const userSchema = new Schema<IUserDocument>({
  id: {
    type: String,
    required: true,
    unique: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email"],
  },
  password: {
    type: String,
    required: true,
    minlength: PASSWORD_MIN_LENGTH,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  img: {
    type: String,
    required: false,
    trim: true,
  },
  isVIP: {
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
      const { _id, password, ...result } = ret;
      return result;
    }
  },
  toObject: { 
    virtuals: true,
    transform: function(_, ret) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { _id, password, ...result } = ret;
      return result;
    }
  }
});

userSchema.pre("save", async function(this: IUserDocument, next) {
  if (!this.isModified("password")) return next();

  try {
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
    next();
  } catch (error) {
    next(error as Error);
  }
});

userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUserDocument>("User", userSchema);
