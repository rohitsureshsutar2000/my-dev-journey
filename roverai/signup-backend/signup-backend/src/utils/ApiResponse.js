class ApiResponse { constructor(success, message, data = undefined, errors = undefined) { this.success = success; this.message = message; if (data !== undefined) this.data = data; if (errors !== undefined) this.errors = errors; } }
module.exports = ApiResponse;
