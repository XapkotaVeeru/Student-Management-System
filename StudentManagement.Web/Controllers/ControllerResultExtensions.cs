using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Common;

namespace Student_Management_System.Controllers;

public static class ControllerResultExtensions
{
    public static IActionResult ToErrorResult<T>(this ControllerBase controller, ResponseDto<T> result)
    {
        return result.ErrorType switch
        {
            ResponseErrorType.NotFound => controller.NotFound(result),
            ResponseErrorType.Forbidden => controller.StatusCode(StatusCodes.Status403Forbidden, result),
            ResponseErrorType.Unauthorized => controller.Unauthorized(result),
            _ => controller.BadRequest(result),
        };
    }
}