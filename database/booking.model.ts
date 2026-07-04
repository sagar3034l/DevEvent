import mongoose, { HydratedDocument, Model, Schema, Types } from 'mongoose';

import { Event } from './event.model';

export interface BookingFields {
    eventId: Types.ObjectId;
    email: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export type BookingDocument = HydratedDocument<BookingFields>;

interface BookingModel extends Model<BookingFields> {}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidEmail = (value: string): boolean => emailPattern.test(value.trim().toLowerCase());

const bookingSchema = new Schema<BookingFields, BookingModel>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: 'Event',
            required: [true, 'Event reference is required.'],
            index: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required.'],
            trim: true,
            lowercase: true,
            validate: {
                validator: isValidEmail,
                message: 'Email must be a valid email address.',
            },
        },
    },
    {
        timestamps: true,
        strict: true,
    }
);

bookingSchema.index({ eventId: 1 });

bookingSchema.pre('save', async function (this: BookingDocument) {
    // Verify the booking points to an existing event before persisting it.
    if (!mongoose.isValidObjectId(this.eventId)) {
        throw new Error('eventId must reference a valid Event document.');
    }

    const eventExists = await Event.exists({ _id: this.eventId });

    if (!eventExists) {
        throw new Error('Referenced Event does not exist.');
    }

    this.email = this.email.trim().toLowerCase();

    if (!isValidEmail(this.email)) {
        throw new Error('Email must be a valid email address.');
    }
});

export const Booking =
    (mongoose.models.Booking as BookingModel | undefined) ??
    mongoose.model<BookingFields, BookingModel>('Booking', bookingSchema);

export default Booking;
