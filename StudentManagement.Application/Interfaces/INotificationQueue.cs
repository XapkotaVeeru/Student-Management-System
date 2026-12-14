namespace StudentManagement.Application.Interfaces;

public interface INotificationQueue
{
    void AccountDecision(int userId, bool approved);
    void AccountRejected(string email, string username);
}