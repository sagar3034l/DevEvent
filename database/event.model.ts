import mongoose, { HydratedDocument, Model, Schema } from 'mongoose';

export interface EventFields {
    title: string;
    slug?: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string;
    time: string;
    mode: string;
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    createdAt?: Date;
    updatedAt?: Date;
}

export type EventDocument = HydratedDocument<EventFields>;

interface EventModel extends Model<EventFields> {}

const nonEmptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.trim().length > 0;

const pad = (value: number): string => value.toString().padStart(2, '0');

const createSlug = (value: string): string =>
    value
        .trim()
        .toLowerCase()
        .replace(/['"]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const normalizeIsoDate = (value: string): string => {
    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) {
        throw new Error('Event date must be a valid date.');
    }

    return parsedDate.toISOString();
};

const normalizeTime = (value: string): string => {
    const cleanedTime = value.trim().toLowerCase();
    const match = cleanedTime.match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?(?:\s*([ap]m))?$/);

    if (!match) {
        throw new Error('Event time must use a supported time format.');
    }

    const hour = Number(match[1]);
    const minute = Number(match[2] ?? '00');
    const seconds = Number(match[3] ?? '00');
    const meridiem = match[4];

    if (minute > 59 || seconds > 59) {
        throw new Error('Event time contains an invalid minute or second value.');
    }

    if (meridiem) {
        if (hour < 1 || hour > 12) {
            throw new Error('Event time must use a valid 12-hour clock value.');
        }

        let normalizedHour = hour % 12;

        if (meridiem === 'pm') {
            normalizedHour += 12;
        }

        return `${pad(normalizedHour)}:${pad(minute)}`;
    }

    if (hour > 23) {
        throw new Error('Event time must use a valid 24-hour clock value.');
    }

    return `${pad(hour)}:${pad(minute)}`;
};

const eventSchema = new Schema<EventFields, EventModel>(
    {
        title: {
            type: String,
            required: [true, 'Title is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Title cannot be empty.',
            },
        },
        slug: {
            type: String,
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Description cannot be empty.',
            },
        },
        overview: {
            type: String,
            required: [true, 'Overview is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Overview cannot be empty.',
            },
        },
        image: {
            type: String,
            required: [true, 'Image is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Image cannot be empty.',
            },
        },
        venue: {
            type: String,
            required: [true, 'Venue is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Venue cannot be empty.',
            },
        },
        location: {
            type: String,
            required: [true, 'Location is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Location cannot be empty.',
            },
        },
        date: {
            type: String,
            required: [true, 'Date is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Date cannot be empty.',
            },
        },
        time: {
            type: String,
            required: [true, 'Time is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Time cannot be empty.',
            },
        },
        mode: {
            type: String,
            required: [true, 'Mode is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Mode cannot be empty.',
            },
        },
        audience: {
            type: String,
            required: [true, 'Audience is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Audience cannot be empty.',
            },
        },
        agenda: {
            type: [String],
            required: [true, 'Agenda is required.'],
            validate: {
                validator: (value: string[]): boolean =>
                    Array.isArray(value) &&
                    value.length > 0 &&
                    value.every((item) => nonEmptyString(item)),
                message: 'Agenda must contain at least one non-empty item.',
            },
        },
        organizer: {
            type: String,
            required: [true, 'Organizer is required.'],
            trim: true,
            validate: {
                validator: nonEmptyString,
                message: 'Organizer cannot be empty.',
            },
        },
        tags: {
            type: [String],
            required: [true, 'Tags are required.'],
            validate: {
                validator: (value: string[]): boolean =>
                    Array.isArray(value) &&
                    value.length > 0 &&
                    value.every((item) => nonEmptyString(item)),
                message: 'Tags must contain at least one non-empty item.',
            },
        },
    },
    {
        timestamps: true,
        strict: true,
    }
);

eventSchema.index({ slug: 1 }, { unique: true });

eventSchema.pre('save', async function (this: EventDocument) {
    // Generate a stable slug only when the title changes.
    if (this.isNew || this.isModified('title')) {
        const slug = createSlug(this.title);

        if (!slug) {
            throw new Error('Title must contain characters that can form a slug.');
        }

        this.slug = slug;
    }

    // Keep date and time stored in consistent formats.
    if (this.isNew || this.isModified('date')) {
        this.date = normalizeIsoDate(this.date);
    }

    if (this.isNew || this.isModified('time')) {
        this.time = normalizeTime(this.time);
    }

    this.agenda = this.agenda.map((item) => item.trim());
    this.tags = this.tags.map((item) => item.trim());

    const requiredTextFields = [
        'title',
        'description',
        'overview',
        'image',
        'venue',
        'location',
        'date',
        'time',
        'mode',
        'audience',
        'organizer',
    ] as const;

    for (const field of requiredTextFields) {
        const value = this[field];

        if (!nonEmptyString(value)) {
            throw new Error(`${field} is required.`);
        }
    }

    const requiredArrayFields = ['agenda', 'tags'] as const;

    for (const field of requiredArrayFields) {
        const value = this[field];

        if (!Array.isArray(value) || value.length === 0 || value.some((item) => !nonEmptyString(item))) {
            throw new Error(`${field} must contain at least one non-empty item.`);
        }
    }
});

export const Event =
    (mongoose.models.Event as EventModel | undefined) ??
    mongoose.model<EventFields, EventModel>('Event', eventSchema);

export default Event;
