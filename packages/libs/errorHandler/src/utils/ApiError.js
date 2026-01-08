"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseError = exports.TooManyRequestError = exports.ForbiddenError = exports.NotFoundError = exports.UnauthorizedError = exports.ValidationError = exports.ApiError = void 0;
class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.success = false;
    }
}
exports.ApiError = ApiError;
class ValidationError extends ApiError {
    constructor(message = "bad request") {
        super(400, message);
    }
}
exports.ValidationError = ValidationError;
class UnauthorizedError extends ApiError {
    constructor(message = "Unauthorized") {
        super(401, message);
    }
}
exports.UnauthorizedError = UnauthorizedError;
class NotFoundError extends ApiError {
    constructor(message = "not found") {
        super(404, message);
    }
}
exports.NotFoundError = NotFoundError;
class ForbiddenError extends ApiError {
    constructor(message = "forbidden") {
        super(403, message);
    }
}
exports.ForbiddenError = ForbiddenError;
class TooManyRequestError extends ApiError {
    constructor(message = "too many request") {
        super(429, message);
    }
}
exports.TooManyRequestError = TooManyRequestError;
class DatabaseError extends ApiError {
    constructor(message = "database failed to do task") {
        super(502, message);
    }
}
exports.DatabaseError = DatabaseError;
