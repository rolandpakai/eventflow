import Event from "../models/Event";
import { IEvent, PopulatedEvent } from "shared";
import { v4 as uuidv4 } from "uuid";
import { serverLogger } from "../utils/logger";
import { FilterQuery } from "mongoose";

type FindAllOptions = {
  projection?: string;
  filter?: FilterQuery<IEvent>;
  sort?: Record<string, 1 | -1>;
};

async function findAll(options?: FindAllOptions): Promise<IEvent[]> {
  const filter = options?.filter || {};
  const query = Event.find(filter);

  if (options?.projection) {
    query.select(options.projection);
  }

  if (options?.sort) {
    query.sort(options.sort);
  } else {
    query.sort({ date: 1 });
  }

  return query.exec();
}

async function findAllListView(options?: FindAllOptions): Promise<(IEvent | Partial<IEvent>)[]> {
  const filter = options?.filter || {};
  const query = Event.find(filter)
    .select("id title subtitle date isVIP location.city registration.fee registration.earlyBirdDiscount");

  if (options?.sort) {
    query.sort(options.sort);
  } else {
    query.sort({ date: 1 });
  }

  return query.exec();
}

async function findById(id: string): Promise<IEvent | null> {
  return await Event.findOne({ id }).exec();
}

async function create(data: Partial<IEvent>): Promise<IEvent> {
  const eventData = {
    ...data,
    id: data.id || uuidv4()
  };
  
  const event = new Event(eventData);
  return await event.save();
}

async function update(id: string, updates: Partial<IEvent>): Promise<IEvent | null> {
  return await Event.findOneAndUpdate(
    { id },
    updates,
    { new: true, runValidators: true }
  ).exec();
}

async function deleteById(id: string): Promise<boolean> {
  const result = await Event.deleteOne({ id }).exec();
  return result.deletedCount > 0;
}

async function clearAll(): Promise<number> {
  const result = await Event.deleteMany({}).exec();
  return result.deletedCount || 0;
}

async function findByIdWithAggregation(id: string): Promise<PopulatedEvent | null> {
  try {
    const result = await Event.aggregate([
      { $match: { id } },
      {
        $lookup: {
          from: "layouts",
          localField: "layoutId",
          foreignField: "id",
          as: "layout"
        }
      },
      {
        $unwind: {
          path: "$layout",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $unwind: {
          path: "$sessions",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "speakers",
          localField: "sessions.speakerId",
          foreignField: "id",
          as: "sessions.speaker"
        }
      },
      {
        $unwind: {
          path: "$sessions.speaker",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: "$_id",
          id: { $first: "$id" },
          title: { $first: "$title" },
          subtitle: { $first: "$subtitle" },
          description: { $first: "$description" },
          isVIP: { $first: "$isVIP" },
          hero: { $first: "$hero" },
          date: { $first: "$date" },
          location: { $first: "$location" },
          organizer: { $first: "$organizer" },
          registration: { $first: "$registration" },
          createdAt: { $first: "$createdAt" },
          updatedAt: { $first: "$updatedAt" },
          layout: { $first: "$layout" },
          sessions: {
            $push: {
              $cond: {
                if: { $ne: ["$sessions", null] },
                then: {
                  id: "$sessions.id",
                  title: "$sessions.title",
                  from: "$sessions.from",
                  to: "$sessions.to",
                  description: "$sessions.description",
                  level: "$sessions.level",
                  track: "$sessions.track",
                  room: "$sessions.room",
                  speaker: "$sessions.speaker"
                },
                else: "$$REMOVE"
              }
            }
          }
        }
      },
      {
        $project: {
          _id: 0
        }
      }
    ]).exec();

    if (result.length === 0) {
      return null;
    }

    return result[0];

  } catch (error) {
    serverLogger.error({ 
      error: error instanceof Error ? error.message : "Unknown error", 
      eventId: id 
    }, "Error in aggregation query");
    throw error;
  }
}

export const eventDao = {
  findAll,
  findAllListView,
  findById,
  findByIdWithAggregation,
  create,
  update,
  deleteById,
  clearAll,
};
