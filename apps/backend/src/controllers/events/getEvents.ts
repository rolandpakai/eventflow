import { Request, Response } from "express";
import { eventDao } from "../../dao";
import { serverLogger } from "../../utils/logger";
import { FilterQuery } from "mongoose";
import { ApiResponse, EventsResponse, IEvent } from "shared";

export const getEvents = async (req: Request, res: Response<ApiResponse<EventsResponse>>) => {
    try {
        const { 
            projection, 
            view, 
            "date-from": dateFrom, 
            "date-to": dateTo,
            sort = "date"
        } = req.query;
        
        const filter: FilterQuery<IEvent> = {};
        
        if (dateFrom) {
            const fromDate = new Date(dateFrom as string);
            if (!isNaN(fromDate.getTime())) {
                filter.date = { ...filter.date, $gte: fromDate.getTime() };
            }
        }
        
        if (dateTo) {
            const toDate = new Date(dateTo as string);
            if (!isNaN(toDate.getTime())) {
                filter.date = { ...filter.date, $lte: toDate.getTime() };
            }
        }
        
        let sortOptions: Record<string, 1 | -1> = { date: 1 };
        if (typeof sort === "string") {
            const sortParts = sort.split(",");
            sortOptions = {};
            sortParts.forEach(part => {
                const trimmed = part.trim();
                if (trimmed.startsWith("-")) {
                    sortOptions[trimmed.substring(1)] = -1;
                } else {
                    sortOptions[trimmed] = 1;
                }
            });
        }
        
        let events;
        
        if (view === "list") {
            events = await eventDao.findAllListView({ 
                filter, 
                sort: sortOptions 
            });
        } else if (projection) {
            const fieldsStr = Array.isArray(projection)
                ? projection.join(",")
                : typeof projection === "string"
                    ? projection
                    : undefined;
            events = await eventDao.findAll({ 
                projection: fieldsStr, 
                filter, 
                sort: sortOptions 
            });
        } else {
            events = await eventDao.findAll({ 
                filter, 
                sort: sortOptions 
            });
        }
        
        serverLogger.info({ 
            module: "eventsController",
            count: events.length,
        }, "Retrieved events successfully");

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: {
                events,
                count: events.length,
            }
        });
    } catch (error) {
        serverLogger.error({
            error: error instanceof Error ? error.message : "Unknown error"
        }, "Error retrieving events");

        res.status(500).json({
            success: false,
            message: "Failed to retrieve events",
        });
    }
};