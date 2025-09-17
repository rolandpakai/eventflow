export enum RegistrationStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled"
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed"
}

export interface IRegistration {
  id: string;
  eventId: string;
  userId: string;
  registrationDate: Date;
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  isEarlyBird: boolean;
  createdAt: Date;
  updatedAt: Date;
}
