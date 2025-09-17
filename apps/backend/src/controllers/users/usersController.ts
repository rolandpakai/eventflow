import { Response } from "express";
import { getUser as getUserHandler } from "./getUser";
import { getUsers as getUsersHandler } from "./getUsers";
import { updateUser as updateUserHandler } from "./updateUser";
import { AuthenticatedRequest } from "../../utils/auth";

/**
 * Users Controller
 * Handles all user-related API endpoints
 */
export class UsersController {
  /**
   * Get a single user by ID
   * GET /api/v1/users/:id
   */
  static getUser = async (req: AuthenticatedRequest, res: Response) => {
    return getUserHandler(req, res);
  };

  /**
   * Get all users
   * GET /api/v1/users
   */
  static getUsers = async (req: AuthenticatedRequest, res: Response) => {
    return getUsersHandler(req, res);
  };

  /**
   * Update a user by ID
   * PUT /api/v1/users/:id
   */
  static updateUser = async (req: AuthenticatedRequest, res: Response) => {
    return updateUserHandler(req, res);
  };
}

// Export individual functions for backwards compatibility
export { getUser } from "./getUser";
export { getUsers } from "./getUsers";
export { updateUser } from "./updateUser";

// Export the controller class as default
export default UsersController;
