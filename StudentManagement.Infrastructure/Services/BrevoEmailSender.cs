using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using StudentManagement.Application.Interfaces;

namespace StudentManagement.Infrastructure.Services;

public class BrevoEmailSender(HttpClient http, IConfiguration config) : IEmailSender
{
    public async Task SendAsync(string to, string subject, string body, CancellationToken ct)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");

        request.Headers.Add("api-key", config["Email:ApiKey"]);
        request.Content = JsonContent.Create(new
        {
            sender = new { email = config["Email:From"], name = "Student Management" },
            to = new[] { new { email = to } },
            subject,
            textContent = body
        });

        using var response = await http.SendAsync(request, ct);
        response.EnsureSuccessStatusCode();
    }
}