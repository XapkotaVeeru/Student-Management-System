using MediatR;
using StudentManagement.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Application.DTOs.Users;
using StudentManagement.Application.Features.Users.Commands.ActivateUser;
using StudentManagement.Application.Features.Users.Commands.ApproveUser;
using StudentManagement.Application.Features.Users.Commands.CreateUser;
using StudentManagement.Application.Features.Users.Commands.DeactivateUser;
using StudentManagement.Application.Features.Users.Commands.ResetPassword;
using StudentManagement.Application.Features.Users.Queries.GetUserById;
using StudentManagement.Application.Features.Users.Queries.GetUsers;
using StudentManagement.Domain.Enums;

namespace Student_Management_System.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Admin)]
public class UserController : ControllerBase
{
    private readonly IMediator _mediator;

    public UserController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPut("{id}/approve")]
    public async Task<IActionResult> Approve(int id, ApproveUserDto dto, CancellationToken cancellationToken)
    {
        var command = new ApproveUserCommand(id, dto);
        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        return Ok(result);
    }
    
    [HttpGet]
    public async Task<IActionResult> GetUsers(UserRole? role, bool? isActive, string? search,
        int? page, int? pageSize, bool? pendingApproval, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetUsersQuery(role, isActive, search, page, pageSize, pendingApproval),
            cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpGet("{id}")]

    public async Task<IActionResult> GetUser(int id, CancellationToken cancellationToken)
    {
        var query = new GetUserByIdQuery(id);

        var result = await _mediator.Send(query, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser(CreateUserDto dto, CancellationToken cancellationToken)
    {
        var command = new CreateUserCommand(dto);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        return Ok(result);
    }

    [HttpPut("{id}/deactivate")]
    public async Task<IActionResult> DeactivateUser(int id, CancellationToken cancellationToken)
    {
        var command = new DeactivateUserCommand(id);
        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }
        return Ok(result);
    }
    
    [HttpPut("{id}/activate")]
    public async Task<IActionResult> ActivateUser(int id, CancellationToken cancellationToken)
    {
        var command = new ActivateUserCommand(id);

        var result = await _mediator.Send(command, cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
    [HttpPut("{id:int}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, ResetPasswordDto dto,
        CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new ResetPasswordCommand(id, dto), cancellationToken);

        if (!result.Status)
        {
            return this.ToErrorResult(result);
        }

        return Ok(result);
    }
    
}